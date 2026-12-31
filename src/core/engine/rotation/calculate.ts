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
import { EnemyFormulaInput, memoStats } from '../damageFormula'
import { AbilityRow, abilityRows, breakTotals, dotRows, rowTotals, Totals, splitRows } from '../rowDamage'
import { expandInstants, foldInstants, participantsOf } from './aha'
import { castBy } from './castBy'
import { Cast, castLayers, LineCasts } from './casts'
import { formKey, layers, ResolvedSettings, resolveSettings, SettingSchema } from './settings'
import { characterRules, LineRecord, LineTally } from './characters'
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
  TalentType.ASSIST,
  TalentType.TECH,
  TalentType.SERVANT,
  TalentType.SERVANT_T,
]

/** DMG from an ability freezing the enemy, or a True DMG copy of it. It lands on the enemy's turn. */
export const isFrozenRow = (row: AbilityRow) =>
  row.kind === 'hit' && (row.scaling.trueOf?.hit || row.scaling).property === TalentProperty.FROZEN

/**
 * A character's Frozen DMG rows from all their abilities, for an enemy turn: worked out with the stats they have then.
 * Unticked, as the app does not know which cast froze the enemy, if any did.
 */
const frozenRows = (stats: StatsObject): AbilityRow[] => {
  const seen: Record<string, number> = {}
  return _.flatMap(ABILITY_GROUPS, (group) =>
    _.map(_.filter(abilityRows(stats, group), isFrozenRow), (row): AbilityRow => {
      if (row.kind !== 'hit') return row
      const name = `${row.scaling.name} (${group})`
      const nth = (seen[name] = (seen[name] || 0) + 1)
      return { ...row, key: nth > 1 ? `${name} ${nth}` : name, sum: false, scaling: { ...row.scaling, name } }
    }),
  )
}

/** Heals, shields and ticks are no part of an action's damage. A detonation is. */
export const isDamageRow = (row: AbilityRow) => {
  if (row.kind !== 'hit') return true
  const { property, detonate, trueOf } = row.scaling
  const hit = trueOf?.hit || row.scaling
  if (property === TalentProperty.HEAL || property === TalentProperty.SHIELD) return false
  if (isFrozenRow(row)) return false
  const tick = hit.property === TalentProperty.DOT || hit.property === TalentProperty.BREAK_DOT
  return !tick || !!(detonate || hit.detonate)
}

export interface LineResult {
  rows: { row: AbilityRow; ticked: boolean; totals: Totals; cId?: string }[] // `cId`: whose, on a team line
  once: Totals
  total: Totals // times the line's count
  dealt: Record<string, Totals> // `total` by the team slot that deals it
  casts: Pick<LineCasts, 'cast' | 'on'>
  normal: SettingChanges // Normal as this line has it, with what has been cast
  punchline?: number // as this line has it
  snapshots: LineSnapshot[] // the ones on for this line
  tally?: LineTally // Little Ica's healing tally, on a line that reads or adds to it
  sky?: number // stacks of Ode to Sky this line gives Hyacine
  records?: LineRecord[] // the damage tallies this line spends
  // an Aha Instant: everyone in it, in the order they act. An enemy turn: everyone with something ticking
  members?: { cId: string; total: Totals }[]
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

const PEARL = '1503'
const PEARL_ADD = 'pearl_elation_add'
const ELATION_TB = '8009'

const sum = (list: Totals[]) => _.map([0, 1, 2], (i) => _.sumBy(list, (totals) => totals[i])) as Totals

/**
 * Who has an extra hit waiting on their next attack. Pearl's Elation Skill sets one up on everyone, in an Aha Instant
 * or through the Elation Trailblazer's Ultimate on her. It does not stack.
 */
const armedHits = (team: ITeamChar[]) => {
  const waiting = new Map<number, string>() // by slot, to the line that set it up
  const origin = (line: RotationLine) => line.id.split('~')[0]
  return {
    /** How many times the line's attack takes the hit, which it spends. */
    take: (line: RotationLine, slot: number, attacks: boolean): number => {
      const from = waiting.get(slot)
      if (!from || !attacks || !(line.count > 0)) return 0
      waiting.delete(slot)
      return from === origin(line) ? line.count : 1
    },
    set: (line: RotationLine, casts: Cast[]) => {
      if (line.type || !(line.count > 0)) return
      const bySkill = line.character === PEARL && line.group === TalentType.SERVANT
      const byUlt =
        line.character === ELATION_TB &&
        line.group === TalentType.ULT &&
        _.find(casts, { id: `${ELATION_TB}:emc_ult` })?.target === PEARL
      if (!bySkill && !byUlt) return
      _.forEach(team, (member, slot) => member?.cId && waiting.set(slot, origin(line)))
    },
  }
}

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
  const armed = armedHits(input.team)
  // whether the hit counts is the rule's to say, so the buff that adds it is on whatever Baseline holds
  const pearlHit: SettingChanges = {}
  _.forEach(input.schema.forms, (form, slot) => {
    const cId = input.team[slot]?.cId
    if (!cId) return
    if (PEARL_ADD in (form || {})) pearlHit[formKey(cId, false, PEARL_ADD)] = true
    if (PEARL_ADD in (form?.memo || {})) pearlHit[formKey(cId, true, PEARL_ADD)] = true
  })

