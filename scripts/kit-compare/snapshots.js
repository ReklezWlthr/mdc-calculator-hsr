/*
 * Checks held snapshots in the rotation, for every snapshot effect, over random teams with gear.
 *
 *   node scripts/kit-compare/snapshots.js [--runs 40]     (runs per character)
 *
 * For each effect: a first line captures what the Calculator shows; a later line keeps it after its owner's stats
 * rise; a recast takes the new values; turning the effect off and on captures again; and recasting
 * everything equals a run with nothing held.
 */
const {
  _,
  RUNS,
  cleanup,
  calculateRotation,
  load,
  runSettings,
  settings,
  Stats,
  TalentType,
  chance,
  newId,
  makeTeam,
  inputFor,
  kits,
  baseKits,
} = require('./rotation-setup')

const { CAST_BY } = load('core/engine/rotation/castBy.js')

const per = process.argv.includes('--runs') ? RUNS : 40

const counts = { capture: 0, hold: 0, changed: 0, recast: 0, offOn: 0, retarget: 0, all: 0, line: 0 }
const effects = new Map() // effect ID to how often its values differed after the buff to its owner
let failures = 0
const fail = (name, detail) => {
  if (failures++ < 12) console.log('FAIL', name, detail)
}

const none = { held: {}, recast: [] }
// every toggle of the team on, so that snapshots behind one that starts off are reached too
const allOn = (schema) => {
  const changes = {}
  schema.forms.forEach((form, slot) =>
    _.forEach(form, (_current, key) => {
      const content = schema.contents[slot][key]
      if (content?.type !== 'toggle') return
      const stored = settings.storeSetting(schema, slot, key, true, false)
      changes[stored.key] = stored.value
    }),
  )
  return changes
}
const run = (input, [first, ...rest], snapshots) =>
  runSettings(
    input,
    settings.resolveSettings(input.schema, 'defaults', [{ ...allOn(input.schema), ...first }, ...rest]),
    snapshots,
  )

/** The held groups of one effect, comparable. */
const of = (held, id) =>
  _.fromPairs(
    _.map(_.sortBy(_.keys(held).filter((k) => k.startsWith(`${id}|`))), (k) => [
      k,
      _.sortBy(held[k].map((e) => `${e.stat}=${_.round(+e.item.value, 6)}`)),
    ]),
  )

/** Every held entry is what the units really have. */
const applied = (result) =>
  _.every(result.snapshots.held, (entries, key) => {
    const [, cId, memo] = key.split('|')
    const unit = _.find(result.finalStats, (x) => x.ID === cId)
    const target = +memo ? unit?.SUMMON_STATS : unit
    return entries.every(({ stat, item }) =>
      _.some(target?.[stat], (x) => x.name === item.name && x.value === item.value),
    )
  })

const BOOST = [
  [Stats.P_HP, 80],
  [Stats.P_ATK, 80],
  [Stats.CRIT_DMG, 80],
  [Stats.BE, 120],
  [Stats.SPD, 40],
  [Stats.ATK, 1500],
]

