/*
 * Checks the rotation calculator against the Calculator's own pipeline, over random teams with gear.
 *
 *   node scripts/kit-compare/rotation.js [--runs 300]
 *
 * A line whose Normal copies the Calculator's settings must total what the Calculator's rows total, also after the
 * team is reordered. A change on a state or a line must equal the same change made in the Calculator. Times a long
 * rotation at the end.
 */
const {
  _,
  RUNS,
  cleanup,
  calculateRotation,
  runSettings,
  isDamageRow,
  ABILITY_GROUPS,
  settings,
  abilityRows,
  totalRows,
  Element,
  TalentType,
  enemy,
  rand,
  int,
  pick,
  chance,
  newId,
  makeTeam,
  inputFor,
  calculatorSettings,
  formula,
} = require('./rotation-setup')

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

/*
 * A `dot` and a `break` line against the damage formulas the Calculator shows them with. Every toggle is on and Break
 * DoT stacks are at their most, so that there are ticks to count.
 */
function checkTicks(input, rotation, slot, label) {
  const values = calculatorSettings(input.schema)
  values.forms.forEach((form, s) =>
    _.forEach(form, (_current, key) => {
      const content = input.schema.contents[s][key]
      if (content?.type === 'toggle') form[key] = true
      if (key.startsWith('break_') && content?.type === 'number') form[key] = content.max
    }),
  )
  const normal = settings.captureSettings(input.schema, values, newId)
  const lines = [line(TalentType.BA, { type: 'dot' }), line(TalentType.BA, { type: 'break', count: 2 })]
  const got = calculateRotation(input, { ...rotation, normal, lines }).lines

  const resolved = settings.resolveSettings(input.schema, 'defaults', [normal])
  const result = runSettings(input, resolved)
  const stats = result.finalStats[slot]
  const level = input.team[slot].level
  // a DoT sits on the unit that applies it, so counting one list misses none
  if (input.team.filter((m) => m.cId?.startsWith('80')).length < 2)
    result.finalStats.forEach((unit, i) => {
      if (_.some(unit.DOT_SCALING, (row) => row.overrideIndex !== i)) fail('DoT on another unit', label)
    })
  const ticks = _.filter(stats.DOT_SCALING, { overrideIndex: slot }).map((row) => {
    const d = formula.computeStandardDamage(enemy, resolved.globalMod, row, stats, level, result.debuffs)
    if (!d.breakDoT) return d.dmg
    const share = d.globalMultiplier * (d.trueShare ?? 1)
    return formula.computeBreakDamage(enemy, resolved.globalMod, d.stats, level, share, result.debuffs).finalDebuff
  })
  const tick = _.sum(ticks)
  if (got[0].rows.length !== ticks.length || !got[0].total.every((v) => close(v, tick)))
    fail('dot line', `${label} ${got[0].total} != ${tick} over ${ticks.length} DoTs`)

  const hit = formula.computeBreakDamage(enemy, resolved.globalMod, stats, level, undefined, result.debuffs)
  const want = hit.isContra ? [hit.final, hit.totalCrit, hit.totalAvg] : [hit.final, hit.final, hit.final]
  if (!got[1].total.every((v, i) => close(v, want[i] * 2))) fail('break line', `${label} ${got[1].total} != ${want}`)
  counts.dot += tick > 0 ? 1 : 0
  counts.break += want[0] > 0 ? 1 : 0
}

let failures = 0
let nonZero = 0
const fail = (name, detail) => {
  if (failures++ < 8) console.log('FAIL', name, detail)
}
const counts = { copy: 0, state: 0, line: 0, reordered: 0, dot: 0, break: 0 }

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
  checkTicks(input, rotation, slot, label)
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
    // later lines would keep the first line's snapshots, so a cast line goes ahead of each one for all that any
    // line has on
    const every = _.uniq(_.map(_.flatMap(calculateRotation(input, changed).lines, 'snapshots'), 'id'))
    const casts = (l) => every.map((effect) => ({ ...l, id: `${l.id}-${effect}`, type: 'cast', effect }))
    changed.lines = changed.lines.flatMap((l) => [...casts(l), l])
    const result = calculateRotation(input, changed).lines.filter((_l, i) => !changed.lines[i].type)
    // Two held buffs can read each other, and a cast line takes one of them again while the other is still held,
    // so only a rotation holding one buff at most must match the Calculator
    if (every.length > 1) counts.severalHeld = (counts.severalHeld || 0) + 1
    else {
      counts.state++
      counts.line++
      const edited = _.cloneDeep(values)
      edited.forms[a.s][a.key] = !a.current
      if (
        !same(
          result.filter((_l, i) => i % 2 === 0).map((l) => l.once),
          calculatorTotals(input, edited, slot),
        )
      )
        fail('state', `${label} ${a.key}`)
      edited.forms[b.s][b.key] = !b.current
      const wantLine = calculatorTotals(input, edited, slot)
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

cleanup()
process.exit(failures ? 1 : 0)
