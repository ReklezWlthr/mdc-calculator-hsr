/*
 * Checks which buffs a rotation's casts switch on, on which lines and for whom (spec section 10).
 *
 *   node scripts/kit-compare/casts.js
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
  kits,
  baseKits,
} = require('./rotation-setup')

const { MODIFIERS, TECHNIQUE, techniqueKey, techniques } = load('core/engine/rotation/casts.js')
const { missingCharacters } = load('core/engine/rotation/saved.js')

let failures = 0
let checks = 0
const expect = (name, got, want) => {
  checks++
  if (_.isEqual(got, want)) return
  failures++
  console.log('FAIL', name, `${JSON.stringify(got)} != ${JSON.stringify(want)}`)
}

const teamOf = (ids) => {
  const { team, artifacts } = makeTeam()
  ids.forEach((cId, i) =>
    Object.assign(team[i], {
      cId,
      cons: 0,
      major_traces: { a2: true, a4: true, a6: true },
      equipments: { weapon: null, artifacts: team[i].equipments.artifacts },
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
const { BA, SKILL, ULT, SERVANT, NONE } = TalentType
const run = (input, lines, normal = {}) =>
  calculateRotation(input, { base: 'defaults', normal, states: [], lines }).lines
/** What each line's settings above Normal make of one setting. */
const on = (result, cId, key) => result.map((l) => l.normal[`f|${cId}|0|${key}`])
const given = (result) => result.map((l) => l.casts.cast.map((c) => c.target))

// a buff is off before its caster's line and on from it
{
  const input = teamOf(['1102', '1309', '1403', '1306'])
  const lines = [line('1102', BA), line('1309', ULT), line('1102', BA)]
  const result = run(input, lines)
  expect('from the cast', on(result, '1309', 'concerto'), [false, true, true])
  expect('raises the next line', result[2].total[0] > result[0].total[0], true)

  // a buff no line casts keeps what Normal has
  expect('not cast', on(run(input, [line('1102', BA)]), '1309', 'concerto'), [undefined])

  const ended = run(input, [
    line('1102', BA),
    line('1309', ULT),
    line('1102', BA, { ended: ['1309:concerto'] }),
    line('1102', BA),
    line('1309', ULT),
    line('1102', BA),
  ])
  expect('ended until cast again', on(ended, '1309', 'concerto'), [false, true, false, false, true, true])
  expect('ended is listed where it ran out', _.map(ended[2].casts.on, 'id'), ['1309:concerto'])
  expect('and not after', _.map(ended[3].casts.on, 'id'), [])
  expect(
    'fresh only when it was off',
    ended.map((l) => _.map(l.casts.cast, 'fresh')),
    [[], [true], [], [], [true], []],
  )

  // a state or the line itself has the last word
  const key = 'f|1309|0|concerto'
  const forced = run(input, [line('1102', BA, { changes: { [key]: true } }), line('1309', ULT), line('1102', BA)])
  expect('a line forces it on', forced[0].total, forced[2].total)

  // Techniques start a buff, unless one was not used
  const skill = [line('1102', BA), line('1403', SKILL), line('1102', BA)]
  expect('Technique', on(run(input, skill), '1403', 'numinosity'), [true, true, true])
  expect('no Technique', on(run(input, skill, { [techniqueKey('1403')]: false }), '1403', 'numinosity'), [
    false,
    true,
    true,
  ])

  // the team order does not matter
  const moved = teamOf(['1306', '1403', '1309', '1102'])
  moved.team.forEach((m) => Object.assign(m, _.find(input.team, ['cId', m.cId])))
  const again = inputFor(moved.team, input.artifacts, [])
  expect(
    'reordered',
    run(again, lines).map((l) => on([l], '1309', 'concerto')[0]),
    on(result, '1309', 'concerto'),
  )
}