  /** One effect as a line has it: the values held, who holds them, and since which line. */
  const describe = (effect: ActiveSnapshot, next: HeldSnapshots, read: string[], actor: string, byMemo?: boolean) => {
    const groups = _.filter(_.keys(next), (key) => effectOfKey(key) === effect.id)
    const all: (HeldValue & { key: string })[] = _.flatMap(groups, (key) => {
      const [, cId, memo] = key.split('|')
      return _.map(next[key], ({ stat, item }) => ({ key, cId, memo: !!+memo, stat, value: item.value, max: item.max }))
    })
    const own = _.filter(all, { cId: actor, memo: false })
    const summon = _.filter(all, { cId: actor, memo: true })
    // a teammate whose stats a hit uses, or anyone if there is none
    const first = _.find(all, (item) => _.includes(read, item.cId)) || _.first(all)
    const mine = byMemo && summon.length ? summon : own.length ? own : summon
    const values = mine.length ? mine : _.filter(all, { cId: first?.cId, memo: first?.memo })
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
  const rules = characterRules(input.team, kits, rotation)

  const lines: LineResult[] = _.map(rotation.lines, (line: RotationLine, at: number) => {
    const { cast: casts, on, layer } = casting[at]
    const cast = line.type === 'cast'
    const selected = cast ? -1 : slotOf(line.character)
    const own = rules(line, selected)
    // casts sit above Normal, so a state or the line itself still has the last word
    const normal = { ...rotation.normal, ...pearlHit, ...layer, ...own.normal }
    const empty: LineResult = {
      rows: [],
      once: [0, 0, 0],
      total: [0, 0, 0],
      dealt: {},
      snapshots: [],
      casts: { cast: casts, on },
      normal,
      punchline: line.changes['g|punchline'],
      sky: own.sky,
    }
    // a line whose character has left does nothing, not even to held buffs
    if (!cast && selected < 0) return empty
    const above = layers(rotation, line.state, line).slice(1)
    const settings = resolveSettings(input.schema, rotation.base, [normal, ...above])
    empty.punchline = settings.globalMod.punchline
    own.settle(settings)
    const changed = _.keys(_.pickBy(used, ({ reads, values }) => settingsRead(reads, settings.forms) !== values))
    // a support using the ability that casts a buff triggers it again, without a trigger line
    const triggers = !line.type && line.count > 0 ? _.filter(castBy(line.character, line.group), own.triggers) : []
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
    let list =
      line.type === 'dot'
        ? [
            ...dotRows(result.finalStats as StatsObject[], selected),
            ...frozenRows(result.finalStats[selected] as StatsObject),
          ]
        : line.type || own.silent
          ? []
          : _.filter(abilityRows(result.finalStats[selected], line.group), isDamageRow)
    // an extra hit on the next attack is left out of each use, and put in once below if one is waiting
    const next1 = _.filter(list, (row) => row.kind !== 'bonusSuperBreak' && !!row.scaling.nextAttack)
    const waiting = armed.take(line, selected, !!next1.length)
    list = _.map(list, (row) => (_.includes(next1, row) ? { ...row, sum: false } : row))
    armed.set(line, casts)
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
      const { values, matters, others, keys } = describe(effect, next, read, actor, line.type === 'break' && line.memo)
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
    // by the slot that deals it: an extra hit on this line can be a teammate's
    const splitUse = (keep: (row: AbilityRow) => boolean = () => true): Record<number, Totals> => {
      if (line.type === 'break') {
        const owner = context.team[selected]
        const byMemo = line.memo && owner?.SUMMON_STATS
        const team = byMemo ? _.assign([...context.team], { [selected]: memoStats(owner) }) : context.team
        return { [selected]: breakTotals({ ...context, team }) }
      }
      const columns = _.times(own.columns, (i) =>
        splitRows(_.filter(own.rows(list, i), keep), context, group, line.rows),
      )
      if (columns.length === 1) return columns[0]
      const slots = _.uniq(_.flatMap(columns, _.keys))
      return _.fromPairs(_.map(slots, (slot) => [slot, _.map([0, 1, 2], (i) => columns[i][slot]?.[i] || 0)])) as any
    }
    const split = splitUse()
    let once = sum(_.values(split))
    // each row from itself: two can share a name
    const rows = _.map(list, (row) => ({
      row,
      ticked: line.rows[row.key] ?? row.sum,
      totals: _.map([0, 1, 2], (i) => {
        const [used] = own.rows([row], i)
        return used ? rowTotals(used, context, group)[i] : 0
      }) as Totals,
    }))

    let total = _.map(once, (value) => value * line.count) as Totals
    let dealt = _.mapValues(split, (totals) => _.map(totals, (value) => value * line.count) as Totals)
    const uses = own.uses(list, context, result.finalStats as StatsObject[], settings.forms)
    const parts: { slot: string; totals: Totals }[] = []
    let each = split
    // one use at a time: a tally that is spent leaves less behind, and Ode to Sky's stacks run out
    for (let left = line.count; left > 0; left--) {
      const share = Math.min(left, 1)
      // later uses differ only in the figure taken from a tally, so the engine is not run again
      if (left < line.count && own.varies) each = splitUse()
      _.forEach(each, (totals, slot) => parts.push({ slot, totals: _.map(totals, (value) => value * share) as Totals }))
      uses.after(share, (keep) => sum(_.values(splitUse(keep))))
    }
    if (own.varies) {
      dealt = _.mapValues(_.groupBy(parts, 'slot'), (items) => sum(_.map(items, 'totals')))
      total = sum(_.values(dealt))
    }
    const { tally, records } = uses.end(settings.forms[selected])
    if (waiting)
      _.forEach(rows, (item) => {
        const { row } = item
        if (row.kind === 'bonusSuperBreak' || !row.scaling.nextAttack || line.rows[row.key] !== undefined) return
        // one set up and spent within a repeated Aha Instant does so every time
        const extra = _.map(item.totals, (value) => value * waiting) as Totals
        item.ticked = true
        total = sum([total, extra])
        dealt = { ...dealt, [selected]: sum(_.compact([dealt[selected], extra])) }
        once = _.map(total, (value) => value / line.count) as Totals
      })

    return {
      casts: empty.casts,
      normal,
      punchline: empty.punchline,
      rows,
      once,
      total,
      dealt,
      snapshots,
      tally,
      records,
      sky: own.sky,
    }
  })

  return lines
}

export const calculateRotation = (input: RotationInput, rotation: Rotation) => {
  const participants = participantsOf(input.team, input.buildConditionals())
  const members = _.compact(_.map(input.team, (member) => member?.cId))
  const expanded = expandInstants(rotation.lines, participants, members)
  const results = calculateLines(input, { ...rotation, lines: expanded.lines })
  const lines = foldInstants(results, expanded, rotation.lines, input.team)

  const dealt = _.flatMap(lines, (line) => _.toPairs(line.dealt))
  // what each character deals, whoever's line it lands on
  const byCharacter = _.fromPairs(
    _.map(_.groupBy(dealt, '0'), (items, slot) => [input.team[+slot].cId, sum(_.map(items, '1'))]),
  )

  return { lines, byCharacter, total: sum(_.map(lines, 'total')), participants }
}