// the current kits, then the pre-buff versions that have their own
for (const [list, kit] of [...kits.map((k) => [kits, k]), ...baseKits.map((k) => [baseKits, k])]) {
  for (let i = 0; i < per; i++) {
    const { team, artifacts } = makeTeam()
    if (!team.some((m) => m.cId === kit.id)) {
      const member = team[0]
      member.cId = kit.id
      member.equipments.weapon = null
    }
    // Cyrene's Ode gives something only to certain characters
    if (kit.id === '1415') {
      const targets = _.without(
        ['1402', '1403', '1404', '1406', '1407', '1408', '1410', '1412', '1413', '1414', '8007'],
        team[0].cId,
      )
      _.sortBy(targets, () => (chance(0.5) ? 1 : 0))
        .slice(0, 3)
        .forEach((cId, n) => {
          const other = team.find((m) => m.cId === kit.id)
          const member = team.filter((m) => m !== other)[n]
          member.cId = cId
          member.equipments.weapon = null
        })
    }
    const input = inputFor(team, artifacts, [], list)
    const first = run(input, [{}], none)
    const owned = _.filter(first.snapshots?.on, (e) => e.id.startsWith(`${kit.id}:`))
    if (!first.snapshots) fail('no snapshot result', kit.id)
    if (!owned.length) {
      if (i > 5) break
      continue
    }
    const label = `${team.map((m) => m.cId)} cons ${team.find((m) => m.cId === kit.id).cons}`
    const slot = team.findIndex((m) => m.cId === kit.id)

    // the first line is the Calculator
    const plain = run(input, [{}])
    counts.capture++
    if (
      !_.isEqual(
        _.map(first.finalStats, (x) => x.getAtk()),
        _.map(plain.finalStats, (x) => x.getAtk()),
      ) ||
      !applied(first)
    )
      fail('capture', label)

    // everyone's stats rise, since some snapshots read a teammate's
    const boost = _.fromPairs(
      _.flatMap(_.filter(team, 'cId'), (member) =>
        BOOST.map(([name, value], n) => [
          settings.customKey(`b${member.cId}_${n}`),
          { owner: member.cId, memo: false, name, value, toggled: true, debuff: false },
        ]),
      ),
    )
    const fresh = run(input, [boost], none)
    const after = run(input, [boost], { held: first.snapshots.held, recast: [] })
    for (const { id } of owned) {
      if (!effects.has(id)) effects.set(id, 0)
      const before = of(first.snapshots.held, id)
      const now = of(fresh.snapshots.held, id)
      const kept = of(after.snapshots.held, id)
      if (!_.isEqual(before, now)) effects.set(id, effects.get(id) + 1)

      // a recipient that still receives it keeps the old values; a new one captures them now
      counts.hold++
      const wrong = _.keys(kept).filter((k) => !_.isEqual(kept[k], k in before ? before[k] : kept[k]))
      if (wrong.length || !applied(after)) fail('hold', `${id} ${label} ${wrong}`)
      if (!_.isEqual(before, now)) counts.changed++

      const recast = run(input, [boost], { held: first.snapshots.held, recast: [id] })
      counts.recast++
      // one that is recast reads what the others still hold, so it matches a fresh run only when it is alone
      if (first.snapshots.on.length === owned.length && !_.isEqual(of(recast.snapshots.held, id), now))
        fail('recast', `${id} ${label}`)
    }

    counts.all++
    const all = run(input, [boost], { held: first.snapshots.held, recast: owned.map((e) => e.id) })
    const others = first.snapshots.on.length > owned.length
    if (
      !others &&
      !_.isEqual(
        _.map(all.finalStats, (x) => x.getAtk()),
        _.map(fresh.finalStats, (x) => x.getAtk()),
      )
    )
      fail('recast everything', label)

    // every toggle of the owner off, then on again
    const off = {}
    _.forEach(input.schema.forms[slot], (current, key) => {
      const content = input.schema.contents[slot][key]
      if (content?.type === 'toggle' && !settings.isTechniqueSetting(content)) {
        const stored = settings.storeSetting(input.schema, slot, key, false, false)
        off[stored.key] = stored.value
      }
    })
    const stopped = run(input, [off], { held: first.snapshots.held, recast: [] })
    const gone = owned.filter((e) => !stopped.snapshots.on.some((x) => x.id === e.id))
    if (gone.length) {
      const again = run(input, [boost], { held: stopped.snapshots.held, recast: [] })
      for (const { id } of gone) {
        counts.offOn++
        // with others still held, the new capture reads their old values, so only who receives it can be compared
        const want = of(fresh.snapshots.held, id)
        const got = of(again.snapshots.held, id)
        const match = stopped.snapshots.on.length ? _.isEqual(_.keys(got), _.keys(want)) : _.isEqual(got, want)
        if (_.size(of(stopped.snapshots.held, id)) || !match) fail('off and on', `${id} ${label}`)
      }
    }

    // another target
    _.forEach(input.schema.contents[slot], (content, key) => {
      if (!settings.isTargetContent(input.schema, content) || !(key in input.schema.forms[slot])) return
      const current = input.schema.forms[slot][key]
      const other = _.find(content.options, (o) => o.value !== '0' && o.value !== current)
      if (!other) return
      const stored = settings.storeSetting(input.schema, slot, key, other.value, false)
      const change = { [stored.key]: stored.value }
      const moved = run(input, [change], { held: first.snapshots.held, recast: [] })
      const alone = run(input, [change], none)
      for (const { id } of owned) {
        counts.retarget++
        const got = of(moved.snapshots.held, id)
        const want = of(alone.snapshots.held, id)
        if (!_.isEqual(_.keys(got), _.keys(want))) fail('target change', `${id} ${label} ${key}`)
      }
    })

    // the same through a whole rotation: hold, then a cast line
    const line = (extra = {}) => ({
      id: newId(),
      character: kit.id,
      group: TalentType.BA,
      count: 1,
      state: null,
      changes: {},
      rows: {},
      ...extra,
    })
    const rotation = {
      base: 'defaults',
      normal: allOn(input.schema),
      states: [],
      lines: [
        line(),
        line({ changes: boost }),
        // Demiurge's trigger line names nobody, so that no Ode waits for it
        line({ type: 'cast', effect: owned[0].id, changes: boost, target: '' }),
        line({ changes: boost }),
      ],
    }
    const result = calculateRotation(input, rotation).lines
    counts.line++
    const at = (n) => _.find(result[n].snapshots, ['id', owned[0].id])
    if (at(0)?.since !== 0 || at(1)?.since !== 0 || at(2)?.since !== 2 || at(3)?.since !== 2)
      fail('lines', `${label} ${[0, 1, 2, 3].map((n) => at(n)?.since)}`)
    if (result[2].total.some((v) => v)) fail('cast line counts nothing', label)
  }
}