// a buff on one ally goes to whoever attacks next, or to whom the line says, and they keep it
{
  const input = teamOf(['1102', '1306', '1005', '1202'])
  const lines = [
    line('1306', SKILL),
    line('1005', BA),
    line('1102', BA),
    line('1306', SKILL, { target: '1102' }),
    line('1102', BA),
  ]
  const result = run(input, lines)
  expect('one ally', given(result), [['1005'], [], [], ['1102'], []])
  expect('the first keeps it', on(result, '1005', 'sparkle_skill'), [true, true, true, true, true])
  expect('the second from their cast', on(result, '1102', 'sparkle_skill'), [false, false, false, true, true])
  expect('never the caster', _.includes(result[0].casts.cast[0].targets, '1306'), false)

  const benediction = run(input, [
    line('1202', SKILL, { target: '1005' }),
    line('1102', BA),
    line('1202', SKILL, { target: '1102' }),
  ])
  expect('aimed', on(benediction, '1202', 'tingyun_skill'), [
    { target: '1005', memo: false },
    { target: '1005', memo: false },
    { target: '1102', memo: false },
  ])
  expect('not aimed keeps Normal', on(run(input, [line('1202', SKILL)]), '1202', 'tingyun_skill'), [undefined])

  // a buff trigger line switches on what the ability behind it casts
  const trigger = run(input, [
    line('1102', BA),
    line(null, NONE, { type: 'cast', effect: '1202:kit:benediction', target: '1102' }),
    line('1202', SKILL),
  ])
  expect('trigger line', trigger[1].casts.cast.length > 0, true)

  expect(
    'a missing target is reported',
    missingCharacters({ base: 'defaults', normal: {}, states: [], lines: [line('1306', SKILL, { target: '1102' })] }, [
      '1306',
    ]),
    ['1102'],
  )
}

// a support's line with no damage is passed over when picking who gets it
{
  const input = teamOf(['1102', '1306', '1202', '1005'])
  const result = run(input, [line('1306', SKILL), line('1202', SKILL), line('1102', BA)])
  expect('the next to deal damage', given(result)[0], ['1102'])
}

// Foxian Prayer can be aimed
{
  const input = teamOf(['1415', '1403', '1005', '1225'])
  const prayer = run(input, [line('1225', SKILL, { target: '1005' })])
  expect('Foxian Prayer', on(prayer, '1225', 'foxian_prayer'), [{ target: '1005', memo: false }])

  const e6 = teamOf(['1225', '1102', '1005', '1202'])
  e6.team[0].cons = 6
  const full = inputFor(e6.team, e6.artifacts, [])
  const [toggle] = run(full, [line('1225', SKILL), line('1102', BA)])
  const cast = _.find(toggle.casts.cast, ['id', '1225:foxian_prayer'])
  expect('Foxian Prayer at E6 has no one to pick', [cast.targets, cast.target], [[], null])
  expect('and is on', toggle.normal['f|1225|0|foxian_prayer'], true)
}

