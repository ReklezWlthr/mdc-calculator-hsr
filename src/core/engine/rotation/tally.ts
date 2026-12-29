/*
 * Little Ica's healing tally: what Hyacine and Little Ica heal on a rotation's lines, which Little Ica's Memosprite
 * Skill deals damage from. See section 12 of docs/specs/2026-12-27-rotation-design.md.
 */
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { ITeamChar, TalentProperty, TalentType } from '@src/domain/constant'
import { Rotation, RotationLine } from '@src/domain/rotation'
import _ from 'lodash'
import { calcScaling } from '../../utils/calculator'
import { AbilityRow, abilityRows, RowContext, rowTotals } from '../rowDamage'
import { techniqueKey } from './casts'
import { formKey } from './settings'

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
  sprites: string[] // whose memosprites were on the field to be healed
}

const { SKILL, ULT, SERVANT, SERVANT_T } = TalentType

interface Sprite {
  summons: TalentType[]
  start?: boolean // on the field as the battle starts
  technique?: boolean // so is this one, if the Technique is used
  away?: boolean // counted only once summoned, even in a rotation that never summons it
  leaves?: (line: RotationLine, form: Record<string, any>) => boolean
  ended?: string // the buff whose running out takes it along
}

/** The memosprites Hyacine can heal, Little Ica apart, by who summons them. */
const SPRITES: Record<string, Sprite> = {
  '1402': { summons: [SKILL, ULT], technique: true, ended: '1402:supreme_stance' },
  // most players detonate Netherwing at once, which its Talent's line stands for
  '1407': {
    summons: [ULT],
    technique: true,
    away: true,
    leaves: (line) => line.group === SERVANT_T,
    ended: '1407:dead_dragon',
  },
  // Evey's Memosprite Skill spends her once it is enhanced
  '1413': {
    summons: [SKILL, ULT],
    start: true,
    leaves: (line, form) => line.group === SERVANT && form?.memoria >= 16,
  },
  '1415': { summons: [ULT] },
  '1512': { summons: [SKILL] },
  '8007': { summons: [SKILL, ULT] },
}

const uses = (line: RotationLine, cId: string) => !line.type && line.count > 0 && line.character === cId

/** Who has a memosprite on the field, line by line. */
export const spriteField = (team: ITeamChar[], rotation: Rotation) => {
  const members = _.filter(_.compact(_.map(team, 'cId')), (cId) => !!SPRITES[cId])
  const field = new Set(
    _.filter(members, (cId) => {
      const { start, technique, away, summons } = SPRITES[cId]
      if (start || (technique && rotation.normal[techniqueKey(cId)] !== false)) return true
      // one the rotation never summons is taken to be there all along
      return !away && !_.some(rotation.lines, (line) => uses(line, cId) && _.includes(summons, line.group))
    }),
  )
  return {
    /** As a line begins: what it ends is gone, and a memosprite acting on it is there. */
    enter: (line: RotationLine) => {
      _.forEach(members, (cId) => {
        if (_.includes(line.ended, SPRITES[cId].ended)) field.delete(cId)
        if (uses(line, cId) && _.includes([SERVANT, SERVANT_T], line.group)) field.add(cId)
      })
    },
    /** Once the line is done: what it summons arrives, and what it spends leaves. */
    leave: (line: RotationLine, form: Record<string, any>) => {
      const cId = line.character
      if (!_.includes(members, cId) || !uses(line, cId)) return
      if (_.includes(SPRITES[cId].summons, line.group)) field.add(cId)
      if (SPRITES[cId].leaves?.(line, form)) field.delete(cId)
    },
    present: () => _.filter(members, (cId) => field.has(cId)),
  }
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
    members: _.compact(_.map(team, 'cId')).length,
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
