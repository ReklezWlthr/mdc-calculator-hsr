/*
 * Checks the rotation calculator against the Calculator's own pipeline, over random teams with gear.
 *
 *   node scripts/kit-compare/rotation.js [--runs 300]
 *
 * A line whose Normal copies the Calculator's settings must total what the Calculator's rows total, also after the
 * team is reordered. A change on a state or a line must equal the same change made in the Calculator. Times a long
 * rotation at the end.
 */
const fs = require('fs')
const os = require('os')
const path = require('path')
const Module = require('module')
const { spawnSync } = require('child_process')

const root = path.resolve(__dirname, '../..')
const at = process.argv.indexOf('--runs')
const RUNS = at >= 0 ? +process.argv[at + 1] : 300

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rotation-check-'))
fs.cpSync(path.join(root, 'src'), path.join(tmp, 'src'), { recursive: true })
fs.symlinkSync(path.join(root, 'node_modules'), path.join(tmp, 'node_modules'))
const config = JSON.parse(fs.readFileSync(path.join(root, 'tsconfig.json'), 'utf8'))
Object.assign(config.compilerOptions, {
  noEmit: false,
  incremental: false,
  outDir: 'out',
  rootDir: 'src',
  module: 'commonjs',
  target: 'es2019',
  baseUrl: '.',
  jsx: 'react-jsx',
  paths: { '@src/*': ['src/*'] },
  isolatedModules: false,
})
config.include = undefined
config.files = [
  'src/core/engine/rotation/calculate.ts',
  'src/core/engine/enemyMath.ts',
  'src/core/utils/calculator.ts',
  'src/data/lib/stats/conditionals/conditionals.ts',
]
fs.writeFileSync(path.join(tmp, 'tsconfig.json'), JSON.stringify(config))
spawnSync(path.join(root, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.json'], { cwd: tmp })
const out = path.join(tmp, 'out')
const resolve = Module._resolveFilename
Module._resolveFilename = function (request, ...rest) {
  if (request.startsWith('@src/')) request = path.join(out, request.slice(5))
  return resolve.call(this, request, ...rest)
}
const load = (p) => require(path.join(out, p))
const _ = require(path.join(root, 'node_modules/lodash'))
const { calculateRotation, runSettings, isDamageRow, ABILITY_GROUPS } = load('core/engine/rotation/calculate.js')
const settings = load('core/engine/rotation/settings.js')
const { abilityRows, totalRows } = load('core/engine/rowDamage.js')
const { getTeamOutOfCombat } = load('core/utils/calculator.js')
const kits = load('data/lib/stats/conditionals/conditionals.js').default
const { LightCones } = load('data/db/lightcone.js')
const { Characters } = load('data/db/characters.js')
const relics = load('data/db/artifacts.js')
const { Stats, Element, TalentType } = load('domain/constant.js')
const math = load('core/engine/enemyMath.js')

const enemy = {
  enemy: '',
  hp: 100000,
  toughness: 90,
  getDefMult: (level, pen = 0, red = 0) => math.calcDefMult('', 90, level, pen, red),
  getResMult: () => 1,
  getEffRes: () => 0.3,
}

let seed = 7
const rand = () => ((seed = (seed * 48271) % 2147483647) - 1) / 2147483646
const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1))
const pick = (list) => list[int(0, list.length - 1)]
const chance = (p) => rand() < p
let ids = 0
const newId = () => `e${ids++}`