// Demiurge's Memosprite Skill is Minuet, or an Ode on one ally
{
  const picker = (result) => _.find(result.casts.cast, ['id', '1415:ode'])
  const ids = (result) => _.map(result.casts.cast, 'id')

  // no one-time Ode in the team: Minuet unless told otherwise
  const input = teamOf(['1415', '1403', '1005', '1225'])
  const [minuet, bonus, heir] = run(input, [
    line('1415', SERVANT),
    line('1415', SERVANT, { target: '1005' }),
    line('1415', SERVANT, { target: '1403' }),
  ])
  expect('Minuet by default', [picker(minuet).target, picker(minuet).idle], [null, 'Minuet (no target)'])
  expect('Minuet gives no bonus', ids(minuet), ['1415:ode'])
  expect('Minuet deals damage', minuet.total[0] > 0, true)
  expect('an ally to pick', picker(minuet).targets, ['1403', '1005', '1225'])
  expect('a non-Heir gets the bonus', ids(bonus), ['1415:cyrene_non_ch', '1415:ode'])
  expect('and there is no attack', [bonus.rows.length, bonus.total], [0, [0, 0, 0]])
  expect('only the one picked', on([bonus], '1005', 'cyrene_non_ch').concat(on([bonus], '1403', 'cyrene_non_ch')), [
    true,
    false,
  ])
  expect('an Heir gets their Ode', ids(heir), ['1415:cyrene_tribbie', '1415:ode'])
  expect('which is on', heir.normal['f|1415|0|cyrene_tribbie'], true)

  // exactly one Heir with a one-time Ode: it goes to them
  const once = teamOf(['1415', '1402', '1005', '1403'])
  const [auto, chosen] = run(once, [line('1415', SERVANT), line('1415', SERVANT, { target: '' })])
  expect('the only one-time Heir', [picker(auto).target, auto.normal['f|1415|0|cyrene_aglaea']], ['1402', true])
  expect('Minuet can still be chosen', [picker(chosen).target, chosen.total[0] > 0], [null, true])

  // two of them: the line says which, and a one-time Ode can be marked as ended
  const two = teamOf(['1415', '1402', '1404', '1005'])
  const result = run(two, [
    line('1415', SERVANT),
    line('1415', SERVANT, { target: '1402' }),
    line('1415', SERVANT, { target: '1404' }),
    line('1402', BA, { ended: ['1415:cyrene_aglaea'] }),
  ])
  expect('nobody until picked', picker(result[0]).target, null)
  expect('each on from its cast', on(result, '1415', 'cyrene_aglaea'), [false, true, true, false])
  expect('the other stays', on(result, '1415', 'cyrene_mydei'), [false, false, true, true])

  // the element and the counter have their own off values
  const values = teamOf(['1415', '1406', '1407', '1005'])
  const pair = run(values, [
    line('1005', BA),
    line('1415', SERVANT, { target: '1406' }),
    line('1415', SERVANT, { target: '1407' }),
    line('1005', BA),
  ])
  expect('Ode to Trickery', on(pair, '1415', 'cyrene_cipher'), ['none', 'patron', 'patron', 'patron'])
  expect('Ode to Life and Death', on(pair, '1415', 'cyrene_cas'), [0, 0, 100, 100])
  expect(
    'whole-battle Odes are never listed as ending',
    _.filter(_.map(pair[3].casts.on, 'id'), (id) => id.startsWith('1415:')),
    [],
  )

  // Ode to Earth comes with any use
  const earth = teamOf(['1415', '1414', '1005', '1102'])
  expect('Ode to Earth on Minuet', on(run(earth, [line('1415', SERVANT)]), '1415', 'cyrene_dhpt'), [true])
  expect('not without Dan Heng', on(run(input, [line('1415', SERVANT)]), '1415', 'cyrene_dhpt'), [undefined])

  // an Ode is no attack: a buff on one ally passes it over
  const sparkle = teamOf(['1415', '1306', '1005', '1403'])
  const passed = run(sparkle, [line('1306', SKILL), line('1415', SERVANT, { target: '1005' }), line('1005', BA)])
  expect('Sparkle skips the Ode line', _.find(passed[0].casts.cast, ['id', '1306:sparkle_skill']).target, '1005')

  // a buff trigger line can be the Ode too
  const trigger = run(input, [line(null, NONE, { type: 'cast', effect: '1415:kit:ode', target: '1403' })])
  expect('trigger line', on(trigger, '1415', 'cyrene_tribbie'), [true])

  // Minuet leaves the values of an Ode already given as they were; another Ode takes them afresh
  const tb = teamOf(['1415', '8007', '1005', '1102'])
  const held = (last) => {
    const lines = [
      line('1415', SKILL),
      line('1415', SERVANT, { target: '8007' }),
      line('1415', ULT),
      line('1415', SERVANT, last),
    ]
    const results = run(tb, lines)
    const value = (result) => {
      const ode = _.find(result.snapshots, ['id', '1415:kit:ode'])
      return _.find([...(ode?.values || []), ...(ode?.others || [])], ['stat', 'CRIT Rate'])?.value
    }
    return [value(results[1]), value(results[3])]
  }
  const [before, after] = held({ target: '' })
  expect('held through Minuet', [before > 0, after], [true, before])
  const [first, again] = held({ target: '8007' })
  expect('taken again by an Ode', again > first, true)
}

