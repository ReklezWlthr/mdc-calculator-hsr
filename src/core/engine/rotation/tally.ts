/*
 * Little Ica's healing tally: what Hyacine and Little Ica heal on a rotation's lines, which Little Ica's Memosprite
 * Skill deals damage from. See section 12 of docs/specs/2026-12-27-rotation-design.md.
 */
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { ITeamChar, TalentProperty, TalentType } from '@src/domain/constant'
import _ from 'lodash'
import { calcScaling } from '../../utils/calculator'
import { AbilityRow, abilityRows, RowContext, rowTotals } from '../rowDamage'
import { formKey, hasMemosprite } from './settings'

export const HYACINE = '1409'
export const TALLY_KEY = 'ica_tally'
export const TALLY_KEYS = [formKey(HYACINE, false, TALLY_KEY), formKey(HYACINE, true, TALLY_KEY)]
/** Stacks of Ode to Sky from one use of Demiurge's Memosprite Skill, on anyone. */
export const SKY_STACKS = 2

/** What a line does to the tally. */
export interface LineTally {
  before: number
  healed: number
  boosted: boolean // Ode to Sky added to it
  after: number
  own: boolean // Hyacine's or Little Ica's line, where the tally can be typed
}

/** What the team makes of the tally, or nothing without Hyacine. `kits` are the team's conditionals, by slot. */
export const tallyRules = (team: ITeamChar[], kits: any[]) => {
  const slot = _.findIndex(team, (member) => member?.cId === HYACINE)
  if (slot < 0) return null
  const cyrene = _.findIndex(team, (member) => member?.cId === '1415')
  const ode = _.find<any>(_.compact(kits[cyrene]?.content), { id: 'cyrene_hyacine' })
  const [value] = ode?.value || []
  return {
    slot,
    cyrene: !!ode,
    boost: value ? calcScaling(value.base / 100, value.growth / 100, ode.level, value.style) : 0,
    keep: team[slot].cons >= 6 ? 0.88 : 0.5,
    e1: team[slot].cons >= 1,
    // everyone healed by a heal on all allies, Little Ica apart
    allies:
      _.compact(_.map(team, 'cId')).length +
      _.filter(team, (member) => !!member?.cId && member.cId !== HYACINE && hasMemosprite(member)).length,
  }
}

/** Little Ica's hit and its True DMG copies: what an empty tally deals nothing with. */
export const isTallyHit = (row: AbilityRow) =>
  row.kind === 'hit' && (row.scaling.trueOf?.hit || row.scaling).name === 'AoE'

/** A line's rows as another tally has them. */
export const withTally = (rows: AbilityRow[], tally: number): AbilityRow[] =>
  _.map(rows, (row) => {
    if (row.kind !== 'hit' || !isTallyHit(row)) return row
    const { trueOf } = row.scaling
    const copy = trueOf && { trueOf: { ...trueOf, hit: { ...trueOf.hit, flat: tally } } }
    return { ...row, scaling: { ...row.scaling, flat: tally, ...copy } }
  })

const isHeal = (row: AbilityRow) => row.kind === 'hit' && row.scaling.property === TalentProperty.HEAL

/** What one use of one of Hyacine's abilities heals in all. `context.selected` is her slot. */
export const healedBy = (context: RowContext, group: TalentType, allies: number, afterRain: boolean): number =>
  _.sumBy(_.filter(abilityRows(context.team[context.selected] as StatsObject, group), isHeal), (row) => {
    const value = rowTotals(row, context, group)[0]
    // Little Ica's Talent heals the one hurt, and in After Rain every ally and itself too: the row is those two heals
    if (group === TalentType.SERVANT_T) return afterRain ? (value / 2) * (allies + 2) : value
    return row.key === 'Little Ica Healing' ? value : value * allies
  })
