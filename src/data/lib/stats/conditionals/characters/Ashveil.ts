import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { ashveilText } from './text/Ashveil'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1504',
  'Ashveil',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  ashveilText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'bait',
        reapplies: true,
        text: `Bait`,
        short: 'Bait',
        sub: c >= 6 ? 'Enemy DEF−, E6: RES−' : 'Enemy DEF−',
        ...talents.skill,
        show: true,
        default: true,
        debuff: true,
      },
      {
        type: 'number',
        id: 'gluttony',
        unique: true,
        text: `Gluttony`,
        short: 'Gluttony',
        sub: 'Stacks: FUA DMG+',
        ...talents.ult,
        show: true,
        default: 4,
        min: 0,
        max: c >= 2 ? 18 : 12,
      },
      {
        type: 'toggle',
        id: 'ash_c1',
        debuff: true,
        reapplies: false, // new enemies are at full HP
        text: `E1 Additional Vulnerability`,
        short: talents.c1.title,
        sub: 'E1, HP ≤50%: Vulnerability+',
        ...talents.c1,
        show: c >= 1,
        default: true,
      },
      {
        type: 'toggle',
        id: 'ash_c4',
        text: `E4 ATK Bonus`,
        short: talents.c4.title,
        sub: 'E4: ATK+',
        ...talents.c4,
        show: c >= 4,
        default: true,
        duration: 3,
      },
      {
        type: 'number',
        id: 'ash_c6',
        text: `E6 GLuttony Gain Count`,
        short: talents.c6.title,
        sub: 'E6, Stacks: DMG+',
        ...talents.c6,
        show: c >= 6,
        default: 4,
        min: 0,
        max: 30,
      },
    ],
    teammate: ['bait'],
    hits: (form) => ({
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      SKILL_SCALING: [
        hit(
          TalentType.SKILL,
          'Single Target',
          percent(talents.skill) + (form.bait ? percent(talents.skill, 1) : 0),
          20,
          { sum: true, hitSplit: [0.6, 0.4] },
        ),
      ],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 1, 20, { sum: true })],
      ULT_SCALING: [
        hit(TalentType.ULT, 'Single Target', percent(talents.ult), 30, { sum: true, hitSplit: Array(20).fill(0.05) }),
        ...(form.gluttony >= 4
          ? [
              hit(TalentType.TALENT, 'Enhanced Follow-Up DMG', percent(talents.talent), 5, {
                property: TalentProperty.FUA,
                sum: true,
                hitSplit: Array(10).fill(0.1),
              }),
              hit(
                TalentType.NONE,
                'Gluttony Additional DMG',
                [
                  {
                    scaling: percent(talents.ult, 1),
                    hits: _.floor(form.gluttony / 4),
                    multiplier: Stats.ATK,
                  },
                ],
                0,
                { property: TalentProperty.ADD, sum: true },
              ),
            ]
          : []),
      ],
      TALENT_SCALING: [
        hit(TalentType.TALENT, 'Single Target', percent(talents.talent), 5, {
          property: TalentProperty.FUA,
          sum: true,
          hitSplit: Array(10).fill(0.1),
        }),
      ],
    }),
    buffs: [
      {
        stat: StatsObjectKeys.DEF_REDUCTION,
        name: 'Bait',
        value: percent(talents.skill, 2),
        when: (f) => f.bait,
        to: 'team',
        debuff: DebuffTypes.DEF_RED,
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_RED,
        name: 'Bait',
        value: 0.2,
        when: (f) => f.bait && c >= 6,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.FUA_DMG,
        name: 'Ascension 4 Passive',
        value: (f) => 0.8 + 0.1 * f.gluttony,
        when: () => a.a4,
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'Ascension 6 Passive',
        value: 0.4,
        when: () => a.a6,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.FUA_CD,
        name: 'Ascension 6 Passive',
        value: 0.8,
        when: () => a.a6,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.VULNERABILITY,
        name: 'Eidolon 1',
        value: (f) => (f.ash_c1 ? 0.36 : 0.24),
        when: () => c >= 1,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.P_ATK,
        name: 'Eidolon 4',
        value: 0.4,
        when: (f) => f.ash_c4,
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Eidolon 6',
        value: (f) => 0.04 * f.ash_c6,
        when: (f) => f.ash_c6,
      },
    ],
  }),
)
