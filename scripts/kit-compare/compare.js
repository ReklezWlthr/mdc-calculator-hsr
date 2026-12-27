/*
 * Compares character kits in the working tree against a git baseline by running random teams
 * through the real engine.
 *
 *   node scripts/kit-compare/compare.js <baseline-ref> <Kit> [<Kit> ...] [--runs 400] [--gear]
 *
 * <Kit> is a file name in conditionals/characters, e.g. Pela or Huohuo_B.
 * --gear adds random relic sets and light cones. Custom stats are not included.
 * --rows also compares every damage row and ability total: the baseline's as its row components showed them,
 * the working tree's from core/engine/rowDamage. See rows-oracle.js.
 */
const fs = require('fs')
const os = require('os')
const path = require('path')
const Module = require('module')
const { execFileSync, spawnSync } = require('child_process')

const root = path.resolve(__dirname, '../..')
const args = process.argv.slice(2)
const runsAt = args.indexOf('--runs')
const RUNS = runsAt >= 0 ? +args.splice(runsAt, 2)[1] : 400
const gearAt = args.indexOf('--gear')
const GEAR = gearAt >= 0 && !!args.splice(gearAt, 1)
const rowsAt = args.indexOf('--rows')
const ROWS = rowsAt >= 0 && !!args.splice(rowsAt, 1)
const oracle = require('./rows-oracle')
const [ref, ...kits] = args
if (!ref || !kits.length) {
  console.error('usage: node scripts/kit-compare/compare.js <baseline-ref> <Kit> [...] [--runs n]')
  process.exit(2)
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-compare-'))
const conditionals = 'src/data/lib/stats/conditionals'

function build(name, prepare) {
  const dir = path.join(tmp, name)
  fs.mkdirSync(dir, { recursive: true })
  prepare(dir)
  fs.symlinkSync(path.join(root, 'node_modules'), path.join(dir, 'node_modules'))
  const config = JSON.parse(fs.readFileSync(path.join(root, 'tsconfig.json'), 'utf8'))
  Object.assign(config.compilerOptions, {
    noEmit: false,
    incremental: false,
    outDir: 'out',
    rootDir: 'src',
    module: 'commonjs',
    target: 'es2019',
    baseUrl: '.',
    paths: { '@src/*': ['src/*'] },
    isolatedModules: false,
  })
  config.include = undefined
  if (ROWS) config.compilerOptions.jsx = 'react-jsx'
  const constructors = ['damage', 'superBreak', 'bonusSuperBreak'].map(
    (kind) => `src/core/utils/constructor/${kind}StringConstruct.tsx`,
  )
  const rowDamage = 'src/core/engine/rowDamage.ts'
  config.files = [
    ...(ROWS ? [...constructors, ...(fs.existsSync(path.join(dir, rowDamage)) ? [rowDamage] : [])] : []),
    'src/core/engine/computeStats.ts',
    `${conditionals}/conditionals.ts`,
    `${conditionals}/conditionals_base.ts`,
    'src/core/engine/conditionalSetup.ts',
  ]
  fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify(config))
  // type errors are tsc's job elsewhere; only the emitted files matter here
  spawnSync(path.join(root, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.json'], { cwd: dir })
  return path.join(dir, 'out')
}

const oldOut = build('old', (dir) => {
  if (fs.existsSync(path.join(ref, 'src'))) return fs.cpSync(path.join(ref, 'src'), path.join(dir, 'src'), { recursive: true })
  const tar = path.join(tmp, 'baseline.tar')
  execFileSync('git', ['archive', '-o', tar, ref, 'src'], { cwd: root })
  execFileSync('tar', ['-xf', tar, '-C', dir])
})
const newOut = build('new', (dir) => fs.cpSync(path.join(root, 'src'), path.join(dir, 'src'), { recursive: true }))

let current = oldOut
const resolve = Module._resolveFilename
Module._resolveFilename = function (request, ...rest) {
  if (request.startsWith('@src/')) request = path.join(current, request.slice(5))
  return resolve.call(this, request, ...rest)
}

function load(out) {
  current = out
  const at = (p) => require(path.join(out, p))
  const list = (file, name) => at(`data/lib/stats/conditionals/${file}`)[name]
  const file = fs.readdirSync(path.join(out, 'data/lib/stats/conditionals')).filter((f) => f.endsWith('.js'))
  const exportsOf = (f) => at(`data/lib/stats/conditionals/${f}`).default
  if (!file.length || !list) throw new Error('nothing compiled in ' + out)
  return {
    main: exportsOf('conditionals.js'),
    base: exportsOf('conditionals_base.js'),
    engine: at('core/engine/computeStats.js'),
    constant: at('domain/constant.js'),
    setup: at('core/engine/conditionalSetup.js'),
    relics: at('data/db/artifacts.js'),
    cones: at('data/db/lightcone.js').LightCones,
    characters: at('data/db/characters.js').Characters,
    kit: (name) => at(`data/lib/stats/conditionals/characters/${name}.js`).default,
    strings: ROWS && {
      standard: at('core/utils/constructor/damageStringConstruct.js').damageStringConstruct,
      superBreak: at('core/utils/constructor/superBreakStringConstruct.js').superBreakStringConstruct,
      bonusSuperBreak: at('core/utils/constructor/bonusSuperBreakStringConstruct.js').bonusSuperBreakStringConstruct,
    },
    rowDamage: ROWS && fs.existsSync(path.join(out, 'core/engine/rowDamage.js')) && at('core/engine/rowDamage.js'),
  }
}

// seeded, so a failure can be replayed
let seed = 1
const rand = () => ((seed = (seed * 48271) % 2147483647) - 1) / 2147483646
const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1))
const pick = (list) => list[int(0, list.length - 1)]
const chance = (p) => rand() < p