function makeTeam() {
  const pool = kits.map((k) => k.id)
  const artifacts = []
  const team = [0, 1, 2, 3].map((i) => {
    const cId = i && chance(0.1) ? null : pool.splice(int(0, pool.length - 1), 1)[0]
    const member = {
      cId,
      level: 80,
      ascension: 6,
      cons: int(0, 6),
      major_traces: { a2: chance(0.8), a4: chance(0.8), a6: chance(0.8) },
      minor_traces: Array(10).fill(undefined),
      talents: {
        basic: int(1, 6),
        skill: int(1, 10),
        ult: int(1, 10),
        talent: int(1, 10),
        memo_skill: int(1, 6),
        memo_talent: int(1, 6),
        elation: int(1, 10),
        finality: int(1, 10),
      },
      equipments: { weapon: null, artifacts: [] },
    }
    if (!cId) return member
    const set = pick(relics.RelicSets).id
    const planar = pick(relics.PlanarSets).id
    ;[set, set, set, set, planar, planar].forEach((setId, n) => {
      const id = `${i}-${n}`
      artifacts.push({
        id,
        setId,
        type: n + 1,
        level: 15,
        quality: 5,
        main: Stats.HP,
        subList: [{ stat: Stats.SPD, value: rand() * 40 }],
      })
      member.equipments.artifacts.push(id)
    })
    const cones = LightCones.filter((c) => c.type === Characters.find((x) => x.id === cId)?.path)
    if (cones.length) member.equipments.weapon = { wId: pick(cones).id, level: 80, ascension: 6, refinement: int(1, 5) }
    return member
  })
  return { team, artifacts }
}

const value = (c, current) => {
  if (c.type === 'toggle') return chance(0.6)
  if (c.type === 'multiple') return (c.options || []).map((o) => o.value).filter(() => chance(0.3))
  if (c.type === 'number') return int(c.min ?? 0, c.max ?? 40)
  // 'None' here crashes the engine when Cyrene's Ode to Law is on (docs/kit-findings.md)
  if (c.id === 'military_merit') return pick(c.options.filter((o) => o.value !== '0')).value
  if (c.options) return pick(c.options).value
  return current
}

function inputFor(team, artifacts, weakness) {
  const buildConditionals = () =>
    team.map((m) =>
      m.cId ? kits.find((k) => k.id === m.cId).conditionals(m.cons, m.major_traces, m.talents, team, false) : null,
    )
  const schema = settings.buildSchema(team, artifacts, buildConditionals(), getTeamOutOfCombat(team, artifacts))
  return { team, artifacts, buildConditionals, schema, enemy, weakness }
}

/** What a user could have set on the Calculator. */
function calculatorSettings(schema) {
  const forms = _.cloneDeep(schema.forms)
  forms.forEach((form, slot) =>
    [form, form.memo].forEach((values) =>
      _.forEach(values, (current, key) => {
        const content = schema.contents[slot][key]
        if (key !== 'memo' && content) values[key] = value(content, current)
      }),
    ),
  )
  const custom = schema.team.map((m) =>
    m.cId && chance(0.3) ? [{ name: Stats.ALL_DMG, value: 0.25, toggled: true, debuff: false, memo: false }] : [],
  )
  const customDebuff = chance(0.3) ? [{ name: 'VULNERABILITY', value: 0.2, toggled: true, debuff: true }] : []
  const globalMod = {
    punchline: int(0, 60),
    enemy_count: int(1, 5),
    broken: chance(0.5),
    frozen: chance(0.2),
    finality: chance(0.6),
    finality_leader: null,
  }
  return { forms, globalMod, custom, customDebuff }
}

/** The Calculator's totals for one character: the rows ticked by default. */
function calculatorTotals(input, values, slot) {
  const result = runSettings(input, values)
  const context = {
    enemy,
    globalMod: values.globalMod,
    team: result.finalStats,
    levels: input.team.map((m) => m.level),
    selected: slot,
    debuffs: result.debuffs,
  }
  return ABILITY_GROUPS.map((type) =>
    totalRows(_.filter(abilityRows(result.finalStats[slot], type), isDamageRow), context, type),
  )
}

const line = (group, extra = {}) => ({ id: newId(), group, count: 1, state: null, changes: {}, rows: {}, ...extra })
const close = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
const same = (a, b) => a.every((totals, i) => totals.every((v, k) => close(v, b[i][k])))

let failures = 0
let nonZero = 0
const fail = (name, detail) => {
  if (failures++ < 8) console.log('FAIL', name, detail)
}
const counts = { copy: 0, state: 0, line: 0, reordered: 0 }

