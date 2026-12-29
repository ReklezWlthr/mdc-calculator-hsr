/*
 * Shared by the rotation checks: compiles the working tree and builds random teams with gear.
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
  'src/core/engine/rotation/saved.ts',
  'src/core/engine/rotation/aha.ts',
  'src/core/engine/enemyMath.ts',
  'src/core/utils/calculator.ts',
  'src/data/lib/stats/conditionals/conditionals.ts',
  'src/data/lib/stats/conditionals/conditionals_base.ts',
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
const baseKits = load('data/lib/stats/conditionals/conditionals_base.js').default
const { LightCones } = load('data/db/lightcone.js')
const { Characters } = load('data/db/characters.js')
const relics = load('data/db/artifacts.js')
const { Stats, Element, TalentType } = load('domain/constant.js')
const math = load('core/engine/enemyMath.js')
const formula = load('core/engine/damageFormula.js')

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
  if (c.options?.length) return pick(c.options).value
  return current
}

function inputFor(team, artifacts, weakness, list = kits) {
  const buildConditionals = () =>
    team.map((m) =>
      m.cId
        ? (list.find((k) => k.id === m.cId) || kits.find((k) => k.id === m.cId)).conditionals(
            m.cons,
            m.major_traces,
            m.talents,
            team,
            false,
          )
        : null,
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

const cleanup = () => fs.rmSync(tmp, { recursive: true, force: true })

module.exports = {
  formula,
  _,
  RUNS,
  cleanup,
  load,
  calculateRotation,
  runSettings,
  isDamageRow,
  ABILITY_GROUPS,
  settings,
  abilityRows,
  totalRows,
  getTeamOutOfCombat,
  kits,
  baseKits,
  LightCones,
  Characters,
  relics,
  Stats,
  Element,
  TalentType,
  enemy,
  rand,
  int,
  pick,
  chance,
  newId,
  makeTeam,
  value,
  inputFor,
  calculatorSettings,
}
