/*
 * A tally of the damage dealt on a rotation's lines, which its owner deals True DMG from. See section 12.2 of
 * docs/specs/2026-12-27-rotation-design.md.
 */
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { TalentType } from '@src/domain/constant'
import { RotationLine } from '@src/domain/rotation'
import { Totals } from '../../rowDamage'

/** What a line spends of a tally, in Base, CRIT and Average. */
export interface LineRecord {
  cId: string
  key: string // its form key
  before: Totals
  after: Totals
}

export interface DamageRecord {
  cId: string
  key: string
  slot: number
  hits: string[] // the rows worked out from it
  spends: TalentType // the owner's ability that deals them
  /** The share of a line's damage it takes. */
  rate: (line: RotationLine, team: StatsObject[], forms: Record<string, any>[]) => number
  /** What one use of that ability leaves, having dealt `gain` to it itself. */
  left: (tally: number, gain: number) => number
}
