import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { ellenText } from './text/Ellen'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '1514',
  'Ellen',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  ellenText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'number',
        id: 'shark_gotta_bite',
        text: `Shark's Gotta Bite`,
        short: "Shark's Gotta Bite",
        sub: 'Stacks: Enhanced Basic ATK',
        ...talents.normal_alt,
        show: true,
        default: 3,
        min: 0,
        max: 6,
        sync: true,
      },
      {
        type: 'toggle',
        id: 'bite_mark',
        debuff: true,
        text: `Bite Mark`,
        short: 'Bite Mark',
        sub: 'Basic ATK Vulnerability+',
        ...talents.skill,
        show: true,
        default: true,
      },
      {
        type: 'number',
        id: 'ellen_a2',
        text: `A2 Buffing Ally Count`,
        short: talents.a2.title,
        sub: 'Buffing allies: CDMG+, DMG+',
        ...talents.a2,
        show: a.a2,
        default: 2,
        min: 0,
        max: 2,
      },
      {
        type: 'toggle',
        id: 'ellen_e2',
        text: `E2 Enhanced BA CRIT DMG`,
        short: talents.c2.title,
        sub: 'E2: Enhanced Basic CDMG+',
        ...talents.c2,
        show: c >= 2,
        default: true,
      },
    ],
    teammate: ['bite_mark'],
    hits: (form) => ({
      BASIC_SCALING: [
        ...(form.shark_gotta_bite >= 3
          ? [
              hit(TalentType.BA, 'Main', percent(talents.normal_alt), 20, {
                sum: true,
                hitSplit: [0.3, 0.7],
                res_pen: c >= 6 ? 0.4 : c >= 1 ? 0.2 : 0,
              }),
              hit(TalentType.BA, 'Adjacent', percent(talents.normal_alt, 1), 10, {
                sum: false,
                hitSplit: [0.3, 0.7],
                res_pen: c >= 6 ? 0.4 : c >= 1 ? 0.2 : 0,
              }),
              hit(
                TalentType.BA,
                'Total Bounce DMG (Free)',
                [
                  {
                    scaling: percent(talents.talent, 1),
                    multiplier: Stats.ATK,
                    hits: 3,
                  },
                ],
                0,
                { sum: false, res_pen: c >= 6 ? 0.4 : c >= 1 ? 0.2 : 0 },
              ),
            ]
          : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })]),
        ...(form.shark_gotta_bite > 3
          ? [
              hit(
                TalentType.BA,
                'Total Bounce DMG (Stack)',
                [
                  {
                    scaling: percent(talents.normal_alt, 2),
                    multiplier: Stats.ATK,
                    hits: form.shark_gotta_bite - 3,
                  },
                ],
                0,
                { sum: true, res_pen: c >= 6 ? 0.4 : c >= 1 ? 0.2 : 0 },
              ),
            ]
          : []),
      ],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'Main', percent(talents.skill, 1), 20, {
          sum: true,
          hitSplit: [0.1, 0.1, 0.1, 0.1, 0.6],
        }),
        hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 2), 10, { hitSplit: [0.1, 0.1, 0.1, 0.1, 0.6] }),
      ],
      ULT_SCALING: [
        hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true }),
        ...(form.bite_mark
          ? [hit(TalentType.ULT, 'Bite Mark Added DMG', percent(talents.ult, 1), 0, { sum: true })]
          : []),
      ],
      TALENT_SCALING: [
        hit(TalentType.TALENT, 'Sharkboo FUA DMG', percent(talents.talent), 0, {
          property: TalentProperty.FUA,
          sum: true,
          summon: true,
          hitSplit: [0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.6],
        }),
      ],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.5, 0, { sum: true })],
    }),
    buffs: [
      {
        stat: Stats.CRIT_DMG,
        name: `Ascension 2 Passive`,
        value: (f) => 0.64 * f.ellen_a2,
        when: (f) => f.ellen_a2,
      },
      {
        stat: Stats.ALL_DMG,
        name: `Ascension 2 Passive`,
        value: 0.48,
        when: (f) => f.ellen_a2 === 2,
      },
      {
        stat: StatsObjectKeys.BASIC_DEF_PEN,
        name: `Eidolon 4`,
        value: 0.24,
        when: (f) => f.shark_gotta_bite >= 6 && c >= 4,
      },
      { flag: StatsObjectKeys.SUMMON, when: () => true },
      {
        stat: StatsObjectKeys.BASIC_VUL,
        name: `Bite Mark`,
        value: percent(talents.skill),
        when: (f) => f.bite_mark,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      { flag: StatsObjectKeys.BA_ALT, set: (f) => f.shark_gotta_bite >= 3, when: () => true },
      {
        stat: StatsObjectKeys.BASIC_CD,
        name: `Eidolon 2`,
        value: 0.4,
        when: (f) => f.shark_gotta_bite >= 3 && f.ellen_e2,
      },
    ],
  }),
)