// a character's own states start with the cast too, and an enhanced ability is read as casts have it
{
  const input = teamOf(['1301', '1310', '1102', '1202'])
  const gall = run(input, [line('1301', BA), line('1301', ULT), line('1301', BA)])
  expect('Gallagher enhanced', on(gall, '1301', 'gall_ba'), [false, true, true])
  expect('no debuff before the Ultimate', _.map(gall[0].casts.cast, 'id'), [])
  expect('the debuff after it', _.map(gall[2].casts.cast, 'id'), ['1301:gall_ba_debuff'])

  const fly = run(input, [line('1310', SKILL), line('1102', BA), line('1310', ULT), line('1310', SKILL)])
  expect('Firefly enhanced', on(fly, '1310', 'complete_combustion'), [false, false, true, true])
  expect('lower before her Ultimate', fly[0].total[0] < fly[3].total[0], true)
  expect(
    'listed to end on her own lines only',
    [1, 3].map((i) => _.map(fly[i].casts.on, 'id').includes('1310:complete_combustion')),
    [false, true],
  )
  expect('no Ultimate, as Normal has it', on(run(input, [line('1310', SKILL)]), '1310', 'complete_combustion'), [
    undefined,
  ])
}

// a counter that switches a buff, as Seele's SPD is from Eidolon 2, is at zero until cast
{
  const input = teamOf(['1102', '1301', '1005', '1202'])
  input.team[0].cons = 2
  const e2 = inputFor(input.team, input.artifacts, [])
  const result = run(e2, [line('1102', BA), line('1102', SKILL), line('1102', BA)])
  expect(
    'a number',
    on(result, '1102', 'seele_spd').map((v) => v > 0),
    [false, true, true],
  )
}

// some are on as the battle starts
{
  const input = teamOf(['1307', '1410', '1304', '1407'])
  const result = run(input, [line('1307', SKILL), line('1410', ULT), line('1304', SKILL), line('1407', ULT)])
  expect('Black Swan A4', on(result, '1307', 'bs_skill')[0], true)
  expect('Hysilens A2', on(result, '1410', 'hycilens_ult')[0], true)
  expect('Aventurine A4', result[0].normal['f|1410|0|wager'], true)
  expect('Castorice Technique', on(result, '1407', 'lost_netherland')[0], true)
  input.team[0].major_traces = { a2: true, a4: false, a6: true }
  const without = inputFor(input.team, input.artifacts, [])
  expect('not without the trace', on(run(without, [line('1307', SKILL)]), '1307', 'bs_skill')[0], true)
  const later = run(without, [line('1410', BA), line('1307', SKILL)])
  expect('not without the trace, until cast', on(later, '1307', 'bs_skill'), [false, true])
}

// a pre-buff kit casts only what it has
{
  const input = teamOf(['1005', '1222', '1307', '1205'])
  const before = inputFor(input.team, input.artifacts, [], baseKits)
  const result = run(before, [line('1222', ULT), line('1307', SKILL), line('1205', SKILL)])
  expect(
    'nothing by its raw key',
    _.flatMap(result, (l) => _.filter(l.casts.cast, (c) => c.text === c.id.split(':')[1])),
    [],
  )
}

// every Technique is in one place, whether it starts a buff or has a switch of its own
{
  const input = teamOf(['1310', '1304', '1313', '1101'])
  const list = (normal, base = 'defaults') => techniques(input.schema, base, normal)
  expect('who has one, without Sunday', _.map(list({}), 'cId'), ['1310', '1304', '1101'])
  for (const [n, item] of list({}).entries()) {
    const off = item.flipped()
    expect(
      `off and on ${item.cId}`,
      [item.used, list(off)[n].used, list(list(off)[n].flipped())[n].used],
      [true, false, true],
    )
    const form = settings.resolveSettings(input.schema, 'defaults', [off]).forms
    if (item.cId === '1304') expect('an element goes to None', form[1].aven_tech, '0')
    if (item.cId === '1101') expect('a switch goes off', form[3].bronya_tech, false)
  }
  expect('turned on under All off', list(list({}, 'off')[2].flipped(), 'off')[2].used, true)
}

