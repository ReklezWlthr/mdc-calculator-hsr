// Brings src/data/db/enemies.ts up to date with the community datamine. Run after each game patch.
//
//   node scripts/update-enemies.mjs            report only
//   node scripts/update-enemies.mjs --write    append missing enemies
//   node scripts/update-enemies.mjs --fix      also correct entries that match no version of that enemy in game
//   --data <dir>                               use already downloaded tables instead of fetching them
//
// Names are what saved setups store, so existing names are never changed or removed. Existing Max HP is only
// reported, because one name can cover several difficulties.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const ts = createRequire(import.meta.url)('typescript')

const SOURCE = 'https://gitlab.com/Dimbreath/turnbasedgamedata/-/raw/main/'
const TABLES = {
  monsters: 'ExcelOutput/MonsterConfig.json',
  templates: 'ExcelOutput/MonsterTemplateConfig.json',
  text: 'TextMap/TextMapEN.json',
  stages: 'ExcelOutput/StageConfig.json',
}
// Memory of Chaos, Pure Fiction, Apocalyptic Shadow and Anomaly Arbitration
const ENDGAME = [
  'ChallengeMazeConfig',
  'ChallengeStoryMazeConfig',
  'ChallengeBossMazeConfig',
  'ChallengePeakConfig',
  'ChallengePeakBossConfig',
].map((name) => `ExcelOutput/${name}.json`)
const TARGET = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/data/db/enemies.ts')
// HPBase of an enemy whose app baseHp is 1
const HP_UNIT = 93

const ELEMENTS = {
  Physical: 'PHYSICAL',
  Fire: 'FIRE',
  Ice: 'ICE',
  Thunder: 'LIGHTNING',
  Wind: 'WIND',
  Quantum: 'QUANTUM',
  Imaginary: 'IMAGINARY',
}
const STATUSES = {
  STAT_CTRL: 'CONTROL',
  STAT_CTRL_Frozen: 'FROZEN',
  STAT_Confine: 'IMPRISON',
  STAT_Entangle: 'ENTANGLE',
  STAT_DOT_Burn: 'BURN',
  STAT_DOT_Electric: 'SHOCKED',
  STAT_DOT_Poison: 'WIND_SHEAR',
  STAT_DOT_Bleed: 'BLEED',
}
const TYPES = { Minion: 'Normal', MinionLv2: 'Normal', Elite: 'Elite', LittleBoss: 'Boss', BigBoss: 'Boss' }
// Game name to the name this app already uses for it
const ALIASES = {
  'Abundance Sprite: Wooden Lupus': 'Abundance Sprite: Wooden Lepus',
  "Dreamjolt Troupe's Mr. Domescreen": "Dreamjolt Troupe's Domescreen",
  'Ice Edge': 'Ice Edge (1)',
  'Lance of the Eternal Freeze': 'Lance of the Eternal Freeze (1)',
  'Lord of Saṃvartasthāyi, Asat Pramad': 'Lord of Saṃvartasthāyi, Asat Pramad: "Formation"',
  'Shadow Jackhyena': 'Shadow Jackyena',
}
// Values checked in game that the tables do not hold, so --fix leaves them alone
const KEEP = {
  // Third phase of the fight. The tables only give the Toughness of the earlier Septimus phases
  '"Embryo of Philosophy" Sunday': ['toughness'],
  // From the HSR wiki
  'Flame Reaver of Doomsday Led Astray': ['toughness'],
  'Annihilator of Desolation Mistral: Mother of Deception': ['toughness'],
}
// Other forms of an enemy that the preset list does not carry
const VARIANT = /\((Bug|Complete|Corrupted|Illusion|Projection|Rare)\)/
// Later phases of a boss fight, under their own name. The bestiary and the endgame stages only list the first phase
const PHASE_FORMS = new Set([
  '"Embryo of Philosophy" Madness',
  'Lord of Saṃvartasthāyi, Asat Pramad: "Existence"',
  'Lord of Saṃvartasthāyi, Asat Pramad: "Decay"',
])

const args = process.argv.slice(2)
const fix = args.includes('--fix')
const write = fix || args.includes('--write')
const dataDir = args.includes('--data') ? args[args.indexOf('--data') + 1] : null

// Text hashes are 64-bit and would be rounded if parsed as numbers
const parse = (body) => JSON.parse(body.replace(/("Hash":\s*)(-?\d+)/g, '$1"$2"'))

const load = async (file) => {
  if (dataDir) return parse(fs.readFileSync(path.join(dataDir, path.basename(file)), 'utf8'))
  console.log(`Downloading ${file}`)
  const response = await fetch(SOURCE + file)
  if (!response.ok) throw new Error(`${response.status} for ${SOURCE + file}`)
  return parse(await response.text())
}

