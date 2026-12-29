/*
 * Checks an Aha Instant against the same Elation Skills written out as lines (spec section 11).
 *
 *   node scripts/kit-compare/aha.js
 */
const {
  _,
  cleanup,
  calculateRotation,
  load,
  settings,
  TalentType,
  newId,
  makeTeam,
  inputFor,
  chance,
  calculatorSettings,
} = require('./rotation-setup')

const { participantsOf, AHA } = load('core/engine/rotation/aha.js')

let failures = 0
let checks = 0
const expect = (name, got, want) => {
  checks++
  if (_.isEqual(got, want)) return
  failures++
  if (failures < 12) console.log('FAIL', name, `${JSON.stringify(got)} != ${JSON.stringify(want)}`)
}
const round = (totals) => _.map(totals, (v) => Math.round(v * 1e4) / 1e4)
const plus = (list) => [0, 1, 2].map((k) => _.sumBy(list, (t) => t[k]))

const teamOf = (ids, cons = 0) => {
  const { team, artifacts } = makeTeam()
  ids.forEach((cId, i) =>
    Object.assign(team[i], {
      cId,
      cons,
      major_traces: { a2: true, a4: true, a6: true },
      equipments: { weapon: null, artifacts: cId ? team[i].equipments.artifacts : [] },
    }),
  )
  return inputFor(team, artifacts, [])
}
const line = (character, group, extra = {}) => ({
  id: newId(),
  character,
  group,
  count: 1,
  state: null,
  changes: {},
  rows: {},
  ...extra,
})
const instant = (extra = {}) => line(undefined, TalentType.NONE, { type: 'aha', ...extra })
const punch = (n) => ({ 'g|punchline': n })
const run = (input, lines, normal = {}) => calculateRotation(input, { base: 'defaults', normal, states: [], lines })
const skill = (cId, extra) => line(cId, TalentType.SERVANT, extra)

const ELATION = ['1503', '1502', '8009', '1501', '1505', '1513', '1506']
const order = (input) => participantsOf(input.team, input.buildConditionals())

expect('Participant ID order', order(teamOf(['1506', '1502', AHA, '1503'])), ['1503', '1502', '1506', AHA])
expect('others stay out', order(teamOf(['1102', '1502', '1005', '1309'])), ['1502'])

for (let i = 0; i < 40; i++) {
  const picked = _.take(
    _.sortBy(ELATION, () => (chance(0.5) ? 1 : 0)),
    3,
  )
  const ids = [...picked, chance(0.7) ? AHA : '1102']
  const input = teamOf(
    _.sortBy(ids, () => (chance(0.5) ? 1 : 0)),
    i % 7,
  )
  const cIds = order(input)
  const others = _.without(cIds, AHA)
  const normal = settings.captureSettings(input.schema, calculatorSettings(input.schema), newId)
  const changes = punch(30 + i)
  const label = `run ${i} ${input.team.map((m) => m.cId)}`

  const [whole] = run(input, [instant({ changes, count: 2 })], normal).lines
  const apart = run(
    input,
    others.map((cId) => skill(cId, { changes, count: 2 })),
    normal,
  )
  expect(
    `same as separate lines, ${label}`,
    others.map((cId) => round(_.find(whole.members, ['cId', cId]).total)),
    apart.lines.map((l) => round(l.total)),
  )
  expect(`total, ${label}`, round(whole.total), round(plus(_.map(whole.members, 'total'))))
  expect(
    `shares, ${label}`,
    round(plus(_.values(run(input, [instant({ changes })], normal).byCharacter))),
    round(run(input, [instant({ changes })], normal).total),
  )
  if (!cIds.includes(AHA)) continue

  // Aha's True DMG, against the total typed in by hand: one run for each of Base, CRIT and Average
  const once = run(input, [instant({ changes })], normal).lines[0]
  const trueRow = (l) => _.find(l.rows, (r) => r.row.key === 'Main Target - True DMG')
  const notTrue = (l) => {
    const byKey = [{}, {}, {}]
    l.rows.forEach(({ row, ticked, totals, cId }) =>
      totals.forEach((v, k) => {
        if (v) byKey[k][`${cId}:${row.key}`] = ticked && row.scaling.property !== 'True DMG' ? v : 0
      }),
    )
    return byKey.map((values) => _.sum(_.values(values)))
  }
  const dealt = notTrue(once)
  const key = settings.formKey(AHA, false, 'aha_elation_total')
  const typed = [0, 1, 2].map((k) => {
    const lines = [
      ...others.map((cId) => skill(cId, { changes })),
      skill(AHA, { changes: { ...changes, [key]: dealt[k] } }),
    ]
    return trueRow(_.last(run(input, lines, normal).lines)).totals[k]
  })
  expect(`True DMG, ${label}`, round(trueRow(once).totals), round(typed))
  expect(`True DMG is something, ${label}`, trueRow(once).totals[0] > 0, true)
}

// a buff cast in the Instant reaches those after it, not those before
{
  const input = teamOf(['1503', '1502', '1506', '1102'])
  const [whole] = run(input, [instant({ changes: punch(40) })]).lines
  const key = 'f|1502|0|woe_whisper'
  const without = run(input, [instant({ changes: { ...punch(40), [key]: false } })]).lines[0]
  expect('not on before the Instant', whole.normal[key], false)
  expect('cast in the Instant', whole.casts.cast.map((c) => c.id).includes('1502:woe_whisper'), true)
  const member = (l, cId) => _.find(l.members, ['cId', cId]).total[0]
  expect('reaches those after', member(whole, '1506') > member(without, '1506'), true)
  expect('nothing to end that the Instant casts itself', _.map(whole.casts.on, 'id'), [])

  // ended on an Instant runs out before the first of them, and they cast it again
  const [, second] = run(input, [instant(), instant({ ended: ['1502:woe_whisper'] })]).lines
  expect('listed as on', _.map(second.casts.on, 'id').includes('1502:woe_whisper'), true)
  expect('ended before the first', second.normal[key], false)

  // unticking one member's hit leaves the others
  const [first] = whole.rows.filter((r) => r.ticked && r.totals[0] > 0)
  const [less] = run(input, [instant({ changes: punch(40), rows: { [`${first.cId}:${first.row.key}`]: false } })]).lines
  expect('unticked', less.total[0] < whole.total[0], true)

  // lines after it number the held buffs as written
  const after = run(input, [instant(), line('1102', TalentType.SKILL)]).lines
  expect(
    'line numbers',
    _.every(after[1].snapshots, (e) => e.since <= 1),
    true,
  )

  // the same after the team is reordered
  const moved = inputFor(
    [2, 0, 3, 1].map((i) => input.team[i]),
    input.artifacts,
    [],
  )
  expect('reordered', round(run(moved, [instant({ changes: punch(40) })]).total), round(whole.total))

  // with no one to take part the line counts nothing
  const none = teamOf(['1102', '1005', '1309', '1403'])
  const empty = run(none, [instant({ changes: punch(33) })])
  expect('nobody', [empty.total, empty.lines[0].punchline], [[0, 0, 0], 33])
}

console.log(`${checks} checks, ${failures} failures`)
cleanup()
process.exit(failures ? 1 : 0)
