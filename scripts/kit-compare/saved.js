/*
 * Checks keeping rotations: one per character on a team, and named ones loaded on any team.
 *
 *   node scripts/kit-compare/saved.js
 */
const { _, load, cleanup } = require('./rotation-setup')
const { switchCharacter, rotationToSave, loadRotation, missingCharacters } = load('core/engine/rotation/saved.js')

let failures = 0
const expect = (name, got, want) => {
  if (!_.isEqual(got, want)) {
    failures++
    console.log('FAIL', name, JSON.stringify(got), '!=', JSON.stringify(want))
  }
}

const line = (id, extra = {}) => ({ id, group: 'Skill', count: 1, state: null, changes: {}, rows: {}, ...extra })
const seele = {
  character: '1102',
  base: 'off',
  normal: { 'g|broken': true },
  states: [{ id: 's', name: 'S', changes: { 'f|1306|0|cipher': false } }],
  lines: [line('a'), line('b', { type: 'cast', effect: '1202:kit:benediction' })],
}

const kafka = switchCharacter(seele, '1005', { target: 'kept', 'g|broken': false })
expect('a new character', [kafka.character, _.map(kafka.lines, 'id'), kafka.states], ['1005', ['b'], seele.states])
expect('defaults under Normal', kafka.normal, { target: 'kept', 'g|broken': true })
expect('parked', kafka.others['1102'], _.omit(seele, 'character'))

const edited = { ...kafka, base: 'defaults', lines: [line('k')] }
const back = switchCharacter(edited, '1102', {})
expect('back again', _.omit(back, 'others'), seele)
expect('the other is parked', _.map(back.others['1005'].lines, 'id'), ['k'])
expect(
  'no nesting',
  _.some(back.others, (body) => 'others' in body),
  false,
)
expect('same character', switchCharacter(back, '1102', {}), back)
expect('nobody chosen yet', switchCharacter({ ...seele, character: null }, '1005', {}).others, {})

const saved = rotationToSave(back)
expect('saved alone', saved, seele)
saved.lines[0].count = 9
expect('saved is a copy', back.lines[0].count, 1)

const loaded = loadRotation(edited, seele, {})
expect('loaded', [loaded.character, loaded.lines], ['1102', seele.lines])
expect('loading keeps the one left', _.map(loaded.others['1005'].lines, 'id'), ['k'])
expect('not parked twice', '1102' in loaded.others, false)
const replaced = loadRotation(back, { ...seele, lines: [line('new')] }, {})
expect('loading over its own', [_.map(replaced.lines, 'id'), _.keys(replaced.others)], [['new'], ['1005']])

expect('missing teammates', missingCharacters(seele, ['1102']).sort(), ['1202', '1306'])
expect('all there', missingCharacters(seele, ['1102', '1202', '1306']), [])
expect(
  'Normal is left out',
  missingCharacters({ ...seele, states: [], lines: [], normal: { 'f|1217|0|x': 1 } }, []),
  [],
)

console.log(`${failures} failures`)
cleanup()
process.exit(failures ? 1 : 0)
