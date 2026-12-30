import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { weltBText } from './text/Welt_B'

const hit = hitsFor(Element.IMAGINARY)

export default defineKit(
  '1004',
  'Welt',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  weltBText,
  ({ c, a, level, talents }) => {
    const { ult } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'welt_skill',
          text: `Skill SPD Reduction`,
          short: talents.skill.title,
          sub: 'Enemy SPD−',
          ...talents.skill,
          show: true,
          default: true,
          debuff: true,
          chance: { base: percent(talents.skill, 1) + (c >= 4 ? 0.35 : 0), fixed: false },
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'welt_ult',
          text: `Welt's Imprisonment`,
          short: talents.ult.title,
          sub: 'Imprison, Enemy SPD−',
          ...talents.ult,
          show: true,
          default: true,
          debuff: true,
          chance: { base: 1, fixed: false },
          duration: 1,
          debuffElement: Element.IMAGINARY,
        },
        {
          type: 'toggle',
          id: 'welt_a2',
          text: `A2 Vulnerability`,
          short: talents.a2.title,
          sub: 'Vulnerability+',
          ...talents.a2,
          show: a.a2,
          default: true,
          debuff: true,
          chance: { base: 1, fixed: false },
          duration: 2,
        },
      ],
      teammate: ['welt_skill', 'welt_ult', 'welt_a2'],
      hits: {
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true }),
          ...(c >= 1
            ? [
                hit(TalentType.NONE, 'E1 Additional DMG', percent(talents.normal) * 0.5, 0, {
                  property: TalentProperty.ADD,
                  sum: true,
                }),
              ]
            : []),
        ],
        SKILL_SCALING: [
          hit(TalentType.SKILL, `Bounce`, percent(talents.skill), 10, {
            chance: { base: percent(talents.skill, 1) + (c >= 4 ? 0.35 : 0), fixed: false },
          }),
          hit(TalentType.SKILL, `Max Single Target DMG`, percent(talents.skill), (c >= 6 ? 4 : 3) * 10, {
            multiplier: c >= 6 ? 4 : 3,
            sum: true,
          }),
          ...(c >= 1
            ? [
                hit(TalentType.NONE, 'E1 Additional DMG', percent(talents.skill) * 0.8, 0, {
                  property: TalentProperty.ADD,
                }),
                hit(TalentType.NONE, `E1 Max Single Target Additional DMG`, percent(talents.skill) * 0.8, 0, {
                  property: TalentProperty.ADD,
                  multiplier: c >= 6 ? 4 : 3,
                  sum: true,
                }),
              ]
            : []),
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'AoE', calcScaling(0.9, 0.06, ult, 'curved'), 20, {
            energy: 5,
            sum: true,
            hitSplit: [0.1, 0.9],
            chance: { base: 1, fixed: false },
          }),
        ],
        TALENT_SCALING: [
          hit(TalentType.NONE, 'Additional Damage', percent(talents.talent), 0, {
            property: TalentProperty.ADD,
            sum: true,
          }),
        ],
      },
      buffs: [
        {
          stat: StatsObjectKeys.SPD_REDUCTION,
          name: `Skill`,
          value: 0.1,
          when: (f) => f.welt_skill,
          to: 'team',
          debuff: DebuffTypes.SPD_RED,
        },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Ascension 2 Passive`,
          value: 0.12,
          when: (f) => f.welt_a2,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.SPD_REDUCTION,
          name: `Ultimate`,
          value: 0.1,
          when: (f) => f.welt_ult,
          to: 'team',
        },
        { when: (f) => f.welt_ult, debuff: DebuffTypes.IMPRISON },
        { stat: Stats.ALL_DMG, name: `Ascension 6 Passive`, value: 0.2, when: (_f, _x, { broken }) => a.a6 && broken },
      ],
    }
  },
)