/** What the page says about one held buff on each line: the value, the line it is from, and why it was triggered. */
const reasons = () => {
  const { team, artifacts } = makeTeam()
  ;['1102', '1202', '1225', '1217'].forEach((cId, i) =>
    Object.assign(team[i], {
      cId,
      cons: 0,
      major_traces: { a2: true, a4: true, a6: true },
      equipments: { weapon: null, artifacts: team[i].equipments.artifacts },
    }),
  )
  const input = inputFor(team, artifacts, [])
  const key = (name, value) => {
    const slot = input.schema.forms.findIndex((form) => name in form)
    return settings.storeSetting(input.schema, slot, name, value, false).key
  }
  const target = key('tingyun_skill', '1')
  const stacks = key('fugue_a6', 1)
  const to = (slot) => ({ [target]: settings.storeSetting(input.schema, 1, 'tingyun_skill', slot, false).value })
  const line = (changes = {}, extra = {}) => ({
    id: newId(),
    character: '1102',
    group: TalentType.BA,
    count: 1,
    state: null,
    changes,
    rows: {},
    ...extra,
  })
  const read = (id, lines) =>
    calculateRotation(input, {
      base: 'defaults',
      normal: { ...allOn(input.schema), ...to('1') },
      states: [],
      lines,
    }).lines.map((l) => _.find(l.snapshots, ['id', id]))
  const expect = (name, got, want) => {
    if (!_.isEqual(got, want)) fail(name, `${JSON.stringify(got)} != ${JSON.stringify(want)}`)
  }
  const said = (effects) => effects.map((e) => (e ? `${e.since}:${e.reason || ''}` : '-'))

  const boost = { 'c|x': { owner: '1202', memo: false, name: Stats.P_ATK, value: 80, toggled: true, debuff: false } }
  const tingyun = '1202:kit:benediction'
  const held = read(tingyun, [
    line(),
    line(boost),
    line(boost, { type: 'cast', effect: tingyun }),
    line(),
    line({ [target]: false }),
    line(),
    line(to('3')),
    line(),
  ])
  expect('reasons', said(held), ['0:first', '0:', '2:', '2:', '-', '5:again', '6:target', '7:target'])
  const atk = (e) => _.round(_.sumBy(e.values, 'value'), 3)
  expect('held value', atk(held[1]), atk(held[0]))
  expect('triggered value rises', atk(held[2]) > atk(held[1]) && atk(held[3]) === atk(held[2]), true)
  expect('holder', [held[0].values[0].cId, held[6].values[0].cId], ['1102', '1225'])
  const huge = { 'c|x': { ...boost['c|x'], value: 100 } }
  const rich = read(tingyun, [line(), line(huge, { type: 'cast', effect: tingyun }), line(huge)])
  const capped = (e) => _.some(e.values, 'max')
  expect('at its cap, held, then under it', [held[0], held[1], rich[1], rich[2]].map(capped), [
    true,
    true,
    false,
    false,
  ])
  const a6 = '1225:kit:a6'
  expect('setting', said(read(a6, [line(), line({ [stacks]: 1 }), line({ [stacks]: 1 })])), [
    '0:first',
    '1:setting',
    '1:',
  ])

  // switched off and on again is not a change, a different value is, and so is one for an absent character
  const skill = key('tingyun_skill', '1')
  const toggle = `f|1202|0|${Object.keys(input.schema.forms[1]).find((k) => input.schema.contents[1][k]?.type === 'toggle')}`
  const absent = 'f|9999|0|some_toggle'
  const real = (layer) =>
    _.keys(settings.realChanges(input.schema, 'defaults', [{ ...allOn(input.schema), ...to('1') }], layer))
  expect('put back', real({ [toggle]: true, ...to('1'), [stacks]: String(input.schema.forms[2].fugue_a6) }), [])
  expect('changed', real({ [toggle]: false, [skill]: to('3')[target], [absent]: true }), [toggle, skill, absent])
  counts.reasons = 1
}
reasons()

