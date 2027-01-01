import _ from 'lodash'
import { findCharacter } from '@src/core/utils/finder'
import { Element, PathType, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent, heal, shield } from '../kit'
import { luochaText } from './text/Luocha'

const hit = hitsFor(Element.IMAGINARY)

export default defineKit(
  '1203',
  'Luocha',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  luochaText,
  ({ c, a, talents, team }) => {
    const hasFinality = _.some(team, (cc) => findCharacter(cc.cId)?.path === PathType.FINALITY)

    return {
      content: [
        {
          type: 'toggle',
          id: 'abyss_field',
          text: `Abyss Field`,
          short: 'Abyss Field',
          sub: c >= 4 ? (a.a4 ? 'ATK+, Enemy ATK−, Weakened' : 'ATK+, Enemy Weakened') : c >= 1 ? (a.a4 ? 'ATK+, Enemy ATK−' : 'ATK+') : a.a4 ? 'Enemy ATK−' : 'Healing',
          ...talents.talent,
          show: true,
          default: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'luocha_overture',
          text: `Luocha: Overture`,
          short: 'Contra-Time Overture',
          sub: 'First ally: SPD+, ATK+',
          ...talents.talent,
          show: hasFinality,
          default: true,
          duration: 1,
        },
        {
          type: 'toggle',
          id: 'luocha_c2',
          text: `Healed Ally HP < 50%`,
          short: talents.c2.title,
          sub: 'E2, Ally HP <50%: Healing+',
          ...talents.c2,
          show: c >= 2,
          default: true,
        },
        {
          type: 'toggle',
          id: 'luocha_c6',
          debuff: true,
          text: `E6 Ult All-Type RES Reduction`,
          short: talents.c6.title,
          sub: 'E6: Enemy All-Type RES−',
          ...talents.c6,
          show: c >= 6,
          default: true,
          duration: 2,
        },
      ],
      teammate: ['abyss_field', 'luocha_c6', 'luocha_overture'],
      hits: (form) => ({
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
            energy: 20,
            sum: true,
            hitSplit: [0.3, 0.3, 0.4],
          }),
        ],
        SKILL_SCALING: [
          heal('Skill Healing', [{ scaling: percent(talents.skill), multiplier: Stats.ATK }], {
            flat: flat(talents.skill, 1),
            sum: true,
          }),
          ...(c >= 2 ? [shield('E2 Shield', [{ scaling: 0.18, multiplier: Stats.ATK }], { flat: 240 })] : []),
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { energy: 5, sum: true }),
          ...(form.abyss_field
            ? [
                hit(TalentType.ULT, 'Healing On-Hit', percent(talents.ult, 1), 0, {
                  flat: flat(talents.ult, 2),
                  element: TalentProperty.HEAL,
                  property: TalentProperty.HEAL,
                }),
              ]
            : []),
        ],
        TALENT_SCALING: [
          heal('Healing On-Hit', [{ scaling: percent(talents.talent), multiplier: Stats.ATK }], {
            flat: flat(talents.talent, 1),
            sum: true,
          }),
          ...(a.a4 ? [heal('Allied Healing On-Hit', [{ scaling: 0.07, multiplier: Stats.ATK }], { flat: 93 })] : []),
        ],
      }),
      buffs: [
        {
          stat: Stats.HEAL,
          name: `Eidolon 2`,
          value: 0.3,
          when: (f) => f.luocha_c2,
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Eidolon 6`,
          value: 0.2,
          when: (f) => f.luocha_c6,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        { flag: StatsObjectKeys.CONTRA_MODE, set: 'time', when: (_f, _x, { globalMod }) => globalMod.finality },
        { flag: StatsObjectKeys.CONTRA_TIME_OVERRIDE, when: (_f, _x, { globalMod }) => globalMod.finality },
        { stat: Stats.P_ATK, name: `Eidolon 1`, value: 0.2, when: (f) => f.abyss_field && c >= 1, to: 'team' },
        {
          stat: StatsObjectKeys.WEAKEN,
          name: `Eidolon 4`,
          value: 0.12,
          when: (f) => f.abyss_field && c >= 4,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.ATK_REDUCTION,
          name: `Ascension 4 Passive`,
          value: 0.2,
          when: (f) => f.abyss_field && a.a4,
          to: 'team',
          debuff: DebuffTypes.ATK_RED,
        },
        {
          stat: Stats.P_SPD,
          name: `Contra-Time Overture`,
          value: 0.2,
          when: (f, x) => hasFinality && f.luocha_overture && x.ID === team[0]?.cId && !x.SUMMON_ID,
          to: 'team',
          at: 'post',
        },
        {
          stat: Stats.P_ATK,
          name: `Contra-Time Overture`,
          value: 0.3,
          when: (f, x) => hasFinality && f.luocha_overture && x.ID === team[0]?.cId && !x.SUMMON_ID,
          to: 'team',
          at: 'post',
        },
      ],
    }
  },
)
