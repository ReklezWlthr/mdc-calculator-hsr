import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent, heal } from '../kit'
import { bailuText } from './text/Bailu'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1211',
  'Bailu',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  bailuText,
  ({ c, a, level, talents }) => {
    const { talent } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'bailu_a2',
          text: `A2 Overheal HP Bonus`,
          short: talents.a2.title,
          sub: 'Overheal: Max HP+',
          ...talents.a2,
          show: a.a2,
          default: false,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'bailu_a6',
          text: `A6 Invigoration DMG Reduction`,
          short: talents.a6.title,
          sub: 'DMG Reduction+',
          ...talents.a6,
          show: a.a6,
          default: false,
        },
        {
          type: 'toggle',
          id: 'bailu_c2',
          text: `E2 Healing Bonus`,
          short: talents.c2.title,
          sub: 'E2: Healing+',
          ...talents.c2,
          show: c >= 2,
          default: true,
          duration: 2,
        },
        {
          type: 'number',
          id: 'bailu_c4',
          text: `E4 Skill Healing DMG Bonus`,
          short: talents.c4.title,
          sub: 'E4, Stacks: DMG+',
          ...talents.c4,
          show: c >= 4,
          default: 0,
          min: 0,
          max: 3,
          duration: 2,
        },
      ],
      ally: ['bailu_a2', 'bailu_a6', 'bailu_c4'],
      hits: () => {
        const baseHeal = {
          value: [{ scaling: percent(talents.skill), multiplier: Stats.HP }],
          flat: flat(talents.skill, 1),
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.NONE,
          sum: true,
        }
        return {
          BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
          ULT_SCALING: [
            heal('AoE Healing', [{ scaling: percent(talents.ult), multiplier: Stats.HP }], {
              flat: flat(talents.ult, 1),
              sum: true,
            }),
          ],
          TALENT_SCALING: [
            heal('Invigoration Healing', [{ scaling: percent(talents.talent), multiplier: Stats.HP }], {
              flat: calcScaling(36, 21.6, talent, 'flat'),
              sum: true,
            }),
            heal('Revive Healing', [{ scaling: percent(talents.talent, 2), multiplier: Stats.HP }], {
              flat: flat(talents.talent, 3),
            }),
          ],
          SKILL_SCALING: [
            {
              name: 'Target Healing',
              ...baseHeal,
            },
            {
              name: 'Bounce 1 Healing',
              ...baseHeal,
              multiplier: 0.85,
            },
            {
              name: 'Bounce 2 Healing',
              ...baseHeal,
              multiplier: 0.85 * 0.85,
            },
          ],
        }
      },
      buffs: [
        {
          stat: Stats.P_HP,
          name: 'Ascension 2 Passive',
          value: 0.1,
          when: (f) => f.bailu_a2,
          to: 'ally',
        },
        {
          stat: StatsObjectKeys.DMG_REDUCTION,
          name: 'Ascension 6 Passive',
          value: 0.1,
          when: (f, x) => f.bailu_a6 && !x.SUMMON_ID,
          to: 'ally',
        },
        {
          stat: Stats.HEAL,
          name: 'Eidolon 2',
          value: 0.15,
          when: (f) => f.bailu_c2,
        },
        {
          stat: Stats.ALL_DMG,
          name: 'Eidolon 4',
          value: (f) => 0.1 * f.bailu_c4,
          when: (f) => f.bailu_c4,
          to: 'ally',
        },
      ],
    }
  },
)
