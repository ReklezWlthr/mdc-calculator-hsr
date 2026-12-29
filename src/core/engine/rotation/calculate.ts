/*
 * Totals a rotation. Each line runs the engine once with its own settings and adds up its rows with the shared row
 * module. Lines run from top to bottom: a snapshot buff keeps what it first gave until a line casts it again.
 */
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { IArtifactEquip, ITeamChar, Element, TalentProperty, TalentType } from '@src/domain/constant'
import { Rotation, RotationLine, SettingChanges } from '@src/domain/rotation'
import _ from 'lodash'
import { computeTeamStats } from '../computeStats'
import { buildWeaponConditionals } from '../conditionalSetup'
import { EnemyFormulaInput } from '../damageFormula'
import { AbilityRow, abilityRows, breakTotals, dotRows, rowTotals, Totals, splitRows } from '../rowDamage'
import { expandInstants, foldInstants, participantsOf } from './aha'
import { castBy } from './castBy'
import { castLayers, isOdeLine, LineCasts, odeTarget } from './casts'
import { formKey, layers, ResolvedSettings, resolveSettings, SettingSchema } from './settings'
import { damageRecords, isTrueRow, LineRecord, PLACEHOLDER, withFigure } from './records'
import { healedBy, ICA_HITS, LineTally, SKY_STACKS, spriteField, TALLY_KEY, TALLY_OWNERS, tallyRules } from './tally'
import { ActiveSnapshot, effectOfKey, HeldSnapshots, SnapshotInput } from '../snapshots'

export interface RotationInput {
  team: ITeamChar[]
  artifacts: IArtifactEquip[]
  buildConditionals: () => any[] // fresh ones for each run
  schema: SettingSchema
  enemy: EnemyFormulaInput
  weakness: Element[]
  effectOrder?: string[]
}

export const ABILITY_GROUPS = [
  TalentType.BA,
  TalentType.SKILL,
  TalentType.ULT,
  TalentType.TALENT,
  TalentType.TECH,
  TalentType.SERVANT,
  TalentType.SERVANT_T,
]

/** Heals, shields and DoT ticks are no part of an action's damage. A detonation is. */
export const isDamageRow = (row: AbilityRow) => {
  if (row.kind !== 'hit') return true
  const { property, detonate, trueOf } = row.scaling
  const hit = trueOf?.hit || row.scaling
  if (property === TalentProperty.HEAL || property === TalentProperty.SHIELD) return false
  const tick = hit.property === TalentProperty.DOT || hit.property === TalentProperty.BREAK_DOT
  return !tick || !!(detonate || hit.detonate)
}

export interface LineResult {
  rows: { row: AbilityRow; ticked: boolean; totals: Totals; cId?: string }[] // `cId`: whose, in an Aha Instant
  once: Totals
  total: Totals // times the line's count
  dealt: Record<string, Totals> // `total` by the team slot that deals it
  casts: Pick<LineCasts, 'cast' | 'on'>
  normal: SettingChanges // Normal as this line has it, with what has been cast
  punchline?: number // as this line has it
  counters?: { key: string; text: string; value: number; min: number; max?: number }[] // the acting character's own
  snapshots: LineSnapshot[] // the ones on for this line
  tally?: LineTally // Little Ica's healing tally, on a line that reads or adds to it
  sky?: number // stacks of Ode to Sky this line gives Hyacine
  records?: LineRecord[] // the damage tallies this line spends
  members?: { cId: string; total: Totals }[] // an Aha Instant: everyone in it, in the order they act
}

export interface HeldValue {
  cId: string // who holds it
  memo: boolean
  stat: string
  value: number
  max?: boolean // at its cap
}

/** Why a line triggered a buff, other than being its trigger line. */
export type TriggerReason = 'first' | 'setting' | 'target' | 'again'

export interface LineSnapshot extends ActiveSnapshot {
  since: number // the index of the earliest line whose cast still counts here, for those in `values`
  reason?: TriggerReason // set on the line that triggered it
  values: HeldValue[] // what the chosen character holds, else their memosprite, else a teammate
  matters: boolean // whether those in `values` count towards this line's total
  castHere: boolean // triggered by this line's own ability
  others: HeldValue[] // what the rest of the team holds
}

