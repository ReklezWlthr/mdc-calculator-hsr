/*
 * What a damage row is worth and what an ability adds up to, without React.
 * The calculator takes its row list and CRIT rules from here but still adds its totals up in the store, row by row.
 * `totalRows` follows the same rule; `scripts/kit-compare/compare.js --rows` checks that the two agree.
 * See docs/specs/2026-12-27-rotation-design.md.
 */
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { IScaling, ISuperBreakScaling } from '@src/domain/conditional'
import { DebuffTypes, GlobalModifiers, TalentProperty, TalentType } from '@src/domain/constant'
import _ from 'lodash'
import { atBattleStart } from './battleStart'
import {
  computeBonusSuperBreakDamage,
  computeBreakDamage,
  computeStandardDamage,
  computeSuperBreakDamage,
  EnemyFormulaInput,
} from './damageFormula'

export interface DamageFigures {
  dmg: number
  totalCrit: number
  totalAvg: number
}

/** Non-CRIT, CRIT and average, in the order the totals are kept. */
export type Totals = [number, number, number]

export type AbilityRow = { key: string; sum: boolean } & (
  { kind: 'hit' | 'superBreak'; scaling: IScaling } | { kind: 'bonusSuperBreak'; scaling: ISuperBreakScaling }
)

export interface RowContext {
  enemy: EnemyFormulaInput
  globalMod: GlobalModifiers
  team: StatsObject[]
  levels: number[] // by team slot
  selected: number // the slot whose abilities these are
  debuffs?: { type: DebuffTypes; count: number }[]
}

const ABILITY_LISTS: Partial<Record<TalentType, string>> = {
  [TalentType.BA]: 'BASIC_SCALING',
  [TalentType.SKILL]: 'SKILL_SCALING',
  [TalentType.ULT]: 'ULT_SCALING',
  [TalentType.TALENT]: 'TALENT_SCALING',
  [TalentType.ASSIST]: 'ASSIST_SCALING',
  [TalentType.TECH]: 'TECHNIQUE_SCALING',
  [TalentType.SERVANT]: 'MEMO_SKILL_SCALING',
  [TalentType.SERVANT_T]: 'MEMO_TALENT_SCALING',
}

const NO_CRIT = [
  TalentProperty.HEAL,
  TalentProperty.SHIELD,
  TalentProperty.DOT,
  TalentProperty.BREAK,
  TalentProperty.BREAK_DOT,
  TalentProperty.SUPER_BREAK,
]

/** The figures of a computed row. Break DoT shows the debuff's damage in place of the hit. */
export const standardFigures = (d: ReturnType<typeof computeStandardDamage>, breakDebuff: number): DamageFigures => ({
  dmg: d.breakDoT ? breakDebuff : d.dmg,
  totalCrit: d.totalCrit,
  totalAvg: d.totalAvg,
})

/** Whether the stats turn a hit of this property into a Contra one. */
export const contraOverride = (stats: StatsObject, property: string) =>
  !!(
    (stats?.CONTRA_TIME_OVERRIDE && _.includes([TalentProperty.NORMAL, TalentProperty.FUA], property)) ||
    (stats?.CONTRA_BREAK_OVERRIDE && property === TalentProperty.BREAK)
  )

export const hasNoCrit = (row: IScaling, stats: StatsObject) => {
  // a True DMG copy CRITs when the hit it copies does
  const scaling = row.trueOf?.hit || row
  const isContra = scaling.contra || contraOverride(stats, scaling.property)
  return (_.includes(NO_CRIT, scaling.property) && !isContra) || !!scaling.trueRaw
}

/** A row without CRIT counts its damage in all three totals. */
export const toTotals = ({ dmg, totalCrit, totalAvg }: DamageFigures, noCrit: boolean): Totals =>
  noCrit ? [dmg, dmg, dmg] : [dmg, totalCrit, totalAvg]

/** Each name's key, numbering the ones that repeat: two wearers of a Light Cone add rows of the same name. */
export const numberRepeats = (names: string[]) => {
  const seen: Record<string, number> = {}
  return _.map(names, (name) => {
    const nth = (seen[name] = (seen[name] || 0) + 1)
    return nth > 1 ? `${name} ${nth}` : name
  })
}

const keyRepeats = (rows: AbilityRow[]) => {
  const keys = numberRepeats(_.map(rows, 'key'))
  return _.map(rows, (row, i): AbilityRow => ({ ...row, key: keys[i] }))
}

