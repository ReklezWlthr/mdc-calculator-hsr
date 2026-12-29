/* Cipher's Patron tally. */
import { ITeamChar, TalentType } from '@src/domain/constant'
import { DamageRecord } from './damageTally'

export const CIPHER = '1406'

export const cipherTally = (team: ITeamChar[], slot: number): DamageRecord => {
  const { cons, major_traces } = team[slot]
  return {
    cId: CIPHER,
    key: 'recorded_dmg',
    slot,
    hits: ['Main Target - True DMG', 'Adjacent - True DMG'],
    spends: TalentType.ULT,
    rate: (line, stats) => {
      const spd = stats[slot].getSpd()
      const fast = !major_traces?.a2 || spd < 140 ? 1 : spd < 170 ? 1.5 : 2
      // Eidolon 6 tallies more of her follow-up attack
      const extra = cons >= 6 && line.character === CIPHER && line.group === TalentType.TALENT ? 0.16 : 0
      // what raises the tally she gains is taken to raise that too
      return (0.12 + extra) * fast * (cons >= 1 ? 1.5 : 1)
    },
    left: (tally, gain) => (cons >= 6 ? (tally + gain) * 0.2 : 0),
  }
}