export const runSettings = (input: RotationInput, settings: ResolvedSettings, snapshots?: SnapshotInput) => {
  const weapons = buildWeaponConditionals(input.team, 0)
  return computeTeamStats({
    team: _.cloneDeep(input.team),
    artifacts: input.artifacts,
    conditionals: input.buildConditionals(),
    forms: _.cloneDeep(settings.forms),
    custom: _.cloneDeep(settings.custom),
    customDebuff: _.cloneDeep(settings.customDebuff),
    weakness: [...input.weakness],
    globalMod: { ...settings.globalMod },
    weaponConditionals: weapons.weaponConditionals,
    weaponTeamConditionals: weapons.weaponTeamConditionals,
    weaponAllyConditionals: weapons.weaponAllyConditionals,
    effectOrder: input.effectOrder,
    snapshots,
  })
}

const sum = (list: Totals[]) => _.map([0, 1, 2], (i) => _.sumBy(list, (totals) => totals[i])) as Totals

/** Every line as written, none of them an Aha Instant. */
const calculateLines = (input: RotationInput, rotation: Rotation): LineResult[] => {
  const slotOf = (cId: string) => (cId ? _.findIndex(input.team, (member) => member?.cId === cId) : -1)
  // lines with the same settings and held values share one engine run
  const runs = new Map<string, ReturnType<typeof computeTeamStats>>()
  let held: HeldSnapshots = {}
  let since: Record<string, number> = {} // the line that captured each held group
  // the settings each held effect was cast with, for those whose amount they change
  let used: Record<string, { reads: string[]; values: string }> = {}
  const settingsRead = (reads: string[], forms: any[]) =>
    JSON.stringify(_.map(forms, (form) => [_.pick(form, reads), _.pick(form?.memo, reads)]))
  const triggered = new Set<string>() // effects some earlier line has had on

  /** One effect as a line has it: the values held, who holds them, and since which line. */
  const describe = (effect: ActiveSnapshot, next: HeldSnapshots, read: string[], actor: string) => {
    const groups = _.filter(_.keys(next), (key) => effectOfKey(key) === effect.id)
    const all: (HeldValue & { key: string })[] = _.flatMap(groups, (key) => {
      const [, cId, memo] = key.split('|')
      return _.map(next[key], ({ stat, item }) => ({ key, cId, memo: !!+memo, stat, value: item.value, max: item.max }))
    })
    const own = _.filter(all, { cId: actor, memo: false })
    const summon = _.filter(all, { cId: actor, memo: true })
    // a teammate whose stats a hit uses, or anyone if there is none
    const first = _.find(all, (item) => _.includes(read, item.cId)) || _.first(all)
    const values = own.length ? own : summon.length ? summon : _.filter(all, { cId: first?.cId, memo: first?.memo })
    const matters = !!(own.length || summon.length) || _.includes(read, first?.cId)
    return { values, matters, others: _.difference(all, values), keys: _.uniq(_.map(values, 'key')) }
  }

  let plain: ReturnType<typeof computeTeamStats>
  /** Whether a character's ability has a hit, as Normal has them. */
  const deals = (cId: string, group: TalentType) => {
    plain ??= runSettings(input, resolveSettings(input.schema, rotation.base, [rotation.normal]))
    return _.some(abilityRows(plain.finalStats[slotOf(cId)], group), isDamageRow)
  }
  const casting = castLayers(input.schema, rotation, deals)
  const kits = input.buildConditionals()
  const ica = tallyRules(input.team, kits)
  // the tally starts from nothing: only the healing on these lines is in it
  let tally = 0
  let sky = 0
  const field = spriteField(input.team, rotation)
  const records = damageRecords(input.team)
  // damage tallies start from nothing too, one figure each for Base, CRIT and Average
  const figures: Record<string, Totals> = _.fromPairs(_.map(records, ({ cId }) => [cId, [0, 0, 0] as Totals]))
  /** The stacks and other numbers a character's kit assumes, as a line has them. */
  const countersOf = (slot: number, forms: Record<string, any>[]) =>
    _.map(
      _.filter(
        _.uniqBy(_.compact<any>(kits[slot]?.content), 'id'),
        (item) => item.type === 'number' && item.show && !TALLY_OWNERS[item.id] && item.id in (forms[slot] || {}),
      ),
      ({ id, text, min, max }) => ({ key: id, text, value: +forms[slot][id], min: min || 0, max }),
    )

  const lines: LineResult[] = _.map(rotation.lines, (line: RotationLine, at: number) => {
    const { cast: casts, on, layer } = casting[at]
    const cast = line.type === 'cast'
    const selected = cast ? -1 : slotOf(line.character)
    const given = ica?.cyrene && isOdeLine(line) && (cast || line.count > 0) ? SKY_STACKS * (line.count || 1) : 0
    sky += given
    field.enter(line)
    // Hyacine's own line, or Little Ica's
    const hers = !!ica && !line.type && selected === ica.slot
    // the damage tallies of whoever's line this is, which can be typed here
    const mine = _.filter(records, (record) => !cast && selected === record.slot)
    // casts sit above Normal, so a state or the line itself still has the last word
    const normal = {
      ...rotation.normal,
      ...layer,
      ...(hers && { [formKey(line.character, false, TALLY_KEY)]: tally }),
      ...(hers && { [formKey(line.character, true, TALLY_KEY)]: tally }),
      ..._.fromPairs(
        _.flatMap(mine, ({ cId, key }) => _.map([false, true], (memo) => [formKey(cId, memo, key), figures[cId][2]])),
      ),
    }
    const empty: LineResult = {
      rows: [],
      once: [0, 0, 0],
      total: [0, 0, 0],
      dealt: {},
      snapshots: [],
      casts: { cast: casts, on },
      normal,
      punchline: line.changes['g|punchline'],
      sky: given || undefined,
    }
    // a line whose character has left does nothing, not even to held buffs
    if (!cast && selected < 0) return empty
    const above = layers(rotation, line.state, line).slice(1)
    const settings = resolveSettings(input.schema, rotation.base, [normal, ...above])
    empty.punchline = settings.globalMod.punchline
    // a tally typed on the line or its state takes over from here
    if (hers) tally = +settings.forms[ica.slot][TALLY_KEY] || 0
    _.forEach(mine, ({ cId, key, slot }) => {
      const set = +settings.forms[slot][key] || 0
      if (set !== figures[cId][2]) figures[cId] = [set, set, set]
    })
    _.forEach(records, ({ key, slot }) => {
      const form = settings.forms[slot]
      if (form.memo && key in form.memo) form.memo = { ...form.memo, [key]: PLACEHOLDER }
      settings.forms[slot] = { ...form, [key]: PLACEHOLDER }
    })
    const changed = _.keys(_.pickBy(used, ({ reads, values }) => settingsRead(reads, settings.forms) !== values))
    // a support using the ability that casts a buff triggers it again, without a trigger line
    const usedOn = odeTarget(line, _.compact(_.map(input.team, 'cId')))
    // Demiurge's Minuet grants no Ode, so it leaves the values of those already given as they were
    const triggers =
      !line.type && line.count > 0
        ? _.filter(castBy(line.character, line.group), (effect) => effect !== '1415:kit:ode' || !!usedOn)
        : []
    const recast = _.uniq([...(line.type === 'cast' ? _.compact([line.effect]) : []), ...triggers, ...changed])
    const id = JSON.stringify([settings, held, recast])
    if (!runs.has(id)) runs.set(id, runSettings(input, settings, { held, recast }))
    const result = runs.get(id)

    const next = result.snapshots.held
    const before = held
    since = _.mapValues(next, (_entries, key) =>
      key in held && !_.includes(recast, effectOfKey(key)) ? since[key] : at,
    )
    held = next
    used = _.fromPairs(
      _.map(_.filter(result.snapshots.on, 'reads'), ({ id, reads }) => [
        id,
        { reads, values: settingsRead(reads, settings.forms) },
      ]),
    )
    // a buff trigger line has no hits of its own, and a Weakness Break is one hit without rows
    const list =
      line.type === 'dot'
        ? dotRows(result.finalStats as StatsObject[], selected)
        : line.type || usedOn // used on an ally, Demiurge does not attack
          ? []
          : _.filter(abilityRows(result.finalStats[selected], line.group), isDamageRow)
    // a DoT belongs to no ability
    const group = line.type === 'dot' ? TalentType.NONE : line.group
    // teammates whose stats one of the hits is worked out from
    const read = _.compact(
      _.map(list, (row) => row.kind !== 'bonusSuperBreak' && input.team[row.scaling.overrideIndex]?.cId),
    )
    // a buff trigger line shows what the next to act holds
    const actor = cast
      ? _.find(_.drop(rotation.lines, at + 1), (item) => item.type !== 'cast' && slotOf(item.character) >= 0)?.character
      : line.character
    const snapshots: LineSnapshot[] = _.map(result.snapshots.on, (effect) => {
      const { values, matters, others, keys } = describe(effect, next, read, actor)
      const from = _.min(_.map(keys, (key) => since[key]))
      let reason: TriggerReason
      const castHere = from === at && _.includes(triggers, effect.id)
      // the line that casts it says why already, as a trigger line does
      if (from === at && !castHere && !(line.type === 'cast' && line.effect === effect.id)) {
        if (_.includes(changed, effect.id)) reason = 'setting'
        else if (_.some(_.keys(before), (key) => effectOfKey(key) === effect.id)) reason = 'target'
        else reason = triggered.has(effect.id) ? 'again' : 'first'
      }
      return { ...effect, since: from, reason, castHere, values, matters, others }
    })
    _.forEach(snapshots, ({ id }) => triggered.add(id))
    if (line.type === 'cast') return { ...empty, snapshots }

    const context = {
      enemy: input.enemy,
      globalMod: settings.globalMod,
      team: result.finalStats as StatsObject[],
      levels: _.map(input.team, (member) => member?.level),
      selected,
      debuffs: result.debuffs,
    }
    // a hit taken from a tally is worked out from the running figure instead of the engine's
    const spent = line.type ? null : _.find(mine, { spends: line.group })
    const icaHit = hers && line.group === TalentType.SERVANT
    /** One use's rows, as Base, CRIT or Average has the tally they are taken from. */
    const rowsFor = (column: number) =>
      spent
        ? withFigure(list, spent.hits, figures[spent.cId][column])
        : icaHit
          ? withFigure(list, ICA_HITS, tally)
          : list
    // by the slot that deals it: an extra hit on this line can be a teammate's
    const splitUse = (keep: (row: AbilityRow) => boolean = () => true): Record<number, Totals> => {
      if (line.type === 'break') return { [selected]: breakTotals(context) }
      if (!spent) return splitRows(_.filter(rowsFor(0), keep), context, group, line.rows)
      const columns = _.map([0, 1, 2], (i) => splitRows(_.filter(rowsFor(i), keep), context, group, line.rows))
      const slots = _.uniq(_.flatMap(columns, _.keys))
      return _.fromPairs(_.map(slots, (slot) => [slot, _.map([0, 1, 2], (i) => columns[i][slot]?.[i] || 0)])) as any
    }
    const split = splitUse()
    const once = sum(_.values(split))
    // each row from itself: two can share a name
    const rows = _.map(list, (row) => ({
      row,
      ticked: line.rows[row.key] ?? row.sum,
      totals: _.map([0, 1, 2], (i) => {
        const [used] = spent
          ? withFigure([row], spent.hits, figures[spent.cId][i])
          : icaHit
            ? withFigure([row], ICA_HITS, tally)
            : [row]
        return used ? rowTotals(used, context, group)[i] : 0
      }) as Totals,
    }))

    let total = _.map(once, (value) => value * line.count) as Totals
    let dealt = _.mapValues(split, (totals) => _.map(totals, (value) => value * line.count) as Totals)
    let tallied: LineTally
    const afterRain = !!ica && !!settings.forms[ica.slot].clear_skies
    // Eidolon 1 heals an ally who attacks in After Rain
    const e1 = !!ica?.e1 && afterRain && !line.type && !!list.length
    const healing = !!ica && !line.type && line.count > 0 && (hers || e1)
    const tallyBefore = tally
    // everyone healed by a heal on all allies, Little Ica apart
    const sprites = field.present()
    let healed = 0
    let boosted = false
    const parts: { slot: string; totals: Totals }[] = []
    const spentBefore = spent && ([...figures[spent.cId]] as Totals)
    const rates = _.map(records, (record) => record.rate(line, result.finalStats as StatsObject[]))
    let each = split
    // one use at a time: a tally that is spent leaves less behind, and Ode to Sky's stacks run out
    for (let left = line.count; left > 0; left--) {
      const share = Math.min(left, 1)
      // later uses differ only in the figure taken from a tally, so the engine is not run again
      if (left < line.count && (spent || icaHit)) each = splitUse()
      _.forEach(each, (totals, slot) => parts.push({ slot, totals: _.map(totals, (value) => value * share) as Totals }))

      // True DMG is never tallied
      if (records.length) {
        const dealtNow = sum(_.values(splitUse((row) => !isTrueRow(row))))
        _.forEach(records, (record, r) => {
          const gain = _.map(dealtNow, (value) => value * rates[r])
          figures[record.cId] = _.map(figures[record.cId], (value, i) => {
            const next = record === spent ? record.left(value, gain[i]) : value + gain[i]
            return value + (next - value) * share
          }) as Totals
        })
      }
      if (icaHit) tally *= 1 - (1 - ica.keep) * share

      if (healing) {
        const hyacine = { ...context, selected: ica.slot }
        // Ode to Sky adds to what Hyacine heals, not Little Ica
        const boost = (amount: number) => {
          if (!sky || !amount) return amount
          boosted = true
          return amount * (1 + ica.boost)
        }
        let heal = e1 ? boost(healedBy(hyacine, TalentType.TALENT, 1, afterRain)) : 0
        if (hers && !icaHit && line.group !== TalentType.TALENT) {
          const amount = healedBy(hyacine, line.group, ica.members + sprites.length, afterRain)
          heal += line.group === TalentType.SERVANT_T ? amount : boost(amount)
          if (sky && (line.group === TalentType.SKILL || line.group === TalentType.ULT)) sky--
        }
        tally += heal * share
        healed += heal * share
      }
    }
    if (spent || icaHit) {
      dealt = _.mapValues(_.groupBy(parts, 'slot'), (items) => sum(_.map(items, 'totals')))
      total = sum(_.values(dealt))
    }
    if (healing && (hers || healed))
      tallied = { before: tallyBefore, healed, boosted, after: tally, own: hers, sprites }

    field.leave(line, settings.forms[selected])

    return {
      casts: empty.casts,
      normal,
      punchline: empty.punchline,
      counters: countersOf(selected, settings.forms),
      rows,
      once,
      total,
      dealt,
      snapshots,
      tally: tallied,
      records: spent && [{ cId: spent.cId, key: spent.key, before: spentBefore, after: figures[spent.cId] }],
      sky: given || undefined,
    }
  })

  return lines
}

export const calculateRotation = (input: RotationInput, rotation: Rotation) => {
  const participants = participantsOf(input.team, input.buildConditionals())
  const expanded = expandInstants(rotation.lines, participants)
  const results = calculateLines(input, { ...rotation, lines: expanded.lines })
  const lines = foldInstants(results, expanded, rotation.lines, input.team)

  const dealt = _.flatMap(lines, (line) => _.toPairs(line.dealt))
  // what each character deals, whoever's line it lands on
  const byCharacter = _.fromPairs(
    _.map(_.groupBy(dealt, '0'), (items, slot) => [input.team[+slot].cId, sum(_.map(items, '1'))]),
  )

  return { lines, byCharacter, total: sum(_.map(lines, 'total')), participants }
}
