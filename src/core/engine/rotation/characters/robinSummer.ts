/* Robin • Summeretto's Eidolon 1 tally. */
import { TalentType } from '@src/domain/constant'
import { DamageRecord } from './damageTally'

export const ROBIN_SUMMER = '1512'

export const robinSummerTally = (slot: number): DamageRecord => ({
  cId: ROBIN_SUMMER,
  key: 'robin_sp_c1',
  slot,
  hits: ['E1 True DMG'],
  spends: TalentType.SERVANT,
  rate: () => 1,
  left: (tally, gain) => (tally + gain) * 0.5,
})