const before = load(oldOut)
const after = load(newOut)
const idOf = (name) => {
  for (const list of ['base', 'main']) {
    const fn = after.kit(name)
    const hit = after[list].find((e) => e.conditionals === fn)
    if (hit) return { id: hit.id, list }
  }
  throw new Error(`${name} is not registered in conditionals.ts or conditionals_base.ts`)
}

const value = (c) => {
  if (c.type === 'toggle') return chance(0.6)
  if (c.type === 'multiple') return c.options.map((o) => o.value).filter(() => chance(0.3))
  if (c.type === 'number') return int(c.min ?? 0, c.max ?? 40)
  if (c.options) return pick(c.options).value
  return chance(0.5) ? int(1, 4) : chance(0.5)
}

/** Sorts stat entries, so only the order of tooltip rows is ignored. */
function normalize(x, seen = new Set()) {
  if (typeof x === 'function') return undefined
  if (typeof x === 'number') return Number.isFinite(x) ? Math.round(x * 1e9) / 1e9 : String(x)
  if (!x || typeof x !== 'object') return x
  if (Array.isArray(x)) {
    const items = x.map((v) => normalize(v))
    const isEntries = x.length && x[0] && typeof x[0] === 'object' && 'source' in x[0]
    return isEntries ? items.map((v) => JSON.stringify(v)).sort() : items
  }
  const result = {}
  for (const key of Object.keys(x).sort()) if (!['CALLBACK', 'key', 'aura', 'converted'].includes(key)) result[key] = normalize(x[key], seen)
  return result
}

function firstDifference(a, b, at = '') {
  if (JSON.stringify(a) === JSON.stringify(b)) return null
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const found = firstDifference(a[key], b[key], `${at}.${key}`)
      if (found) return found
    }
  }
  return `${at}: ${JSON.stringify(a)?.slice(0, 200)} != ${JSON.stringify(b)?.slice(0, 200)}`
}

function allDifferences(a, b, at = '', found = []) {
  if (JSON.stringify(a) === JSON.stringify(b)) return found
  if (Array.isArray(a) && Array.isArray(b) && [...a, ...b].every((v) => typeof v === 'string')) {
    a.filter((v) => !b.includes(v)).forEach((v) => found.push(`${at}: lost ${v}`))
    b.filter((v) => !a.includes(v)).forEach((v) => found.push(`${at}: gained ${v}`))
  } else if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) allDifferences(a[key], b[key], `${at}.${key}`, found)
  } else found.push(`${at}: ${JSON.stringify(a)?.slice(0, 160)} != ${JSON.stringify(b)?.slice(0, 160)}`)
  return found
}