// Little Ica's healing tally is what the lines heal, and Ode to Sky adds to Hyacine's part of it
{
  const KEY = 'f|1409|0|ica_tally'
  const input = teamOf(['1409', '1415', '1005', '1102'])
  const skill = () => line('1409', SKILL)
  const ica = (extra) => line('1409', SERVANT, extra)
  const typed = (value) => ica({ changes: { [KEY]: value } })
  const minuet = () => line('1415', SERVANT, { target: '' })
  const near = (name, got, want) =>
    expect(name, [got, Math.abs(got - want) <= Math.abs(want) * 1e-9 || want], [got, true])

  const [empty] = run(input, [ica()])
  expect('nothing healed yet', [empty.tally.before, empty.total[0]], [0, 0])

  const [heal, first, second] = run(input, [skill(), ica(), ica()])
  // four in the team and Demiurge are healed, and Little Ica once
  expect('a heal fills it', [heal.tally.before, heal.tally.healed > 0, heal.tally.after], [0, true, heal.tally.healed])
  near('Little Ica leaves half', first.tally.after, heal.tally.healed / 2)
  near('so the next hit is half', second.total[0], first.total[0] / 2)
  near('twice over on one line', run(input, [skill(), ica({ count: 2 })])[1].total[0], first.total[0] * 1.5)
  near('dealt agrees', run(input, [skill(), ica({ count: 2 })])[1].dealt[0][0], first.total[0] * 1.5)

  const carried = run(input, [typed(10000), ica()])
  expect(
    'a typed tally',
    [carried[0].tally.before, carried[0].tally.after, carried[1].tally.before],
    [10000, 5000, 5000],
  )
  near('the hit is in proportion', carried[1].total[0], carried[0].total[0] / 2)

  const e6 = teamOf(['1409', '1415', '1005', '1102'])
  e6.team[0].cons = 6
  const six = inputFor(e6.team, e6.artifacts, [])
  // Eidolon 1 comes with it, so the attack heals some of it back
  const kept = run(six, [typed(10000)])[0].tally
  near('Eidolon 6 clears 12%', kept.after - kept.healed, 8800)

  const plain = heal.tally.healed
  const raised = 1 + 0.36 + 0.072 * (input.team[1].talents.memo_skill - 1)
  const sky = run(input, [minuet(), line('1409', SKILL, { count: 3 }), skill()])
  expect('Minuet gives two stacks', sky[0].sky, 2)
  near('which run out within a line', sky[1].tally.healed, plain * (raised * 2 + 1))
  expect('and are then gone', sky[2].tally.boosted, false)
  near(
    'one use more',
    run(input, [minuet(), minuet(), line('1409', SKILL, { count: 3 })])[2].tally.healed,
    plain * raised * 3,
  )
  const trigger = run(input, [line(null, NONE, { type: 'cast', effect: '1415:kit:ode', target: '1409' }), skill()])
  expect('a trigger line too', [trigger[0].sky, trigger[1].tally.boosted], [2, true])

  // Little Ica's own Talent heal takes no stack
  const talent = run(input, [minuet(), line('1409', TalentType.SERVANT_T), skill()])
  expect('Talent heal not raised', [talent[1].tally.healed > 0, talent[1].tally.boosted], [true, false])
  near('both stacks left', talent[2].tally.healed, plain * raised)

  // Eidolon 1 heals an ally who attacks in After Rain
  const e1 = teamOf(['1409', '1415', '1005', '1102'])
  e1.team[0].cons = 1
  const one = inputFor(e1.team, e1.artifacts, [])
  const attack = run(one, [line('1005', BA)])[0]
  expect('an ally attack adds to it', [attack.tally.own, attack.tally.healed > 0], [false, true])
  expect('not without Eidolon 1', run(input, [line('1005', BA)])[0].tally, undefined)
  expect('not out of After Rain', run(one, [line('1005', BA)], { 'f|1409|0|clear_skies': false })[0].tally, undefined)

  // other characters' lines and the tally's own counter
  expect('no tally without Hyacine', run(teamOf(['1005', '1415', '1102', '1403']), [minuet()])[0].sky, undefined)
  expect('listed apart from counters', _.map(first.counters, 'key').includes('ica_tally'), false)
}

