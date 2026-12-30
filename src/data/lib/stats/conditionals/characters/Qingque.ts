import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { qingqueText } from './text/Qingque'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1201',
  'Qingque',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  qingqueText,
  ({ c, a, level, talents }) => {
    const { basic } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'qq_enhance',
          text: `Hidden Hand`,
          short: 'Hidden Hand',
          sub: 'ATK+, Enhanced Basic ATK',
          ...talents.talent,
          show: true,
          default: true,
          unique: true,
          sync: true,
        },
        {
          type: 'number',
          id: 'qq_skill',
          text: `Skill DMG Bonus Stacks`,
          short: talents.skill.title,
          sub: 'Stacks: DMG+',
          ...talents.skill,
          show: true,
          default: 0,
          min: 0,
          max: 4,
        },
        {
          type: 'toggle',
          id: 'qq_a6',
          text: `A6 SPD Bonus`,
          short: talents.a6.title,
          sub: 'SPD+',
          ...talents.a6,
          show: a.a6,
          default: true,
        },
      ],
      hits: (form) => ({
        ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true })],
        BASIC_SCALING: [
          ...(form.qq_enhance
            ? [
                hit(TalentType.BA, 'Main Target', percent(talents.normal_alt), 20, { sum: true }),
                hit(TalentType.BA, 'Adjacent', calcScaling(0.5, 0.1, basic, 'linear'), 10),
              ]
            : [hit(TalentType.BA, 'Single Target', calcScaling(0.5, 0.1, basic, 'linear'), 10, { sum: true })]),
          ...(c >= 4
            ? [
                ...(form.qq_enhance
                  ? [
                      hit(TalentType.BA, 'Autarky Main', percent(talents.normal_alt), 20, {
                        property: TalentProperty.FUA,
                        chance: { base: 0.24, fixed: true },
                        sum: true,
                      }),
                      hit(TalentType.BA, 'Autarky Adjacent', calcScaling(0.5, 0.1, basic, 'linear'), 10, {
                        property: TalentProperty.FUA,
                        chance: { base: 0.24, fixed: true },
                      }),
                    ]
                  : [
                      hit(TalentType.BA, 'Autarky', calcScaling(0.5, 0.1, basic, 'linear'), 10, {
                        property: TalentProperty.FUA,
                        chance: { base: 0.24, fixed: true },
                        sum: true,
                      }),
                    ]),
              ]
            : []),
        ],
      }),
      buffs: [
        {
          stat: StatsObjectKeys.ULT_DMG,
          name: 'Eidolon 1',
          value: 0.1,
          when: () => c >= 1,
        },
        {
          stat: Stats.ALL_DMG,
          name: 'Skill',
          value: (f) => f.qq_skill * (percent(talents.skill) + (a.a4 ? 0.1 : 0)),
          when: (f) => f.qq_skill,
        },
        {
          stat: Stats.P_SPD,
          name: 'Ascension 6 Passive',
          value: 0.1,
          when: (f) => f.qq_a6,
        },
        { flag: StatsObjectKeys.BA_ALT, when: (f) => f.qq_enhance },
        { stat: Stats.P_ATK, name: 'Talent', value: percent(talents.talent), when: (f) => f.qq_enhance },
      ],
    }
  },
)