// substats large enough that stat thresholds are reached often
function equip(team) {
  const { Stats } = before.constant
  const big = [
    [Stats.SPD, 60], [Stats.CRIT_RATE, 0.6], [Stats.CRIT_DMG, 1], [Stats.BE, 2.5], [Stats.EHR, 1],
    [Stats.E_RES, 0.5], [Stats.P_ATK, 1.2], [Stats.P_HP, 1.2], [Stats.P_DEF, 1],
  ]
  const artifacts = []
  team.forEach((member, i) => {
    if (!member.cId) return
    const outer = before.relics.RelicSets.map((r) => r.id)
    const planar = pick(before.relics.PlanarSets).id
    const sets = chance(0.7) ? Array(4).fill(pick(outer)) : [...Array(2).fill(pick(outer)), ...Array(2).fill(pick(outer))]
    ;[...sets, planar, planar].forEach((setId, n) => {
      const id = `${i}-${n}`
      const subList = big.filter(() => chance(0.15)).map(([stat, max]) => ({ stat, value: rand() * max }))
      artifacts.push({ id, setId, type: n + 1, level: 15, quality: 5, main: Stats.HP, subList })
      member.equipments.artifacts.push(id)
    })
    const path = before.characters.find((c) => c.id === member.cId)?.path
    const cones = before.cones.filter((c) => c.type === path)
    if (cones.length) member.equipments.weapon = { wId: pick(cones).id, level: 80, ascension: 6, refinement: int(1, 5) }
  })
  return artifacts
}

function scenario(name) {
  const { id, list } = idOf(name)
  const slot = int(0, 3)
  const others = after.main.map((e) => e.id).filter((i) => i !== id)
  // some runs leave slots empty
  const ids = [0, 1, 2, 3].map((i) =>
    i === slot ? id : chance(0.1) ? undefined : others.splice(int(0, others.length - 1), 1)[0],
  )
  const team = ids.map((cId) => ({
    cId: cId ?? null,
    level: 80,
    ascension: 6,
    cons: int(0, 6),
    major_traces: { a2: chance(0.7), a4: chance(0.7), a6: chance(0.7) },
    minor_traces: Array(10).fill(true),
    talents: { basic: int(1, 6), skill: int(1, 10), ult: int(1, 10), talent: int(1, 10), memo_skill: int(1, 6), memo_talent: int(1, 6), elation: int(1, 10), finality: int(1, 10) },
    equipments: { weapon: null, artifacts: [] },
  }))
  return { ids, slot, id, list, team, ex: ids.map(() => chance(0.3)), seed, artifacts: GEAR ? equip(team) : [] }
}

const seen = new Set() // ids of the effects the new build listed

function weapons(world, sc) {
  if (!GEAR) return { weaponConditionals: [[], [], [], []], weaponTeamConditionals: [[], [], [], []], weaponAllyConditionals: [[], [], [], []] }
  const { weaponConditionals, weaponTeamConditionals, weaponAllyConditionals } = world.setup.buildWeaponConditionals(sc.team, sc.slot)
  return { weaponConditionals, weaponTeamConditionals, weaponAllyConditionals }
}

/** The toggles gear adds to one unit's form. */
function gearContent(sc, i) {
  if (!GEAR) return []
  const relics = before.setup.buildArtifactConditionals(sc.team, sc.artifacts)[i]
  const cones = before.setup.buildWeaponConditionals(sc.team, i)
  return [
    ...relics.content,
    ...relics.teamContent,
    ...cones.weaponConditionals[i],
    ...cones.weaponTeamConditionals[i],
    ...cones.weaponAllyConditionals.flatMap((list, j) => (j === i ? [] : list)),
  ]
}

function run(world, sc, inputs) {
  const instances = sc.team.map((m, i) => {
    if (!m.cId) return null
    const entry = world[i === sc.slot ? sc.list : 'main'].find((e) => e.id === m.cId)
    return entry.conditionals(m.cons, m.major_traces, m.talents, sc.team, sc.ex[i])
  })
  const own = instances[sc.slot]
  const meta = normalize({
    upgrade: own.upgrade,
    talents: own.talents,
    content: own.content,
    teammateContent: own.teammateContent,
    allyContent: own.allyContent,
  })
  if (!inputs) return { meta, instances }
  const clone = (v) => JSON.parse(JSON.stringify(v))
  const result = world.engine.computeTeamStats({
    team: clone(sc.team),
    artifacts: clone(sc.artifacts),
    conditionals: instances,
    forms: clone(inputs.forms),
    custom: [[], [], [], []],
    customDebuff: [],
    weakness: [...inputs.weakness],
    globalMod: clone(inputs.globalMod),
    ...weapons(world, sc),
  })
  ;(result.effects?.list || result.effects)?.forEach((e) => seen.add(e.id))
  delete result.effects
  if (!ROWS) return { meta, stats: normalize(result) }
  const values = world === before ? oracle.asShown : oracle.asShared
  const rows = values(world, { ...sc, globalMod: inputs.globalMod }, result)
  return { meta, stats: normalize(result), rows: normalize(rows) }
}