// only a memosprite the lines have on the field is healed
{
  const input = teamOf(['1409', '1413', '1407', '1415'])
  const sprites = (lines, normal) => _.map(_.filter(run(input, lines, normal), 'tally.own'), (l) => l.tally.sprites)
  const skill = () => line('1409', SKILL)
  const noTechnique = { 't|1407': false }
  expect('Evey from the start, Netherwing by Technique', sprites([skill()])[0], ['1413', '1407', '1415'])
  expect('Netherwing not without it', sprites([skill()], noTechnique)[0], ['1413', '1415'])
  const evey = [
    skill(),
    line('1413', SERVANT, { changes: { 'f|1413|0|memoria': 16, 'f|1413|1|memoria': 16 } }),
    skill(),
    line('1413', SKILL),
    skill(),
  ]
  expect(
    'Evey spent, then back',
    sprites(evey, noTechnique).map((s) => s.includes('1413')),
    [true, false, true],
  )
  const wing = [skill(), line('1407', ULT), skill(), line('1407', TalentType.SERVANT_T), skill()]
  expect(
    'Netherwing detonated',
    sprites(wing, noTechnique).map((s) => s.includes('1407')),
    [false, true, false],
  )
  const late = [skill(), line('1415', ULT), skill()]
  expect(
    'Demiurge once summoned',
    sprites(late, noTechnique).map((s) => s.includes('1415')),
    [false, true],
  )
  const [with3] = run(input, [skill()])
  const [with2] = run(input, [skill()], noTechnique)
  expect('one more healed', with3.tally.healed > with2.tally.healed, true)
}

