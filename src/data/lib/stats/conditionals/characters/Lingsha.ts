import { effect } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent } from '../kit'
import { lingshaText } from './text/Lingsha'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1222',
  'Lingsha',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  lingshaText,
  ({ c, a, level, talents }) => {
    const { skill } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'befog',
          text: `Befog`,
          short: 'Befog',
          sub: 'Break Vulnerability+',
          ...talents.ult,
          show: true,
          default: true,
          debuff: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'lingsha_ult',
          text: `Ult Break Effect Bonus`,
          short: 'Break Effect Boost',
          sub: 'Break Effect+',
          ...talents.ult,
          show: true,
          default: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'lingsha_c2',
          text: `E2 Break DMG Bonus`,
          short: talents.c2.title,
          sub: 'E2: Break DMG+',
          ...talents.c2,
          show: c >= 2,
          default: true,
          duration: 3,
        },
      ],
      teammate: ['befog', 'lingsha_ult'],
      hits: (_f, { globalMod }) => ({
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [
          globalMod.finality
            ? {
                name: 'AoE',
                value: [],
                multiplier: percent(talents.skill, 3),
                element: Element.FIRE,
                property: TalentProperty.BREAK,
                type: TalentType.SKILL,
                break: 10,
                sum: true,
                contra: true,
              }
            : {
                name: 'AoE',
                value: [{ scaling: percent(talents.skill), multiplier: Stats.ATK }],
                element: Element.FIRE,
                property: TalentProperty.NORMAL,
                type: TalentType.SKILL,
                break: 10,
                sum: true,
              },
          {
            name: 'Healing',
            value: [{ scaling: percent(talents.skill, 1), multiplier: Stats.ATK }],
            flat: calcScaling(105, 63, skill, 'flat'),
            element: TalentProperty.HEAL,
            property: TalentProperty.HEAL,
            type: TalentType.SKILL,
          },
        ],
        ULT_SCALING: [
          globalMod.finality
            ? {
                name: 'AoE',
                value: [],
                multiplier: percent(talents.ult, 5),
                element: Element.FIRE,
                property: TalentProperty.BREAK,
                type: TalentType.ULT,
                break: 20,
                sum: true,
                contra: true,
              }
            : {
                name: 'AoE',
                value: [{ scaling: percent(talents.ult, 1), multiplier: Stats.ATK }],
                element: Element.FIRE,
                property: TalentProperty.NORMAL,
                type: TalentType.ULT,
                break: 20,
                sum: true,
              },
          {
            name: 'Healing',
            value: [{ scaling: percent(talents.ult, 2), multiplier: Stats.ATK }],
            flat: flat(talents.ult, 3),
            element: TalentProperty.HEAL,
            property: TalentProperty.HEAL,
            type: TalentType.SKILL,
          },
        ],
        TALENT_SCALING: [
          ...(globalMod.finality
            ? [
                {
                  name: 'Max Single Target DMG',
                  value: [],
                  multiplier: percent(talents.talent, 3) * 2,
                  contraToughness: 10,
                  element: Element.FIRE,
                  property: TalentProperty.BREAK,
                  type: TalentType.TALENT,
                  break: 20,
                  sum: true,
                  summon: true,
                  contra: true,
                  isFua: true,
                },
                {
                  name: 'AoE',
                  value: [],
                  multiplier: percent(talents.talent, 3),
                  element: Element.FIRE,
                  property: TalentProperty.BREAK,
                  type: TalentType.TALENT,
                  break: 10,
                  summon: true,
                  contra: true,
                  isFua: true,
                },
              ]
            : [
                {
                  name: 'Max Single Target DMG',
                  value: [{ scaling: percent(talents.talent), hits: 2, multiplier: Stats.ATK }],
                  element: Element.FIRE,
                  property: TalentProperty.FUA,
                  type: TalentType.TALENT,
                  break: 20,
                  sum: true,
                  summon: true,
                },
                {
                  name: 'AoE',
                  value: [{ scaling: percent(talents.talent), multiplier: Stats.ATK }],
                  element: Element.FIRE,
                  property: TalentProperty.FUA,
                  type: TalentType.TALENT,
                  break: 10,
                  summon: true,
                },
              ]),
          ...(c >= 6
            ? [
                {
                  name: 'E6 Extra Hits',
                  value: [{ scaling: 0.5, hits: 4, multiplier: Stats.ATK }],
                  element: Element.FIRE,
                  property: TalentProperty.FUA,
                  type: TalentType.TALENT,
                  break: 20,
                  summon: true,
                  sum: true,
                },
              ]
            : []),
          {
            name: 'Healing',
            value: [{ scaling: percent(talents.talent, 1), multiplier: Stats.ATK }],
            flat: flat(talents.talent, 2),
            element: TalentProperty.HEAL,
            property: TalentProperty.HEAL,
            type: TalentType.TALENT,
          },
          ...(c >= 4
            ? [
                {
                  name: 'E4 Healing',
                  value: [{ scaling: 0.4, multiplier: Stats.ATK }],
                  element: TalentProperty.HEAL,
                  property: TalentProperty.HEAL,
                  type: TalentType.TALENT,
                },
              ]
            : []),
          ...(globalMod.finality && a.a4
            ? [
                {
                  name: 'A4 Finality Healing',
                  value: [{ scaling: 0.04, multiplier: Stats.ATK }],
                  flat: 120,
                  element: TalentProperty.HEAL,
                  property: TalentProperty.HEAL,
                  type: TalentType.NONE,
                },
              ]
            : []),
        ],
      }),
      buffs: [
        {
          stat: Stats.BE,
          name: 'Ultimate',
          value: percent(talents.ult, 4),
          when: (f) => f.lingsha_ult,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.BREAK_VUL,
          name: 'Befog',
          value: percent(talents.ult),
          when: (f) => f.befog,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.BREAK_DMG,
          name: 'Eidolon 2',
          value: 0.2,
          when: (f) => f.lingsha_c2,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_RED,
          name: 'Eidolon 6',
          value: 0.2,
          when: () => c >= 6,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: Stats.CRIT_RATE,
          name: 'Ascension 6 Passive',
          value: 0.5,
          when: () => a.a6,
        },
        {
          stat: Stats.CRIT_DMG,
          name: 'Ascension 6 Passive',
          value: 1,
          when: () => a.a6,
        },
        { stat: StatsObjectKeys.BREAK_EFF, name: 'Eidolon 1', value: 0.5, when: () => c >= 1 },
        {
          stat: StatsObjectKeys.DEF_REDUCTION,
          name: 'Eidolon 1',
          value: 0.2,
          when: (_f, _x, { broken }) => c >= 1 && broken,
          debuff: DebuffTypes.DEF_RED,
          to: 'team',
        },
        { flag: StatsObjectKeys.CONTRA_MODE, set: 'break', when: (_f, _x, { globalMod }) => globalMod.finality },
        { flag: StatsObjectKeys.CONTRA_BREAK_OVERRIDE, when: (_f, _x, { globalMod }) => globalMod.finality },
        { flag: StatsObjectKeys.CONTRA_BREAK_STATE, when: (_f, _x, { globalMod }) => globalMod.finality },
      ],
      post: (base) => {
        if (a.a2) {
          base.CALLBACK.push(
            effect(
              {
                id: '1222:kit:a2',
                label: 'ATK and Healing from Break Effect',
                source: 'Ascension 2 Passive',
                kind: 'threshold',
              },
              (x) => {
                x[Stats.P_ATK].push({
                  name: `Ascension 2 Passive`,
                  source: 'Self',
                  value: _.min([x.getValue(Stats.BE) * 0.25, 0.5]),
                })
                x[Stats.HEAL].push({
                  name: `Ascension 2 Passive`,
                  source: 'Self',
                  value: _.min([x.getValue(Stats.BE) * 0.1, 0.2]),
                  base: toPercentage(_.min([x.getValue(Stats.BE), 2])),
                  multiplier: 0.1,
                })
                return x
              },
            ),
          )
        }
      },
    }
  },
)