/** A line using the ability that casts a buff triggers it, and no other line does. */
const casting = () => {
  const { team, artifacts } = makeTeam()
  team[0].cId = '1102'
  team[1].cId = '1202'
  team[2].cId = '1005'
  team[3].cId = '1217'
  team.forEach((member) => (member.equipments.weapon = null))
  const input = inputFor(team, artifacts, [])
  const tingyun = '1202:kit:benediction'
  const toTarget = settings.storeSetting(input.schema, 1, 'tingyun_skill', '1', false)
  const toggle = `f|1202|0|tingyun_skill`
  const boost = { 'c|x': { owner: '1202', memo: false, name: Stats.P_ATK, value: 80, toggled: true, debuff: false } }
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
  const read = (lines) =>
    calculateRotation(input, {
      base: 'defaults',
      normal: { [toTarget.key]: toTarget.value },
      states: [],
      lines,
    }).lines
  const seele = line('1102', TalentType.SKILL, { changes: boost })
  const held = (result) => _.find(result.snapshots, ['id', tingyun])
  const atk = (result) => _.round(_.sumBy(held(result)?.values, 'value'), 3)
  const after = (second) => read([line('1102', TalentType.SKILL), second, seele])[2]

  const skill = after(line('1202', TalentType.SKILL, { changes: boost }))
  const trigger = after(line(null, TalentType.NONE, { type: 'cast', effect: tingyun, changes: boost }))
  if (atk(skill) !== atk(trigger) || !_.isEqual(skill.total, trigger.total))
    fail('cast by a line', `${atk(skill)} ${skill.total} != ${atk(trigger)} ${trigger.total}`)
  const before = atk(after(line('1202', TalentType.ULT, { changes: boost })))
  if (!(atk(skill) > before)) fail('cast by a line', `not raised: ${before} to ${atk(skill)}`)
  for (const other of [
    line('1202', TalentType.BA, { changes: boost }),
    line('1202', TalentType.SKILL, { changes: boost, type: 'dot' }),
    line('1202', TalentType.SKILL, { changes: boost, type: 'break' }),
    line('1202', TalentType.SKILL, { changes: boost, count: 0 }),
    line('1102', TalentType.SKILL, { changes: boost }),
  ])
    if (atk(after(other)) !== before) fail('cast by another line', `${other.character} ${other.group} ${other.type}`)

  const [, own] = read([line('1102', TalentType.SKILL), line('1202', TalentType.SKILL)])
  if (!held(own)?.castHere || held(own).reason) fail('cast by a line', `shown as ${held(own)?.reason}`)
  const [off] = read([line('1202', TalentType.SKILL, { changes: { [toggle]: false, [toTarget.key]: false } })])
  if (held(off)) fail('cast while off', JSON.stringify(held(off).values))
  counts.casting = 1
}
casting()

// every held buff must say which ability casts it, even if none does
const unlisted = _.difference([...effects.keys()], _.keys(CAST_BY))
const unseen = _.difference(_.keys(CAST_BY), [...effects.keys()])
if (unlisted.length || unseen.length) fail('CAST_BY', `unlisted ${unlisted}; never seen ${unseen}`)

console.log(counts)
console.log('effects and how often the owner buff changed their value:', Object.fromEntries(effects))
console.log(`${failures} failures`)
cleanup()
process.exit(failures ? 1 : 0)
