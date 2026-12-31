import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { sushangText } from './text/Sushang'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1206',
  'Sushang',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  sushangText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'dawn_herald',
        text: `Dawn Herald`,
        short: 'Dawn Herald',
        sub: 'ATK+, Sword Stance+',
        ...talents.ult,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'sushang_a2',
        text: `Current HP <= 50%`,
        short: talents.a2.title,
        sub: 'HP ≤50%: Aggro−',
        ...talents.a2,
        show: a.a2,
        default: true,
      },
      {
        type: 'number',
        id: 'sushang_a4',
        text: `A4 Sword Stance Stacks`,
        short: talents.a4.title,
        sub: 'Stacks: Sword Stance DMG+',
        ...talents.a4,
        show: a.a4,
        default: 0,
        min: 0,
        max: 10,
      },
      {
        type: 'toggle',
        id: 'sushang_c2',
        text: `E2 DMG Reduction`,
        short: talents.c2.title,
        sub: 'E2: DMG Reduction+',
        ...talents.c2,
        show: c >= 2,
        default: true,
        duration: 1,
      },
      {
        type: 'toggle',
        id: 'sushang_talent',
        text: `Talent SPD Bonus`,
        short: talents.talent.title,
        sub: 'SPD+',
        ...talents.talent,
        show: c < 6,
        default: true,
        duration: 2,
      },
      {
        type: 'number',
        id: 'sushang_talent',
        text: `Talent SPD Bonus`,
        short: talents.talent.title,
        sub: 'Stacks: SPD+',
        ...talents.talent,
        show: c >= 6,
        default: 1,
        min: 0,
        max: 2,
        duration: 2,
      },
    ],
    hits: (form, { broken }) => {
      const sword_stance = form.dawn_herald
        ? [
            hit(TalentType.NONE, 'Sword Stance DMG', percent(talents.skill, 1), 20, {
              property: TalentProperty.ADD,
              chance: { base: broken ? 1 : 0.33, fixed: true },
              bonus: form.sushang_a4 ? form.sushang_a4 * 0.025 : 0,
              hitSplit: [0.3, 0.7],
            }),
            hit(TalentType.NONE, 'Extra Sword Stance DMG', percent(talents.skill, 1) * 0.5, 0, {
              property: TalentProperty.ADD,
              chance: { base: broken ? 1 : 0.33, fixed: true },
              bonus: form.sushang_a4 ? form.sushang_a4 * 0.025 : 0,
            }),
            hit(
              TalentType.NONE,
              'Total Sword Stance DMG',
              [
                { scaling: percent(talents.skill, 1), multiplier: Stats.ATK },
                { scaling: percent(talents.skill, 1) * 0.5, hits: 2, multiplier: Stats.ATK },
              ],
              20,
              {
                property: TalentProperty.ADD,
                bonus: form.sushang_a4 ? form.sushang_a4 * 0.025 : 0,
                chance: { base: broken ? 1 : 0.33 ** 3, fixed: true },
                sum: true,
              },
            ),
          ]
        : [
            hit(TalentType.NONE, 'Sword Stance DMG', percent(talents.skill, 1), 0, {
              property: TalentProperty.ADD,
              chance: { base: broken ? 1 : 0.33, fixed: true },
              bonus: form.sushang_a4 ? form.sushang_a4 * 0.025 : 0,
              sum: true,
            }),
          ]
      return {
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        ULT_SCALING: [hit(TalentType.ULT, 'Single Target', percent(talents.ult), 30, { sum: true })],
        TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.8, 20, { sum: true })],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, { sum: true }),
          ...sword_stance,
        ],
      }
    },
    buffs: [
      {
        stat: Stats.P_ATK,
        name: 'Ultimate',
        value: percent(talents.ult, 1),
        when: (f) => f.dawn_herald,
      },
      {
        stat: Stats.P_SPD,
        name: 'Talent',
        value: (f) => percent(talents.talent) * f.sushang_talent,
        when: (f) => f.sushang_talent,
      },
      {
        stat: StatsObjectKeys.AGGRO,
        name: 'Ascension 2 Passive',
        value: -0.5,
        when: (f) => f.sushang_a2,
      },
      {
        stat: StatsObjectKeys.DMG_REDUCTION,
        name: 'Eidolon 2',
        value: 0.2,
        when: (f) => f.sushang_c2,
      },
      {
        stat: Stats.BE,
        name: 'Eidolon 4',
        value: 0.4,
        when: () => c >= 4,
      },
    ],
  }),
)