const readCurrent = (source) => {
  const module = { exports: {} }
  const enumProxy = new Proxy({}, { get: (_, key) => key })
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  new Function('module', 'exports', 'require', code)(module, module.exports, () => ({
    Element: enumProxy,
    DebuffTypes: enumProxy,
  }))
  return module.exports.Enemies
}

const unmapped = new Set()
const value = (object, fallback = 0) => object?.Value ?? fallback
const round = (number) => Math.round(number * 1000) / 1000
const lookup = (map, key, kind) => {
  if (!map[key]) unmapped.add(`${kind} "${key}"`)
  return map[key]
}

const toEntry = (monster, template, name) => ({
  id: monster.MonsterID,
  name,
  type: lookup(TYPES, template.Rank, 'rank'),
  weakness: (monster.StanceWeakList || []).map((item) => lookup(ELEMENTS, item, 'element')).filter(Boolean),
  baseHp: round((value(template.HPBase) * value(monster.HPModifyRatio, 1)) / HP_UNIT),
  toughness: round((value(template.StanceBase) * value(monster.StanceModifyRatio, 1)) / 3),
  res: Object.fromEntries(
    (monster.DamageTypeResistance || [])
      .filter((item) => value(item.Value))
      .map((item) => [lookup(ELEMENTS, item.DamageType, 'element'), round(value(item.Value))]),
  ),
  statusRes: Object.fromEntries(
    (monster.DebuffResist || [])
      .filter((item) => value(item.Value))
      .map((item) => [lookup(STATUSES, item.Key, 'status'), round(value(item.Value))]),
  ),
  // Some records omit this. That is not the same as 0, so existing values are kept
  effRes: template.StatusResistanceBase && round(value(template.StatusResistanceBase)),
  // Renamed quest copies of an enemy have their own id under the original's template
  primary: monster.MonsterID === monster.MonsterTemplateID,
  listed: !!template.AtlasSortID || endgame.has(monster.MonsterTemplateID),
})

// The app writes total immunity as Infinity, the game as 1
const normalise = (field, data) => {
  if (field === 'weakness') return JSON.stringify([...data].sort())
  if (field === 'res' || field === 'statusRes')
    return JSON.stringify(
      Object.entries(data)
        .filter(([, v]) => v)
        .map(([k, v]) => [k, v === Infinity ? 1 : v])
        .sort(),
    )
  return JSON.stringify(data)
}
const FIELDS = ['weakness', 'toughness', 'res', 'statusRes', 'effRes']
const differs = (a, b) =>
  FIELDS.filter((field) => b[field] !== undefined && normalise(field, a[field]) !== normalise(field, b[field]))

const format = {
  weakness: (list) => `[${list.map((item) => `Element.${item}`).join(', ')}]`,
  toughness: String,
  effRes: String,
  res: (data) => formatMap('Element', data),
  statusRes: (data) => formatMap('DebuffTypes', data),
}
const formatMap = (type, data) => {
  const entries = Object.entries(data)
  if (!entries.length) return '{}'
  return `{\n${entries.map(([k, v]) => `      [${type}.${k}]: ${v},\n`).join('')}    }`
}
const formatName = (name) => `\`${name.replace(/[\\`]/g, '\\$&').replace(/\$\{/g, '\\${')}\``
const formatEntry = (entry) => `  {
    name: ${formatName(entry.name)},
    type: '${entry.type}',
    weakness: ${format.weakness(entry.weakness)},
    baseHp: ${entry.baseHp},
    toughness: ${entry.toughness},
    res: ${format.res(entry.res)},
    statusRes: ${format.statusRes(entry.statusRes)},
    effRes: ${entry.effRes ?? 0},
  },
`

