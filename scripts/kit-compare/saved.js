/*
 * Checks keeping rotations: reading ones stored before lines named who acts, and named ones loaded on any team.
 *
 *   node scripts/kit-compare/saved.js
 */
const { _, load, cleanup } = require('./rotation-setup')
const { migrate, rotationToSave, loadRotation, actorsOf, missingCharacters, toRotationFile, readRotationFile } = load(
  'core/engine/rotation/saved.js',
)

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
expect(
  'apart if not in a row',
  ticks([tick('x', '1005'), line('c', { character: '1005' }), tick('y', '1307')]).length,
  3,
)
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

// one rotation as a file
const onDisk = (value) => JSON.parse(JSON.stringify(value))
const file = onDisk(toRotationFile({ id: 'x', name: 'Mine', rotation: { ...team, character: '1102' } }))
expect('a file holds the name and lines', readRotationFile(file), { name: 'Mine', rotation: team })
expect('an old shape is brought up to date', readRotationFile({ ...file, rotation: old }).rotation, migrate(old))

const refused = (name, value) => expect(name, readRotationFile(value), null)
refused('a full backup', { team: [], rotation: team, rotations: [], characters: [] })
refused('a bare rotation', team)
refused('nothing', null)
refused('a later version', { ...file, version: 2 })
refused('no name', { ...file, name: '  ' })
refused('no rotation', { ...file, rotation: undefined })
refused('an unknown base', { ...file, rotation: { ...team, base: 'x' } })
refused('no lines', { ...file, rotation: { ...team, lines: undefined } })
const withLine = (extra) => ({ ...file, rotation: { ...team, lines: [{ ...team.lines[0], ...extra }] } })
refused('a line that is not an object', { ...file, rotation: { ...team, lines: [null] } })
refused('a line without settings', withLine({ changes: undefined }))
refused('a line without ticks', withLine({ rows: undefined }))
refused('a count that is not a number', withLine({ count: '2' }))
refused('an effect that is not text', withLine({ effect: 5 }))
refused('ended that is not a list', withLine({ ended: 'x' }))
refused('a state without settings', { ...file, rotation: { ...team, states: [{ id: 's', name: 'S' }] } })

// every kind of line the page can add, with the fields it may leave unset
const every = {
  ...team,
  lines: [
    line('a', { character: '1102', target: '1202', ended: ['1202:form'] }),
    line('b', { type: 'cast', effect: '1202:kit:benediction', character: undefined }),
    line('c', { type: 'dot' }),
    line('d', { type: 'break', character: '1102', memo: true }),
    line('e', { type: 'aha', state: 's' }),
    line('f', { character: null, target: null, ended: null, effect: null }),
  ],
}
const read = readRotationFile(onDisk(toRotationFile({ id: 'x', name: 'All', rotation: every })))
expect('every kind of line', read?.rotation, onDisk(every))
refused('a state without a name', { ...file, rotation: { ...team, states: [{ id: 's', changes: {} }] } })
refused('a state name that is not text', {
  ...file,
  rotation: { ...team, states: [{ id: 's', name: {}, changes: {} }] },
})
refused('a line state that is not text', withLine({ state: {} }))
refused('ended holding something else', withLine({ ended: [{}] }))

console.log(`${failures} failures`)
cleanup()
process.exit(failures ? 1 : 0)
