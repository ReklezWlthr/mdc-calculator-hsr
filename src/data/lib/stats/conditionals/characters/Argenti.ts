import { Element, Stats, TalentType } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { argentiText } from './text/Argenti'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1302',
  'Argenti',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  argentiText,
  ({ c, a, level, talents }) => {
    const { ult } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'arg_enhanced_ult',
          text: `Enhanced Ultimate`,
          short: talents.ult_alt.title,
          sub: 'Enhanced Ultimate',
          ...talents.talent,
          show: true,
          unique: true,
          default: true,
          sync: true,
        },
        {
          type: 'number',
          id: 'apotheosis',
          text: `Apotheosis Stacks`,
          short: 'Apotheosis',
          sub: c >= 1 ? 'Stacks: CR+, E1: CDMG+' : 'Stacks: CR+',
          ...talents.talent,
          show: true,
          unique: true,
          default: c >= 4 ? 2 : 0,
          min: c >= 4 ? 2 : 0,
          max: c >= 4 ? 12 : 10,
        },
        {
          type: 'toggle',
          id: 'arg_a6',
          text: `Target HP <= 50%`,
          short: talents.a6.title,
          sub: 'Enemy HP ≤50%: DMG+',
          ...talents.a6,
          show: a.a6,
          default: true,
        },
        {
          type: 'toggle',
          id: 'arg_c2',
          text: `E2 AoE Ult ATK Bonus`,
          short: talents.c2.title,
          sub: 'E2: ATK+',
          ...talents.c2,
          show: c >= 2,
          default: true,
        },
      ],
      hits: (form) => ({
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [hit(TalentType.SKILL, 'AoE', percent(talents.skill), 10, { sum: true })],
        TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.8, 0, { sum: true })],
        ULT_SCALING: form.arg_enhanced_ult
          ? [
              hit(TalentType.ULT, 'AoE', percent(talents.ult_alt), 20),
              hit(TalentType.ULT, 'Bounce', percent(talents.ult_alt, 1), 5),
              hit(
                TalentType.ULT,
                'Max Single Target DMG',
                [
                  { scaling: percent(talents.ult_alt), multiplier: Stats.ATK },
                  { scaling: percent(talents.ult_alt, 1), hits: 6, multiplier: Stats.ATK },
                ],
                20 + 5 * 6,
                { sum: true },
              ),
            ]
          : [hit(TalentType.ULT, 'AoE', calcScaling(0.96, 0.064, ult, 'curved'), 20, { sum: true })],
      }),
      buffs: [
        {
          stat: Stats.CRIT_RATE,
          name: `Talent`,
          value: (f) => percent(talents.talent) * f.apotheosis,
          when: (f) => f.apotheosis,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Talent (Eidolon 1)`,
          value: (f) => 0.04 * f.apotheosis,
          when: (f) => f.apotheosis && c >= 1,
        },
        {
          stat: Stats.ALL_DMG,
          name: `Ascension 6 Passive`,
          value: 0.15,
          when: (f) => f.arg_a6,
        },
        {
          stat: Stats.P_ATK,
          name: `Eidolon 2`,
          value: 0.4,
          when: (f) => f.arg_c2,
        },
        {
          stat: StatsObjectKeys.ULT_DEF_PEN,
          name: `Eidolon 6`,
          value: 0.3,
          when: () => c >= 6,
        },
        { flag: StatsObjectKeys.ULT_ALT, when: (f) => f.arg_enhanced_ult },
      ],
    }
  },
)