/** The rows an ability lists, its Super Break rows after its hits. */
export const abilityRows = (stats: StatsObject, type: TalentType): AbilityRow[] => {
  const list: IScaling[] = stats?.[ABILITY_LISTS[type]] || []
  const hits: AbilityRow[] = _.map(list, (scaling) => ({
    kind: 'hit',
    key: scaling.name,
    sum: !!scaling.sum,
    scaling,
  }))
  // a Technique takes Super Break from the stats each of its rows is worked out with
  const breaking = _.filter(
    list,
    (scaling) => !!scaling.break && !!atBattleStart(type, stats, scaling).stats?.SUPER_BREAK,
  )
  if (!breaking.length) return keyRepeats(hits)
  const own: StatsObject = atBattleStart(type, stats).stats
  const bonus = own?.SUPER_BREAK
    ? [...(own.SUPER_BREAK_SCALING || []), ...((type === TalentType.ULT && own.ULT_SUPER_BREAK_SCALING) || [])]
    : []
  return keyRepeats([
    ...hits,
    ..._.map(breaking, (scaling): AbilityRow => ({
      kind: 'superBreak',
      key: `${scaling.name}_SB`,
      sum: !!scaling.sum,
      scaling,
    })),
    ..._.map(bonus, (scaling): AbilityRow => ({
      kind: 'bonusSuperBreak',
      key: `${scaling.name}_SB`,
      sum: true,
      scaling,
    })),
  ])
}

const NOTHING: Totals = [0, 0, 0]

/** Whose stats a row is worked out from. A bonus Super Break row belongs to the unit whose abilities are listed. */
const ownerOf = (row: AbilityRow, selected: number): number =>
  row.kind === 'bonusSuperBreak' ? selected : (row.scaling.overrideIndex ?? selected)

/** One tick of all the selected character has on the enemy that deals DMG on its turn: DoTs and Break debuffs. */
export const dotRows = (team: StatsObject[], selected: number): AbilityRow[] => {
  // their own list only: a Light Cone tells its wearer by name, which two Trailblazers would share
  const unit = team[selected]
  const own: IScaling[] = _.filter([...(unit?.DOT_SCALING || []), ...(unit?.BREAK_TICKS || [])], {
    overrideIndex: selected,
  })
  // two sources can give a DoT the same name, and both tick
  return keyRepeats(_.map(own, (scaling): AbilityRow => ({ kind: 'hit', key: scaling.name, sum: true, scaling })))
}

/** The Weakness Break hit of the selected character. Only Contra-Break CRITs. */
export const breakTotals = ({ enemy, globalMod, team, levels, selected, debuffs }: RowContext): Totals => {
  if (!team[selected] || !levels[selected]) return NOTHING
  const d = computeBreakDamage(enemy, globalMod, team[selected], levels[selected], undefined, debuffs)
  return toTotals({ dmg: d.final, totalCrit: d.totalCrit, totalAvg: d.totalAvg }, !d.isContra)
}

/** What one row is worth to each total. */
export const rowTotals = (row: AbilityRow, context: RowContext, type: TalentType): Totals => {
  const { enemy, globalMod, team, levels, selected, debuffs } = context
  const index = ownerOf(row, selected)
  const level = levels[index]
  if (!team[index] || !level) return NOTHING
  const at = atBattleStart(type, team[index], row.scaling, debuffs)
  const stats: StatsObject = at.stats

  if (row.kind === 'hit') {
    const d = computeStandardDamage(enemy, globalMod, row.scaling, stats, level, at.debuffs)
    const breakDebuff = d.breakDoT
      ? computeBreakDamage(enemy, globalMod, d.stats, level, d.globalMultiplier * (d.trueShare ?? 1), at.debuffs)
          .finalDebuff
      : 0
    return toTotals(standardFigures(d, breakDebuff), hasNoCrit(row.scaling, stats))
  }
  const figures =
    row.kind === 'bonusSuperBreak'
      ? computeBonusSuperBreakDamage(enemy, row.scaling, stats, level, type, at.debuffs)
      : computeSuperBreakDamage(enemy, globalMod, row.scaling, stats, level, at.debuffs)
  // Super Break only CRITs once converted to Contra-Break
  return toTotals(figures, !stats.CONTRA_BREAK_STATE)
}

/**
 * An ability's totals, split by the slot that deals the damage. Rows sharing a key count once, the later one, and a
 * row worth nothing leaves an earlier one with its key standing. `ticked` overrides which rows are counted, by key.
 */
export const splitRows = (
  rows: AbilityRow[],
  context: RowContext,
  type: TalentType,
  ticked: Record<string, boolean> = {},
): Record<number, Totals> => {
  const byKey: Record<string, { value: number; owner: number }>[] = [{}, {}, {}]
  _.forEach(rows, (row) =>
    _.forEach(rowTotals(row, context, type), (value, i) => {
      if (value)
        byKey[i][row.key] = {
          value: (ticked[row.key] ?? row.sum) ? value : 0,
          owner: ownerOf(row, context.selected),
        }
    }),
  )
  const split: Record<number, Totals> = {}
  _.forEach(byKey, (values, i) =>
    _.forEach(values, ({ value, owner }) => {
      split[owner] ||= [0, 0, 0]
      split[owner][i] += value
    }),
  )
  return split
}

export const totalRows = (
  rows: AbilityRow[],
  context: RowContext,
  type: TalentType,
  ticked: Record<string, boolean> = {},
): Totals => {
  const split = _.values(splitRows(rows, context, type, ticked))
  return _.map([0, 1, 2], (i) => _.sumBy(split, (totals) => totals[i])) as Totals
}
