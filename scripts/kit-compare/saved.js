/*
 * Checks keeping rotations: reading ones stored before lines named who acts, and named ones loaded on any team.
 *
 *   node scripts/kit-compare/saved.js
 */
const { _, load, cleanup } = require('./rotation-setup')
const { migrate, rotationToSave, loadRotation, actorsOf, missingCharacters } = load('core/engine/rotation/saved.js')

let failures = 0
const expect = (name, got, want) => {
  if (!_.isEqual(got, want)) {
    failures++
    console.log('FAIL', name, JSON.stringify(got), '!=', JSON.stringify(want))
  }
}

const line = (id, extra = {}) => ({ id, group: 'Skill', count: 1, state: null, changes: {}, rows: {}, ...extra })
const team = {
  base: 'off',
  normal: { 'g|broken': true },
  states: [{ id: 's', name: 'S', changes: { 'f|1306|0|cipher': false } }],
  lines: [
    line('a', { character: '1102' }),
    line('b', { type: 'cast', effect: '1202:kit:benediction' }),
    line('c', { character: '1005' }),
  ],
}

const old = {
  ...team,
  character: '1102',
  others: { 1005: { base: 'defaults', normal: {}, states: [], lines: [line('k')] } },
  lines: [line('a'), team.lines[1]],
}
expect('old lines take the character', migrate(old), { ...team, lines: team.lines.slice(0, 2) })
expect('migrating twice', migrate(migrate(old)), migrate(old))
expect('nothing to migrate', migrate(team), team)
expect('nobody was chosen', migrate({ ...old, character: null }).lines, old.lines)
expect('nothing stored', migrate(undefined), { base: 'defaults', normal: {}, states: [], lines: [] })

const saved = rotationToSave(team)
expect('saved alone', saved, team)
saved.lines[0].count = 9
expect('saved is a copy', team.lines[0].count, 1)

const loaded = loadRotation(team, { target: 'team', 'g|broken': false })
expect('loaded', loaded.lines, team.lines)
expect('defaults under Normal', loaded.normal, { target: 'team', 'g|broken': true })

expect('who acts', actorsOf(team.lines), ['1102', '1005'])
expect('missing teammates', missingCharacters(team, ['1102']).sort(), ['1005', '1202', '1306'])
expect('all there', missingCharacters(team, ['1102', '1005', '1202', '1306']), [])
expect('Normal is left out', missingCharacters({ ...team, states: [], lines: [], normal: { 'f|1217|0|x': 1 } }, []), [])

console.log(`${failures} failures`)
cleanup()
process.exit(failures ? 1 : 0)