let failed = 0
for (const name of kits) {
  seed = 1 + [...name].reduce((n, c) => n + c.charCodeAt(0), 0)
  let problem = null
  const diffs = new Map()
  let skipped = 0
  const toggles = new Set()
  const fired = new Set()
  for (let i = 0; i < RUNS && !problem; i++) {
    const sc = scenario(name)
    let inputs, a, b
    try {
      current = oldOut
      const old = run(before, sc).instances
      current = newOut
      const now = run(after, sc).instances
      current = oldOut
      // toggles either version offers, so that one added by a change is exercised too
      const instances = old.map(
        (k, i) =>
          k && {
            content: [...k.content, ...now[i].content],
            allyContent: [...k.allyContent, ...now[i].allyContent],
          },
      )
      // as in the app: a unit's form holds its own toggles and the ones allies offer it
      const form = (i) => {
        const offered = instances.flatMap((k, j) => (k && j !== i ? k.allyContent : []))
        current = oldOut
        const contents = [...(instances[i]?.content || []), ...offered, ...gearContent(sc, i)].filter(Boolean)
        return Object.fromEntries(contents.map((c) => [c.id, value(c)]))
      }
      inputs = {
        forms: sc.team.map((_m, i) => ({ ...form(i), memo: form(i) })),
        weakness: Object.values(before.constant.Element).filter(() => chance(0.3)),
        globalMod: {
          broken: chance(0.4),
          frozen: chance(0.2),
          finality: chance(0.6),
          finality_leader: chance(0.2) ? pick(sc.ids.filter(Boolean)) : null,
          punchline: int(0, 80),
          enemy_count: int(1, 5),
        },
      }
      a = run(before, sc, inputs)
    } catch (e) {
      // the baseline itself cannot run this team
      skipped++
      if (skipped > RUNS / 4) problem = `baseline keeps failing: ${e.stack.split('\n').slice(0, 3).join(' ')}`
      continue
    }
    try {
      current = newOut
      b = run(after, sc, inputs)
    } catch (e) {
      problem = `new kit throws: ${e.stack.split('\n').slice(0, 4).join(' ')}`
      break
    }
    for (const c of [...b.meta.content, ...(b.meta.teammateContent || []), ...(b.meta.allyContent || [])]) {
      if (!c) continue
      toggles.add(c.id)
      if (fired.has(c.id) || !c.show) continue
      const off = { toggle: false, number: 0, multiple: [] }[c.type] ?? 0
      const set = (f) => (f && c.id in f ? { ...f, [c.id]: off } : f)
      const flip = (f) => ({ ...set(f), memo: set(f.memo) })
      const changed = run(after, sc, { ...inputs, forms: inputs.forms.map(flip) })
      if (JSON.stringify(changed.stats) !== JSON.stringify(b.stats)) fired.add(c.id)
    }
    const diff = firstDifference(a, b)
    if (diff)
      for (const found of allDifferences(a, b)) {
        const key = found.replace(/\.stats\.finalStats\.\d/, '').replace(/\.\d+:/, ':').replace(/"value".*/, '')
        if (!diffs.has(key)) diffs.set(key, `run ${i}, team ${sc.ids} slot ${sc.slot} cons ${sc.team[sc.slot].cons}: ${found}`)
      }
  }
  if (!problem && diffs.size) problem = [...diffs.values()].slice(0, +(process.env.DIFF_LIMIT || 25)).join('\n     ')
  if (problem) failed++
  const idle = [...toggles].filter((t) => !fired.has(t))
  console.log(`${problem ? 'FAIL' : 'ok  '} ${name}${skipped ? ` (${skipped} skipped)` : ''}${problem ? '\n     ' + problem : ''}${!problem && idle.length ? `\n     never changed a result: ${idle.join(', ')}` : ''}`)
}
fs.rmSync(tmp, { recursive: true, force: true })
console.log(`${kits.length - failed}/${kits.length} identical over ${RUNS} teams each`)
if (process.env.SEEN) fs.writeFileSync(process.env.SEEN, [...seen].sort().join('\n'))
process.exit(failed ? 1 : 0)
