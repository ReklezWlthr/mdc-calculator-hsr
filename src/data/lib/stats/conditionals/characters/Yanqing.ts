import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType, getEnemyHp } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent } from '../kit'
import { yanqingText } from './text/Yanqing'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '1209',
  'Yanqing',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  yanqingText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'soulsteel',
        text: `Soulsteel Sync`,
        short: 'Soulsteel Sync',
        sub: 'CR+, CDMG+',
        ...talents.talent,
        show: true,
        default: true,
        duration: 1,
      },
      {
        type: 'toggle',
        id: 'yanqing_ult',
        text: `Amidst the Raining Bliss`,
        short: talents.ult.title,
        sub: 'CR+, CDMG+',
        ...talents.ult,
        show: true,
        default: true,
        duration: 1,
      },
      {
        type: 'toggle',
        id: 'yanqing_tech',
        text: `Technique DMG Bonus`,
        short: talents.technique.title,
        sub: 'Enemy HP ≥50%: DMG+',
        ...talents.technique,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'yanqing_a6',
        text: `A6 On-CRIT SPD Bonus`,
        short: 'SPD Boost',
        sub: 'SPD+',
        ...talents.a6,
        show: a.a6,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'yanqing_c4',
        text: `Current HP >= 80%`,
        short: talents.c4.title,
        sub: 'E4, HP ≥80%: Ice RES PEN+',
        ...talents.c4,
        show: c >= 4,
        default: true,
      },
    ],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.5, 0.25, 0.25] }),
      ],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, {
          sum: true,
          hitSplit: [0.25, 0.25, 0.25, 0.25],
        }),
      ],
      ULT_SCALING: [hit(TalentType.ULT, 'Single Target', percent(talents.ult, 1), 30, { sum: true })],
      TALENT_SCALING: [
        hit(TalentType.TALENT, 'Follow-Up', percent(talents.talent, 3), 10, {
          property: TalentProperty.FUA,
          chance: { base: flat(talents.talent, 2) / 100, fixed: true },
          sum: true,
          hitSplit: [0.3, 0.7],
        }),
        hit(TalentType.NONE, 'Frozen DMG', percent(talents.talent, 3), 0, {
          property: TalentProperty.FROZEN,
          chance: { base: 0.65, fixed: false },
        }),
      ],
    },
    buffs: [
      {
        stat: StatsObjectKeys.BASE_AGGRO,
        name: 'Talent',
        value: -0.6,
        when: (f) => f.soulsteel,
      },
      {
        stat: Stats.CRIT_RATE,
        name: 'Talent',
        value: percent(talents.talent),
        when: (f) => f.soulsteel,
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'Talent',
        value: percent(talents.talent, 1),
        when: (f) => f.soulsteel,
      },
      {
        stat: Stats.E_RES,
        name: 'Ascension 4 Passive',
        value: 0.2,
        when: (f) => f.soulsteel && a.a4,
      },
      {
        stat: Stats.ERR,
        name: 'Eidolon 2',
        value: 0.1,
        when: (f) => f.soulsteel && c >= 2,
      },
      {
        stat: Stats.CRIT_RATE,
        name: 'Ultimate',
        value: 0.6,
        when: (f) => f.yanqing_ult,
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'Ultimate',
        value: percent(talents.ult),
        when: (f) => f.yanqing_ult && f.soulsteel,
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Technique',
        value: 0.3,
        when: (f, _x, { globalMod }) => f.yanqing_tech && getEnemyHp(globalMod) >= 50,
      },
      {
        stat: Stats.P_SPD,
        name: 'Ascension 6 Passive',
        value: 0.1,
        when: (f) => f.yanqing_a6,
      },
      {
        stat: StatsObjectKeys.ICE_RES_PEN,
        name: 'Eidolon 4',
        value: 0.12,
        when: (f) => f.yanqing_c4,
      },
    ],
    post: (base, _1, { weakness, globalMod }) => {
      _.forEach([base.BASIC_SCALING, base.SKILL_SCALING, base.ULT_SCALING, base.TALENT_SCALING], (tt) => {
        if (_.includes(weakness, Element.ICE) && a.a2) {
          tt.push(hit(TalentType.NONE, 'A2 Additional DMG', 0.3, 0, { property: TalentProperty.ADD, sum: true }))
        }
        if (globalMod.frozen && c >= 1) {
          tt.push(hit(TalentType.NONE, 'E1 Additional DMG', 0.6, 0, { property: TalentProperty.ADD, sum: true }))
        }
      })
    },
  }),
)
