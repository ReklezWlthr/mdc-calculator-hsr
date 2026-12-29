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

// a DoT line ticked one character's DoTs; it now ticks the team's, so those that made up one tick become one line
const tick = (id, character, extra = {}) => line(id, { type: 'dot', character, ...extra })
const ticks = (lines) => migrate({ ...team, lines }).lines
const merged = ticks([tick('x', '1005', { rows: { 'Break Shock DMG': false } }), tick('y', '1307')])
expect('two in a row are one tick', merged, [line('x', { type: 'dot', rows: { '1005:Break Shock DMG': false } })])
expect('converting twice', ticks(merged), merged)
expect('the same character twice is two ticks', ticks([tick('x', '1005'), tick('y', '1005')]).length, 2)
expect('different settings stay apart', ticks([tick('x', '1005'), tick('y', '1307', { count: 2 })]).length, 2)
expect('apart if not in a row', ticks([tick('x', '1005'), line('c', { character: '1005' }), tick('y', '1307')]).length, 3)
expect('a tick takes no character', ticks([{ ...tick('x'), character: undefined }])[0].character, undefined)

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
