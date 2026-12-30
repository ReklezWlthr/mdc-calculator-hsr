import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { mishaText } from './text/Misha'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '1312',
  'Misha',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  mishaText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'misha_a4',
        text: `A4 Ult Effect Hit Rate Bonus`,
        short: talents.a4.title,
        sub: 'Ult Effect Hit Rate+',
        ...talents.a4,
        show: a.a4,
        default: true,
      },
      {
        type: 'toggle',
        id: 'misha_c2',
        text: `E2 DEF Reduction`,
        short: talents.c2.title,
        sub: 'E2: Enemy DEF−',
        ...talents.c2,
        show: c >= 2,
        default: true,
        debuff: true,
        duration: 3,
        chance: { base: 0.24, fixed: false },
      },
      {
        type: 'toggle',
        id: 'misha_c6',
        text: `E6 DMG Bonus`,
        short: talents.c6.title,
        sub: 'E6: DMG+',
        ...talents.c6,
        show: c >= 6,
        default: true,
      },
    ],
    teammate: ['misha_c2'],
    hits: (form) => ({
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, { sum: true }),
        hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10),
      ],
      ULT_SCALING: [
        hit(TalentType.ULT, 'First Hit', percent(talents.ult) + (c >= 4 ? 0.06 : 0), 10, {
          chance: { base: percent(talents.ult, 1) + (a.a2 ? 0.8 : 0), fixed: false },
          sum: true,
          ehrBonus: form.misha_a4 ? 0.6 : 0,
        }),
        hit(TalentType.ULT, `Bounce [x2~${c >= 1 ? 14 : 9}]`, percent(talents.ult) + (c >= 4 ? 0.06 : 0), 5, {
          chance: { base: percent(talents.ult, 1), fixed: false },
          ehrBonus: form.misha_a4 ? 0.6 : 0,
        }),
        hit(TalentType.NONE, 'Frozen DMG', percent(talents.ult, 2), 0, { property: TalentProperty.FROZEN }),
      ],
    }),
    buffs: [
      {
        stat: StatsObjectKeys.DEF_REDUCTION,
        name: 'Eidolon 2',
        value: 0.16,
        when: (f) => f.misha_c2,
        to: 'team',
        debuff: DebuffTypes.DEF_RED,
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Eidolon 6',
        value: 0.3,
        when: (f) => f.misha_c6,
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'Ascension 6 Passive',
        value: 0.3,
        when: (_f, _x, { globalMod }) => globalMod.frozen && a.a6,
        at: 'post',
      },
    ],
  }),
)