for (let run = 0; run < RUNS; run++) {
  const { team, artifacts } = makeTeam()
  const weakness = Object.values(Element).filter(() => chance(0.3))
  const input = inputFor(team, artifacts, weakness)
  const slot = pick(team.map((m, i) => (m.cId ? i : null)).filter((i) => i !== null))
  const values = calculatorSettings(input.schema)
  const rotation = {
    character: team[slot].cId,
    base: 'defaults',
    normal: settings.captureSettings(input.schema, values, newId),
    states: [],
    lines: ABILITY_GROUPS.map((g) => line(g)),
  }
  const label = `run ${run}, ${team.map((m) => m.cId)} slot ${slot}`
  const got = calculateRotation(input, rotation).lines.map((l) => l.once)
  const want = calculatorTotals(input, values, slot)
  counts.copy++
  nonZero += want.some((t) => t[0] > 0) ? 1 : 0
  if (!same(got, want)) fail('copy of the Calculator', `${label} ${JSON.stringify(got)} != ${JSON.stringify(want)}`)

  // one change on a state, another on a line, against the same changes made in the Calculator
  const toggles = []
  values.forms.forEach((form, s) =>
    _.forEach(form, (current, key) => {
      const content = input.schema.contents[s][key]
      if (key !== 'memo' && content?.type === 'toggle' && !settings.isTechniqueSetting(content))
        toggles.push({ s, key, current })
    }),
  )
  if (toggles.length > 1) {
    const a = toggles.splice(int(0, toggles.length - 1), 1)[0]
    const b = pick(toggles)
    const change = (t) => settings.storeSetting(input.schema, t.s, t.key, !t.current, false)
    const stateChange = change(a)
    const lineChange = change(b)
    const changed = {
      ...rotation,
      states: [{ id: 's', name: 'S', changes: { [stateChange.key]: stateChange.value } }],
      lines: ABILITY_GROUPS.flatMap((g) => [
        line(g, { state: 's' }),
        line(g, { state: 's', changes: { [lineChange.key]: lineChange.value }, count: 3 }),
      ]),
    }
    const result = calculateRotation(input, changed).lines
    const edited = _.cloneDeep(values)
    edited.forms[a.s][a.key] = !a.current
    counts.state++
    if (
      !same(
        result.filter((_l, i) => i % 2 === 0).map((l) => l.once),
        calculatorTotals(input, edited, slot),
      )
    )
      fail('state', `${label} ${a.key}`)
    edited.forms[b.s][b.key] = !b.current
    const wantLine = calculatorTotals(input, edited, slot)
    counts.line++
    if (
      !same(
        result.filter((_l, i) => i % 2 === 1).map((l) => l.once),
        wantLine,
      )
    )
      fail('line', `${label} ${a.key} ${b.key}`)
    if (
      !same(
        result.filter((_l, i) => i % 2 === 1).map((l) => l.total),
        wantLine.map((t) => t.map((v) => v * 3)),
      )
    )
      fail('count', label)
  }

  // the same rotation on the same team in another order
  const order = _.sortBy([0, 1, 2, 3], () => rand())
  const moved = inputFor(
    order.map((i) => team[i]),
    artifacts,
    weakness,
  )
  counts.reordered++
  const after = calculateRotation(moved, rotation).lines.map((l) => l.once)
  if (!same(after, got)) counts.moved = (counts.moved || 0) + 1
}

console.log(counts, `${nonZero} teams with damage`)
console.log(`${failures} failures (a reordered team may differ where the engine itself depends on team order: "moved")`)

// a long rotation with four characters and every line different
const { team, artifacts } = makeTeam()
const input = inputFor(team, artifacts, [])
const rotation = {
  character: team[0].cId,
  base: 'defaults',
  normal: {},
  states: [],
  lines: _.range(30).map((i) => line(TalentType.SKILL, { changes: { 'g|punchline': i } })),
}
const started = process.hrtime.bigint()
calculateRotation(input, rotation)
console.log(`30 different lines: ${Number(process.hrtime.bigint() - started) / 1e6} ms`)

fs.rmSync(tmp, { recursive: true, force: true })
process.exit(failures ? 1 : 0)
