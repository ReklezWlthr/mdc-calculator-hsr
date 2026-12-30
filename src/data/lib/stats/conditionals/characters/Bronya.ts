import _ from 'lodash'
import { toPercentage } from '@src/core/utils/data_format'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObject, StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { bronyaText } from './text/Bronya'

const hit = hitsFor(Element.WIND)

export default defineKit(
  '1101',
  'Bronya',
  (c) => ({ basic: c >= 5 ? 1 : 0, skill: c >= 5 ? 2 : 0, ult: c >= 3 ? 2 : 0, talent: c >= 3 ? 2 : 0 }),
  bronyaText,
  ({ c, a, talents }) => {
    // Ultimate: CRIT DMG shared from Bronya's own
    const marchCritDmg = (bronya: StatsObject) => {
      const multiplier = percent(talents.ult, 1)
      const critDmg = bronya.getValue(Stats.CRIT_DMG)
      return { value: multiplier * critDmg, base: toPercentage(critDmg), multiplier }
    }

    return {
      content: [
        {
          type: 'toggle',
          id: 'bronya_skill',
          text: `Combat Redeployment`,
          short: talents.skill.title,
          sub: 'DMG+',
          ...talents.skill,
          show: true,
          default: false,
          duration: c >= 6 ? 2 : 1,
        },
        {
          type: 'toggle',
          id: 'bronya_ult',
          text: `The Belobog March`,
          short: talents.ult.title,
          sub: 'ATK+, CDMG+',
          ...talents.ult,
          show: true,
          default: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'bronya_tech',
          text: `Banner of Command`,
          short: talents.technique.title,
          sub: 'ATK+',
          ...talents.technique,
          show: true,
          default: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'bronya_a4',
          text: `A4 Team DEF Bonus`,
          short: talents.a4.title,
          sub: 'DEF+',
          ...talents.a4,
          show: a.a4,
          default: true,
          duration: 2,
        },
      ],
      teammate: ['bronya_ult', 'bronya_tech', 'bronya_a4'],
      ally: ['bronya_skill'],
      hits: {
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { energy: 20, sum: true })],
      },
      buffs: [
        { stat: StatsObjectKeys.BASIC_CR, name: 'Ascension 2 Passive', value: 1, when: () => a.a2 },
        { stat: Stats.ALL_DMG, name: 'Skill', value: percent(talents.skill), when: (f) => f.bronya_skill, to: 'ally' },
        {
          stat: Stats.P_SPD,
          name: 'Skill (Eidolon 2)',
          value: 0.3,
          when: (f) => f.bronya_skill && c >= 2,
          to: 'ally',
        },
        { stat: Stats.P_ATK, name: 'Ultimate', value: percent(talents.ult), when: (f) => f.bronya_ult, to: 'team' },
        { stat: Stats.P_ATK, name: 'Technique', value: 0.15, when: (f) => f.bronya_tech, to: 'team' },
        { stat: Stats.P_DEF, name: 'Ascension 4 Passive', value: 0.2, when: (f) => f.bronya_a4, to: 'team' },
        { stat: Stats.ALL_DMG, name: 'Ascension 6 Passive', value: 0.1, when: () => a.a6, to: 'team' },
        {
          stat: StatsObjectKeys.X_CRIT_DMG,
          name: 'Ultimate',
          value: (_f, _x, _b, bronya) => marchCritDmg(bronya),
          when: (f) => f.bronya_ult,
          to: 'team',
          at: 'final',
          label: 'Team CRIT DMG from own CRIT DMG',
        },
        {
          stat: Stats.CRIT_DMG,
          name: 'Ultimate',
          value: percent(talents.ult, 2),
          when: (f) => f.bronya_ult,
          to: 'team',
          at: 'final',
        },
      ],
      post: (base, form, { weakness }) => {
        if (_.includes(weakness, Element.WIND) && c >= 4)
          base.SKILL_SCALING.push(
            hit(TalentType.NONE, 'E4 Follow-Up', percent(talents.normal) * 0.8, 10, {
              property: TalentProperty.FUA,
              energy: 5,
              sum: true,
            }),
          )
      },
    }
  },
)