// Cipher's and Robin Summer's tallies are the non-True DMG the lines deal
{
  const team = (cipher = 0, robin = 1) => {
    const input = teamOf(['1406', '1512', '1409', '1005'])
    input.team[0].cons = cipher
    input.team[1].cons = robin
    return inputFor(input.team, input.artifacts, [])
  }
  const kafka = () => line('1005', BA)
  const thief = (extra) => line('1406', ULT, extra)
  const birds = (extra) => line('1512', SERVANT, extra)
  const near = (name, got, want) =>
    expect(name, [got, Math.abs(got - want) <= Math.abs(want) * 1e-9 || want], [got, true])
  const record = (result, cId) => _.find(result.records, { cId })
  const input = team()

  const [basic, spent, again] = run(input, [kafka(), thief(), thief()])
  const rate = record(spent, '1406').before[2] / basic.total[2]
  expect(
    'a share of 12%, more when fast',
    [0.12, 0.18, 0.24].some((v) => Math.abs(v - rate) < 1e-9),
    true,
  )
  near('Base has its own', record(spent, '1406').before[0], basic.total[0] * rate)
  near('CRIT has its own', record(spent, '1406').before[1], basic.total[1] * rate)
  expect(
    'the Ultimate clears it',
    [record(spent, '1406').after, record(again, '1406').before],
    [
      [0, 0, 0],
      [0, 0, 0],
    ],
  )
  near('which is its True DMG', spent.total[1] - again.total[1], record(spent, '1406').before[1] * 0.5 || 0)
  near('each use of two', run(input, [kafka(), thief({ count: 2 })])[1].total[2], spent.total[2] + again.total[2])

  const typed = run(input, [thief({ changes: { 'f|1406|0|recorded_dmg': 100000 } }), thief()])
  expect('a typed tally', record(typed[0], '1406').before, [100000, 100000, 100000])
  expect('spent once', record(typed[1], '1406').before, [0, 0, 0])

  // True DMG is not tallied: two Ultimates tally nothing back once Cipher's own is cleared
  const e6 = team(6)
  const [, six] = run(e6, [kafka(), thief()])
  const kept = record(six, '1406')
  expect('Eidolon 6 returns 20%', kept.after[2] > kept.before[2] * 0.2, true)
  const follow = run(e6, [line('1406', TalentType.TALENT), thief()])
  // the same SPD on both lines, so only the follow-up's 16% sets their shares apart
  const shareOf = (by) => record(run(e6, [by, thief()])[1], '1406').before[2] / run(e6, [by])[0].total[2]
  near('and tallies 28 to 12 of the follow-up', shareOf(line('1406', TalentType.TALENT)) / shareOf(kafka()), 28 / 12)
  // under 140 SPD only the Eidolon 1 bonus is left
  const slow = { 'c|1': { owner: '1406', memo: false, name: 'SPD', value: -200, toggled: true, debuff: false } }
  const held = run(e6, [line('1406', TalentType.TALENT, { changes: slow }), thief({ changes: slow })])
  near('no SPD bonus when slow', record(held[1], '1406').before[2] / held[0].total[2], 0.28 * 1.5)

  // a line that is not used shows nothing worked out from the engine's stand-in figure
  const unused = run(input, [thief({ count: 0 }), birds({ count: 0 })])
  expect(
    'nothing at a count of 0',
    _.every(unused, (result) => _.every(result.rows, (r) => r.totals[2] < 1e5)),
    true,
  )

  const e4 = team(4)
  const extra = (lines) => _.some(run(e4, lines, {})[0].rows, (r) => r.row.key.startsWith("Cipher E4's"))
  expect('Eidolon 4 at an empty tally', [extra([kafka()]), extra([line('1406', BA)])], [true, true])
  const off = run(e4, [line('1406', BA)], { 'f|1406|0|recorded_dmg': 0 })[0]
  expect(
    'and under All off',
    _.some(off.rows, (r) => r.row.key.startsWith("Cipher E4's")),
    true,
  )

  const [first, sing, repeat] = run(input, [kafka(), birds(), birds()])
  near('Robin takes it all', record(sing, '1512').before[2], first.total[2])
  const empty = run(input, [birds()])[0]
  near('then halves it, own hit in', record(sing, '1512').after[2], (first.total[2] + empty.total[2]) / 2)
  near('so the next starts there', record(repeat, '1512').before[2], record(sing, '1512').after[2])
  near(
    'twice over on one line',
    run(input, [kafka(), birds({ count: 2 })])[1].total[2],
    sing.total[2] + repeat.total[2],
  )
  expect('no tally without Eidolon 1', run(team(0, 0), [kafka(), birds()])[1].records, undefined)

  // DoT ticks and Break DMG are dealt too
  const tally = (lines) => record(_.last(run(input, [...lines, thief()])), '1406').before[2]
  expect('a DoT line', tally([line('1005', NONE, { type: 'dot' })]) > 0, true)
  expect('a Break line', tally([line('1005', NONE, { type: 'break' })]) > 0, true)

  const all = run(input, [kafka(), line('1409', SKILL), line('1409', SERVANT), thief(), birds()])
  expect(
    'all three in one team',
    [all[2].tally.before > 0, record(all[3], '1406').before[2] > 0, record(all[4], '1512').before[2] > 0],
    [true, true, true],
  )

  // Aha's True DMG is not tallied either
  const aha = teamOf(['1406', '1511', '1506', '1005'])
  const [instant, after] = run(aha, [line(null, NONE, { type: 'aha' }), thief()])
  const share = record(after, '1406').before[2] / instant.total[2]
  expect('an Aha Instant, its True DMG apart', share > 0 && share < rate * 1.5 + 1e-9, true)
}