const describe = (field, data) =>
  typeof data !== 'object' ? data : Array.isArray(data) ? data.join(' ') : JSON.stringify(data).replace(/"/g, '')

const [monsters, templates, text, stages] = await Promise.all(Object.values(TABLES).map(load))
const challenges = (await Promise.all(ENDGAME.map(load))).flat()

// Templates of every enemy placed in an endgame stage
const events = new Set(
  challenges.flatMap((item) =>
    Object.entries(item).flatMap(([key, ids]) => (key.includes('EventIDList') ? ids : [])),
  ),
)
const templateOf = new Map(monsters.map((item) => [item.MonsterID, item.MonsterTemplateID]))
const endgame = new Set(
  stages
    .filter((stage) => events.has(stage.StageID))
    .flatMap((stage) => stage.MonsterList.flatMap((wave) => Object.values(wave).map((id) => templateOf.get(id)))),
)

let source = fs.readFileSync(TARGET, 'utf8')
const current = readCurrent(source)
const templateById = new Map(templates.map((item) => [item.MonsterTemplateID, item]))

// Every version of each enemy, lowest (the ordinary one) first
const game = new Map()
for (const monster of [...monsters].sort((a, b) => a.MonsterID - b.MonsterID)) {
  const template = templateById.get(monster.MonsterTemplateID)
  if (!template) continue
  const raw = String(text[monster.MonsterName?.Hash] || '').replace(/<[^>]*>/g, '')
  if (!raw) continue
  const name = ALIASES[raw] || raw
  const key = name.toLowerCase()
  if (!game.has(key)) game.set(key, [])
  game.get(key).push(toEntry(monster, template, name))
}

const known = new Set(current.map((item) => item.name.toLowerCase()))
const added = []
const skipped = []
for (const [key, versions] of game) {
  const entry = versions.find((item) => item.primary)
  if (!entry || known.has(key) || VARIANT.test(entry.name)) continue
  if (!entry.listed && !PHASE_FORMS.has(entry.name)) {
    if (entry.type === 'Boss') skipped.push(`${entry.name} (in neither the bestiary nor an endgame stage)`)
  } else if (!entry.weakness.length) skipped.push(`${entry.name} (no Weakness to preset)`)
  // Toughness sits on the parts of these, and a preset locks the field
  else if (!entry.toughness) skipped.push(`${entry.name} (no Toughness to preset)`)
  else added.push(entry)
}
added.sort((a, b) => a.id - b.id)

const corrections = []
const hp = []
const unknown = []
for (const item of current) {
  const versions = game.get(item.name.toLowerCase())
  if (!versions) {
    unknown.push(item.name)
    continue
  }
  if (!versions.some((version) => version.baseHp === item.baseHp))
    hp.push(`${item.name}: ${item.baseHp} here, ${[...new Set(versions.map((v) => v.baseHp))].join(' / ')} in game`)
  // Correct towards the version closest to what is here, so a matching field is not swapped for another form's
  const to = versions.reduce((best, next) => (differs(item, next).length < differs(item, best).length ? next : best))
  const fields = differs(item, to).filter((field) => !KEEP[item.name]?.includes(field))
  if (fields.length) corrections.push({ item, to, fields })
}

console.log(`\n${current.length} presets, ${added.length} missing, ${corrections.length} differ from the game`)
if (added.length) console.log(`\nMissing:\n  ${added.map((item) => item.name).join('\n  ')}`)
const noEffRes = added.filter((item) => item.effRes === undefined).map((item) => item.name)
if (noEffRes.length) console.log(`\nNo Effect RES in the data, written as 0. Check the wiki:\n  ${noEffRes.join('\n  ')}`)
if (corrections.length) {
  console.log('\nDiffer (here, then game):')
  for (const { item, to, fields } of corrections)
    for (const field of fields)
      console.log(`  ${item.name} | ${field} | ${describe(field, item[field])} | ${describe(field, to[field])}`)
}
if (hp.length) console.log(`\nMax HP differs, left alone:\n  ${hp.join('\n  ')}`)
if (unknown.length) console.log(`\nNot found in game data, left alone:\n  ${unknown.join('\n  ')}`)
if (skipped.length) console.log(`\nSkipped:\n  ${skipped.join('\n  ')}`)
if (unmapped.size) {
  console.error(`\nUnmapped game values, nothing written: ${[...unmapped].join(', ')}`)
  process.exit(1)
}
if (!write) process.exit(0)

if (fix) {
  for (const { item, to, fields } of corrections) {
    const literal = [formatName(item.name), `'${item.name.replace(/'/g, "\\'")}'`, `"${item.name}"`].find((form) =>
      source.includes(`name: ${form},`),
    )
    const start = source.indexOf(`name: ${literal},`)
    const end = source.indexOf('\n  },', start)
    if (!literal || end < 0) throw new Error(`Cannot locate ${item.name}`)
    let block = source.slice(start, end)
    for (const field of fields) {
      const pattern = new RegExp(`(\\n    ${field}: )(\\{\\}|\\{[\\s\\S]*?\\n    \\}|\\[[\\s\\S]*?\\]|[^\\n{\\[]+)(,)`)
      if (!pattern.test(block)) throw new Error(`Cannot locate ${field} of ${item.name}`)
      block = block.replace(pattern, (_, before, __, after) => before + format[field](to[field]) + after)
    }
    source = source.slice(0, start) + block + source.slice(end)
  }
}
const close = source.lastIndexOf('\n]')
source = source.slice(0, close + 1) + added.map(formatEntry).join('') + source.slice(close + 1)
fs.writeFileSync(TARGET, source)
console.log(`\nWrote ${added.length} new, ${fix ? corrections.length : 0} corrected to ${path.relative('.', TARGET)}`)
