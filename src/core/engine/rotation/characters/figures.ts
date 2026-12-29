/* Rows worked out from a running figure instead of the engine's: what every tally is spent through. */
import { TalentProperty } from '@src/domain/constant'
import _ from 'lodash'
import { AbilityRow } from '../../rowDamage'

/**
 * What stands for a tally in the engine: the hits taken from it are worked out again from the running figure, and at
 * nothing the kit would drop them, and Cipher's Eidolon 4 with them.
 */
export const PLACEHOLDER = 1e6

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
