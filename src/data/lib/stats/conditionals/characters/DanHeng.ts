import { countDebuff } from '@src/core/utils/finder'
import { Element, Stats, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { danHengText } from './text/DanHeng'

const hit = hitsFor(Element.WIND)

export default defineKit(
  '1002',
  'Dan Heng',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  danHengText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'dh_slow',
        text: `CRIT Skill SPD Reduction`,
        short: talents.skill.title,
        sub: 'Enemy SPD−',
        ...talents.skill,
        show: true,
        default: false,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'dh_talent',
        text: `Targeted by Ally's Ability`,
        short: talents.talent.title,
        sub: 'Wind RES PEN+',
        ...talents.talent,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'dh_tech',
        text: `Technique ATK Bonus`,
        short: talents.technique.title,
        sub: 'ATK+',
        ...talents.technique,
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'dh_a2',
        text: `Current HP <= 50%`,
        short: talents.a2.title,
        sub: 'HP ≤50%: Aggro−',
        ...talents.a2,
        show: a.a2,
        default: true,
      },
      {
        type: 'toggle',
        id: 'dh_a4',
        text: `A4 SPD Bonus`,
        short: talents.a4.title,
        sub: 'SPD+',
        ...talents.a4,
        show: a.a4,
        default: true,
      },
      {
        type: 'toggle',
        id: 'dh_c1',
        text: `Target HP >= 50%`,
        short: talents.c1.title,
        sub: 'E1, Enemy HP ≥50%: CR+',
        ...talents.c1,
        show: c >= 1,
        default: true,
      },
    ],
    teammate: ['dh_slow'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
          energy: 20,
          sum: true,
          hitSplit: [0.45, 0.55],
        }),
      ],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, {
          energy: 30,
          sum: true,
          hitSplit: [0.3, 0.15, 0.15, 0.4],
        }),
      ],
    },
    buffs: [
      {
        stat: StatsObjectKeys.SPD_REDUCTION,
        name: `Skill (CRIT)`,
        value: 0.12 + (c >= 6 ? 0.08 : 0),
        when: (f) => f.dh_slow,
        to: 'team',
        debuff: DebuffTypes.SPD_RED,
      },
      {
        stat: Stats.P_ATK,
        name: `Technique`,
        value: 0.4,
        when: (f) => f.dh_tech,
      },
      {
        stat: StatsObjectKeys.WIND_RES_PEN,
        name: `Talent`,
        value: percent(talents.talent),
        when: (f) => f.dh_talent,
      },
      {
        stat: StatsObjectKeys.AGGRO,
        name: `Ascension 2 Passive`,
        value: -0.5,
        when: (f) => f.dh_a2,
      },
      {
        stat: Stats.P_SPD,
        name: `Ascension 4 Passive`,
        value: 0.2,
        when: (f) => f.dh_a4,
      },
      {
        stat: Stats.CRIT_RATE,
        name: `Eidolon 1`,
        value: 0.12,
        when: (f) => f.dh_c1,
      },
    ],
    post: (base, _1, { debuffs }) => {
      const slowed = countDebuff(debuffs, DebuffTypes.SPD_RED) + countDebuff(debuffs, DebuffTypes.IMPRISON)
      base.ULT_SCALING = [
        hit(TalentType.ULT, 'Single Target', percent(talents.ult) + (slowed ? percent(talents.ult, 1) : 0), 30, {
          energy: 5,
          sum: true,
        }),
      ]
      if (slowed && a.a6)
        base.BASIC_DMG.push({
          name: `Ascension 6 Passive`,
          source: 'Self',
          value: 0.4,
        })
    },
  }),
)
