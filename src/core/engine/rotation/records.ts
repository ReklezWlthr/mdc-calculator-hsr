/*
 * Cipher's Patron tally and Robin • Summeretto's Eidolon 1 tally: the damage dealt on a rotation's lines, which one of
 * their abilities deals True DMG from. See section 12 of docs/specs/2026-12-27-rotation-design.md.
 */
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { ITeamChar, TalentProperty, TalentType } from '@src/domain/constant'
import { RotationLine } from '@src/domain/rotation'
import _ from 'lodash'
import { AbilityRow, Totals } from '../rowDamage'

/**
 * What stands for a tally in the engine: the hits taken from it are worked out again from the running figure, and at
 * nothing the kit would drop them, and Cipher's Eidolon 4 with them.
 */
export const PLACEHOLDER = 1e6

/** What a line spends of a tally, in Base, CRIT and Average. */
export interface LineRecord {
  cId: string
  key: string // its form key
  before: Totals
  after: Totals
}

export interface Record_ {
  cId: string
  key: string
  slot: number
  hits: string[] // the rows worked out from it
  spends: TalentType // the owner's ability that deals them
  /** The share of a line's damage it takes. */
  rate: (line: RotationLine, team: StatsObject[]) => number
  /** What one use of that ability leaves, having dealt `gain` to it itself. */
  left: (tally: number, gain: number) => number
}

export const damageRecords = (team: ITeamChar[]): Record_[] => {
  const slotOf = (cId: string) => _.findIndex(team, (member) => member?.cId === cId)
  const cipher = slotOf('1406')
  const robin = slotOf('1512')
  const records: Record_[] = []
  if (cipher >= 0) {
    const { cons, major_traces } = team[cipher]
    records.push({
      cId: '1406',
      key: 'recorded_dmg',
      slot: cipher,
      hits: ['Main Target - True DMG', 'Adjacent - True DMG'],
      spends: TalentType.ULT,
      rate: (line, stats) => {
        const spd = stats[cipher].getSpd()
        const fast = !major_traces?.a2 || spd < 140 ? 1 : spd < 170 ? 1.5 : 2
        // Eidolon 6 tallies more of her follow-up attack
        const extra = cons >= 6 && line.character === '1406' && line.group === TalentType.TALENT ? 0.16 : 0
        // what raises the tally she gains is taken to raise that too
        return (0.12 + extra) * fast * (cons >= 1 ? 1.5 : 1)
      },
      left: (tally, gain) => (cons >= 6 ? (tally + gain) * 0.2 : 0),
    })
  }
  if (robin >= 0 && team[robin].cons >= 1)
    records.push({
      cId: '1512',
      key: 'robin_sp_c1',
      slot: robin,
      hits: ['E1 True DMG'],
      spends: TalentType.SERVANT,
      rate: () => 1,
      left: (tally, gain) => (tally + gain) * 0.5,
    })
  return records
}

const scalingOf = (row: AbilityRow) => (row.kind === 'hit' ? row.scaling.trueOf?.hit || row.scaling : null)

export const isTrueRow = (row: AbilityRow) => row.kind === 'hit' && row.scaling.property === TalentProperty.TRUE

/** A line's rows with the named hits worked out from another figure. At nothing they are left out. */
export const withFigure = (rows: AbilityRow[], hits: string[], figure: number): AbilityRow[] =>
  _.compact(
    _.map(rows, (row) => {
      if (row.kind !== 'hit' || !_.includes(hits, scalingOf(row).name)) return row
      // the engine never works a hit out to less than 1
      if (figure <= 0) return null
      const { trueOf } = row.scaling
      const copy = trueOf && { trueOf: { ...trueOf, hit: { ...trueOf.hit, flat: figure } } }
      return { ...row, scaling: { ...row.scaling, flat: figure, ...copy } }
    }),
  )