// every mapped buff is in its kit, and every buff a kit takes from an ability is mapped or left out on purpose
const LEFT_OUT = [
  'sunday_e6',
  'peerage',
  'companion_protocol',
  'course',
  'mem_support',
  'true_knowledge',
  'phainon_excess_coreflame',
  // hidden in the kit; Little Ica's tally works it out
  'cyrene_hyacine',
  // how strong the Bondmate's Shield is, not a buff
  'cyrene_dhpt_shield',
]
const talents = _.fromPairs(
  ['basic', 'skill', 'ult', 'talent', 'memo_skill', 'memo_talent', 'elation', 'finality'].map((k) => [k, 6]),
)
for (const [name, list] of [
  ['kits', kits],
  ['pre-buff', baseKits],
]) {
  for (const kit of list) {
    const team = [kit.id, '1102', '1001', '1002'].map((cId) => ({ cId }))
    const content = kit.conditionals(6, { a2: true, a4: true, a6: true }, talents, team, false)
    const shared = _.compact([..._.compact(content.teammateContent || []), ..._.compact(content.allyContent || [])])
    const all = [..._.compact(content.content || []), ...shared]
    const mapped = _.filter(MODIFIERS, { cId: kit.id })
    const absent = mapped.filter((m) => !_.some(all, { id: m.key })).map((m) => m.key)
    expect(`${name} ${kit.id} mapped but absent`, absent, kit.id === '1222' && absent.length ? ['lingsha_ult'] : [])
    const unmapped = shared
      .filter((c) => /skill|ult|servant/i.test(c.trace || ''))
      .filter((c) => !_.some(mapped, { key: c.id }) && !_.includes(LEFT_OUT, c.id))
    expect(`${name} ${kit.id} not mapped`, _.map(unmapped, 'id'), [])
  }
}
// a DoT line ticks everyone's DoTs, and two of one name are ticked and counted apart
{
  const input = teamOf(['1005', '1103', '1406', '1002'])
  const broken = { 'f|1005|0|break_Kafka': true, 'f|1103|0|break_Serval': true }
  const tick = (extra) => line(undefined, NONE, { type: 'dot', ...extra })
  const [all] = run(input, [tick()], broken)
  const shocks = all.rows.filter((r) => r.row.key === 'Break Shock DMG')
  expect('a Break Shock each', shocks.map((r) => r.cId), ['1005', '1103'])
  const [without] = run(input, [tick({ rows: { '1103:Break Shock DMG': false } })], broken)
  expect('only one unticked', _.round(all.total[2] - without.total[2], 3), _.round(shocks[1].totals[2], 3))
  expect('everyone with a DoT', _.map(all.members, 'cId'), ['1005', '1103'])
  const spent = run(input, [tick(), line('1406', ULT)], broken)[1]
  const before = _.find(spent.records, { cId: '1406' }).before[2]
  const single = run(input, [tick({ count: 2 }), line('1406', ULT)], broken)[1]
  expect('tallied once per tick', _.round(_.find(single.records, { cId: '1406' }).before[2] / before, 6), 2)
}

// Break Freeze and Entanglement tick on the enemy's turn but are not DoTs
{
  // Hysilens has Eidolon 1, which raises DoT DMG
  const input = teamOf(['1001', '1306', '1410', '1005'])
  const on = { 'f|1001|0|break_March 7th': true, 'f|1410|0|break_Hysilens': true }
  const tick = () => line(undefined, NONE, { type: 'dot' })
  const freeze = (cons) => {
    input.team[2].cons = cons
    const [all] = run(inputFor(input.team, input.artifacts, []), [tick()], on)
    return _.find(all.rows, (r) => r.row.key === 'Break Frozen DMG')?.totals[2]
  }
  expect('March freezes', freeze(0) > 0, true)
  expect('no DoT multiplier on it', freeze(1), freeze(0))
}

// an ability's Frozen DMG lands on the enemy's turn, with the caster's stats then
{
  const input = teamOf(['1001', '1104', '1002', '1005'])
  const tick = (extra) => line(undefined, NONE, { type: 'dot', ...extra })
  const [hit, turn] = run(input, [line('1001', ULT), tick()])
  expect('not on the ability', _.some(hit.rows, (r) => r.row.key.startsWith('Frozen DMG')), false)
  const frozen = turn.rows.filter((r) => r.cId === '1001')
  expect(
    'listed on the enemy turn, unticked',
    frozen.map((r) => [r.row.key, r.ticked]),
    [['Frozen DMG (Ultimate)', false], ['Frozen DMG (Technique)', false]],
  )
  const ticked = { rows: { '1001:Frozen DMG (Ultimate)': true } }
  const boost = { 'c|1': { owner: '1001', memo: false, name: 'ATK%', value: 1, toggled: true, debuff: false } }
  const [before] = run(input, [tick(ticked)])
  const [after] = run(input, [tick({ ...ticked, changes: boost })])
  expect('counted once ticked', before.total[2] > 0, true)
  expect('with the stats of the enemy turn', after.total[2] > before.total[2], true)
}

_.forEach(TECHNIQUE, (keys, cId) =>
  expect(
    `Technique ${cId}`,
    keys.filter((key) => !_.some(MODIFIERS, { cId, key })),
    [],
  ),
)

console.log(`${checks} checks, ${failures} failures`)
cleanup()
process.exit(failures ? 1 : 0)
