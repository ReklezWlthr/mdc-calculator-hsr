import { effect } from '@src/domain/stats'
import _ from 'lodash'
import { teamOptionGenerator, toPercentage } from '@src/core/utils/data_format'
import { Element, Stats, TalentType } from '@src/domain/constant'
import { StatsObject, StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { sundayText } from './text/Sunday'

const hit = hitsFor(Element.IMAGINARY)

// E6: CRIT Rate above 100% becomes CRIT DMG. Runs for whoever it is registered on, summons included.
const critOverflow = (source: string) => (x: StatsObject) => {
  const excess = x.getValue(Stats.CRIT_RATE) - 1
  if (excess > 0)
    x[Stats.CRIT_DMG].push({
      name: 'Eidolon 6',
      source,
      value: excess * 2,
      multiplier: 2,
      base: toPercentage(excess),
    })
  return x
}

export default defineKit(
  '1313',
  'Sunday',
  (c) => ({ basic: c >= 3 ? 1 : 0, skill: c >= 5 ? 2 : 0, ult: c >= 3 ? 2 : 0, talent: c >= 5 ? 2 : 0 }),
  sundayText,
  ({ c, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'sunday_skill',
        text: `Benison of Paper and Rites`,
        short: talents.skill.title,
        sub: c >= 6 ? 'DMG+, E1: DEF PEN+' : c >= 1 ? 'DMG+, CR+, E1: DEF PEN+' : 'DMG+, CR+',
        ...talents.skill,
        show: true,
        default: false,
        duration: 2,
      },
      {
        type: 'element',
        id: 'sunday_ult',
        text: `The Beatified`,
        short: 'The Beatified',
        sub: c >= 2 ? 'Ally: CDMG+, E2: DMG+' : 'Ally: CDMG+',
        ...talents.ult,
        show: true,
        default: '1',
        duration: 3,
        expireTurnStart: true,
        options: _.filter(teamOptionGenerator(team), (item) => item.value !== (index + 1).toString()),
      },
      {
        type: 'toggle',
        id: 'sunday_tech',
        text: `The Glorious Mysteries`,
        short: talents.technique.title,
        sub: 'DMG+',
        ...talents.technique,
        show: true,
        default: false,
        duration: 2,
      },
      {
        type: 'number',
        id: 'sunday_e6',
        text: `E6 CRIT Rate Stacks`,
        short: 'The Sorrowing Body',
        sub: 'E6, Stacks: CR+',
        ...talents.skill,
        show: c >= 6,
        default: 1,
        min: 0,
        max: 3,
        duration: 2,
      },
    ],
    teammate: ['sunday_ult'],
    ally: ['sunday_skill', 'sunday_e6', 'sunday_tech'],
    hits: { BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })] },
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: 'Skill',
        value: (_f, x) =>
          percent(talents.skill) + (x.SUMMON || x.SUMMON_STATS?.SUMMON_ID ? percent(talents.skill, 1) : 0),
        when: (f) => f.sunday_skill,
        to: 'ally',
        at: 'late',
      },
      {
        stat: Stats.CRIT_RATE,
        name: 'Talent',
        value: percent(talents.talent),
        when: (f) => f.sunday_skill && c < 6,
        to: 'ally',
      },
      {
        stat: StatsObjectKeys.DEF_PEN,
        name: 'Eidolon 1',
        value: 0.16,
        // a memosprite's E1 DEF ignore is the larger summon value, added in `shared`
        when: (f, x) => f.sunday_skill && c >= 1 && !x.SUMMON_ID,
        to: 'ally',
      },
      {
        stat: Stats.CRIT_RATE,
        name: 'Talent',
        value: (f) => percent(talents.talent) * f.sunday_e6,
        when: (f) => f.sunday_e6,
        to: 'ally',
      },
      { stat: Stats.ALL_DMG, name: 'Technique', value: 0.5, when: (f) => f.sunday_tech, to: 'ally' },
      {
        stat: StatsObjectKeys.X_CRIT_DMG,
        name: 'The Beatified',
        value: (_f, _x, _b, sunday) => {
          const multiplier = percent(talents.ult)
          const critDmg = sunday.getValue(Stats.CRIT_DMG)
          return { value: multiplier * critDmg, multiplier, base: toPercentage(critDmg) }
        },
        when: () => true,
        to: 'slot',
        slot: 'sunday_ult',
        at: 'final',
        label: 'Target CRIT DMG from own CRIT DMG',
        source: 'Ultimate',
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'The Beatified',
        value: percent(talents.ult, 1),
        when: () => true,
        to: 'slot',
        slot: 'sunday_ult',
        at: 'final',
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Eidolon 2',
        value: 0.3,
        when: () => c >= 2,
        to: 'slot',
        slot: 'sunday_ult',
      },
    ],
    // what only an ally gets: the summon DEF PEN entries and the E6 overflow
    shared: (base, _form, aForm) => {
      if (aForm.sunday_skill && c >= 1) {
        // this runs for the memosprite too, with its own toggle
        if (base.SUMMON_ID) base.DEF_PEN.push({ name: 'Eidolon 1', source: 'Sunday', value: 0.4 })
        else base.SUMMON_DEF_PEN.push({ name: 'Eidolon 1', source: 'Sunday', value: 0.24 })
      }
      if (aForm.sunday_e6) {
        base.CALLBACK.push(
          effect(
            { id: '1313:kit:e6', label: 'CRIT DMG from excess CRIT Rate', source: 'Eidolon 6', kind: 'threshold' },
            critOverflow('Sunday'),
          ),
        )
      }
    },
    post: (base, form) => {
      if (form.sunday_e6)
        base.CALLBACK.push(
          effect(
            { id: '1313:kit:e6', label: 'CRIT DMG from excess CRIT Rate', source: 'Eidolon 6', kind: 'threshold' },
            critOverflow('Self'),
          ),
        )
    },
  }),
)
