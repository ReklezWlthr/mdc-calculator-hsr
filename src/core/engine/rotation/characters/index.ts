/*
 * What one character's kit changes about how a rotation's lines are worked out. `calculate.ts` calls these at a line's
 * start, once its settings are known, for each use of it, and at its end; a new rule belongs behind one of them.
 */
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { ITeamChar, TalentType } from '@src/domain/constant'
import { Rotation, RotationLine, SettingChanges } from '@src/domain/rotation'
import _ from 'lodash'
import { AbilityRow, RowContext, Totals } from '../../rowDamage'
import { formKey, ResolvedSettings } from '../settings'
import { cipherTally, CIPHER } from './cipher'
import { isOdeLine, ODE_EFFECT, odeTarget } from './cyrene'
import { DamageRecord, LineRecord } from './damageTally'
import { isTrueRow, PLACEHOLDER, withFigure } from './figures'
import { healedBy, ICA_HITS, LineTally, SKY_STACKS, TALLY_KEY, tallyRules } from './hyacine'
import { spriteField } from './memosprites'
import { ROBIN_SUMMER, robinSummerTally } from './robinSummer'

export type { LineRecord, LineTally }

const damageRecords = (team: ITeamChar[]): DamageRecord[] => {
  const slotOf = (cId: string) => _.findIndex(team, (member) => member?.cId === cId)
  const cipher = slotOf(CIPHER)
  const robin = slotOf(ROBIN_SUMMER)
  return _.compact([
    cipher >= 0 && cipherTally(team, cipher),
    robin >= 0 && team[robin].cons >= 1 && robinSummerTally(robin),
  ]) as DamageRecord[]
}

export const characterRules = (team: ITeamChar[], kits: any[], rotation: Rotation) => {
  const members = _.compact(_.map(team, 'cId'))
  const ica = tallyRules(team, kits)
  // the tally starts from nothing: only the healing on these lines is in it
  let tally = 0
  let sky = 0
  const field = spriteField(team, rotation)
  const records = damageRecords(team)
  // damage tallies start from nothing too, one figure each for Base, CRIT and Average
  const figures: Record<string, Totals> = _.fromPairs(_.map(records, ({ cId }) => [cId, [0, 0, 0] as Totals]))

  /** A line as it begins. `selected` is the slot of who acts, -1 for a buff trigger line. */
  return (line: RotationLine, selected: number) => {
    const cast = line.type === 'cast'
    const given = ica?.cyrene && isOdeLine(line) && (cast || line.count > 0) ? SKY_STACKS * (line.count || 1) : 0
    sky += given
    field.enter(line)
    // Hyacine's own line, or Little Ica's
    const hers = !!ica && !line.type && selected === ica.slot
    // the damage tallies of whoever's line this is, which can be typed here
    const mine = _.filter(records, (record) => !cast && selected === record.slot)
    const usedOn = odeTarget(line, members)
    // a hit taken from a tally is worked out from the running figure instead of the engine's
    const spent = line.type ? null : _.find(mine, { spends: line.group })
    const icaHit = hers && line.group === TalentType.SERVANT

    return {
      sky: given || undefined,
      /** The running tallies, for Normal as this line has it. */
      normal: {
        ...(hers && { [formKey(line.character, false, TALLY_KEY)]: tally }),
        ...(hers && { [formKey(line.character, true, TALLY_KEY)]: tally }),
        ..._.fromPairs(
          _.flatMap(mine, ({ cId, key }) => _.map([false, true], (memo) => [formKey(cId, memo, key), figures[cId][2]])),
        ),
      } as SettingChanges,

      /** Takes up what was typed, then stands the placeholder in for the engine. */
      settle: (settings: ResolvedSettings) => {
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
      },

      // Demiurge's Minuet grants no Ode, so it leaves the values of those already given as they were
      triggers: (effect: string) => effect !== ODE_EFFECT || !!usedOn,
      silent: !!usedOn, // used on an ally, Demiurge does not attack

      varies: !!spent || icaHit, // later uses of the line can differ from the first
      columns: spent ? 3 : 1, // whether Base, CRIT and Average have to be worked out apart
      /** A line's rows, as one of Base, CRIT and Average has the tally they are taken from. */
      rows: (rows: AbilityRow[], column: number) =>
        spent
          ? withFigure(rows, spent.hits, figures[spent.cId][column])
          : icaHit
            ? withFigure(rows, ICA_HITS, tally)
            : rows,

      /** Once the line's run is in: what follows each use of it, and what the line leaves behind. */
      uses: (list: AbilityRow[], context: RowContext, stats: StatsObject[], forms: Record<string, any>[]) => {
        const afterRain = !!ica && !!forms[ica.slot].clear_skies
        // Eidolon 1 heals an ally who attacks in After Rain
        const e1 = !!ica?.e1 && afterRain && !line.type && !!list.length
        const healing = !!ica && !line.type && line.count > 0 && (hers || e1)
        const tallyBefore = tally
        // everyone healed by a heal on all allies, Little Ica apart
        const sprites = field.present()
        let healed = 0
        let boosted = false
        const spentBefore = spent && ([...figures[spent.cId]] as Totals)
        const rates = _.map(records, (record) => record.rate(line, stats, forms))

        return {
          /** `dealt` totals what this use deals on the rows it is given to keep. */
          after: (share: number, dealt: (keep: (row: AbilityRow) => boolean) => Totals) => {
            // True DMG is never tallied
            if (records.length) {
              const dealtNow = dealt((row) => !isTrueRow(row))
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
          },

          end: (form: Record<string, any>) => {
            const tallied: LineTally =
              healing && (hers || healed)
                ? { before: tallyBefore, healed, boosted, after: tally, own: hers, sprites }
                : undefined
            const spentNow: LineRecord[] = spent && [
              { cId: spent.cId, key: spent.key, before: spentBefore, after: figures[spent.cId] },
            ]
            field.leave(line, form)
            return { tally: tallied, records: spentNow }
          },
        }
      },
    }
  }
}
