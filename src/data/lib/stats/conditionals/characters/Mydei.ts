import { StatsObjectKeys } from '../../baseConstant'
import { effect, ordered } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { defineKit, percent } from '../kit'
import { mydeiText } from './text/Mydei'

export default defineKit(
  '1404',
  'Mydei',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  mydeiText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'vendetta',
        unique: true,
        text: `Vendetta`,
        short: 'Vendetta',
        sub: 'Max HP+, Enhanced Skill',
        ...talents.talent,
        show: true,
        default: true,
      },
    ],
    hits: (form) => ({
      BASIC_SCALING: [
        {
          name: 'Single Target',
          value: [{ scaling: percent(talents.normal), multiplier: Stats.HP }],
          element: Element.IMAGINARY,
          property: TalentProperty.NORMAL,
          type: TalentType.BA,
          break: 10,
          sum: true,
        },
      ],
      ULT_SCALING: [
        {
          name: 'Activation Healing',
          value: [{ scaling: percent(talents.ult, 2), multiplier: Stats.HP }],
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.NONE,
        },
        {
          name: 'Single Target',
          value: [{ scaling: percent(talents.ult), multiplier: Stats.HP }],
          element: Element.IMAGINARY,
          property: TalentProperty.NORMAL,
          type: TalentType.ULT,
          break: 20,
          sum: true,
        },
        {
          name: 'Adjacent',
          value: [{ scaling: percent(talents.ult, 1), multiplier: Stats.HP }],
          element: Element.IMAGINARY,
          property: TalentProperty.NORMAL,
          type: TalentType.ULT,
          break: 20,
        },
      ],
      TALENT_SCALING: [
        {
          name: 'Activation Healing',
          value: [{ scaling: percent(talents.talent), multiplier: Stats.HP }],
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.NONE,
        },
        {
          name: 'Revive Healing',
          value: [{ scaling: 0.5, multiplier: Stats.HP }],
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.NONE,
        },
        ...(form.vendetta && c >= 4
          ? [
              {
                name: 'On-Attacked Healing',
                value: [{ scaling: 0.1, multiplier: Stats.HP }],
                element: TalentProperty.HEAL,
                property: TalentProperty.HEAL,
                type: TalentType.NONE,
              },
            ]
          : []),
      ],
      TECHNIQUE_SCALING: [
        {
          name: 'AoE',
          value: [{ scaling: 0.8, multiplier: Stats.HP }],
          element: Element.IMAGINARY,
          property: TalentProperty.NORMAL,
          type: TalentType.TECH,
          sum: true,
        },
      ],
      SKILL_SCALING: form.vendetta
        ? [
            {
              name: 'Single Target',
              value: [{ scaling: percent(talents.skill_alt), multiplier: Stats.HP }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.SKILL,
              break: 20,
              sum: true,
              spendsSp: false,
            },
            {
              name: 'Adjacent',
              value: [{ scaling: percent(talents.skill_alt, 1), multiplier: Stats.HP }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.SKILL,
              break: 10,
            },
          ]
        : [
            {
              name: 'Single Target',
              value: [{ scaling: percent(talents.skill), multiplier: Stats.HP }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.SKILL,
              break: 20,
              sum: true,
              spendsSp: false,
            },
            {
              name: 'Adjacent',
              value: [{ scaling: percent(talents.skill, 1), multiplier: Stats.HP }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.SKILL,
              break: 10,
            },
          ],
      MEMO_SKILL_SCALING: form.vendetta
        ? c >= 1
          ? [
              {
                name: 'AoE',
                value: [{ scaling: percent(talents.summon_skill) + 0.3, multiplier: Stats.HP }],
                element: Element.IMAGINARY,
                property: TalentProperty.NORMAL,
                type: TalentType.SKILL,
                break: 20,
                hitSplit: [0.5, 0.5],
                sum: true,
              },
            ]
          : [
              {
                name: 'Single Target',
                value: [{ scaling: percent(talents.summon_skill), multiplier: Stats.HP }],
                element: Element.IMAGINARY,
                property: TalentProperty.NORMAL,
                type: TalentType.SKILL,
                break: 20,
                hitSplit: [0.5, 0.5],
                sum: true,
              },
              {
                name: 'Adjacent',
                value: [{ scaling: percent(talents.summon_skill, 1), multiplier: Stats.HP }],
                element: Element.IMAGINARY,
                property: TalentProperty.NORMAL,
                type: TalentType.SKILL,
                hitSplit: [0.5, 0.5],
                break: 10,
              },
            ]
        : [],
    }),
    buffs: [
      { flag: StatsObjectKeys.SKILL_ALT, when: (f) => f.vendetta },
      { stat: StatsObjectKeys.DEF_PEN, name: 'Eidolon 2', value: 0.15, when: (f) => f.vendetta && c >= 2 },
      { stat: Stats.CRIT_DMG, name: 'Eidolon 4', value: 0.3, when: (f) => f.vendetta && c >= 4 },
    ],
    post: (base, form) => {
      // worked out when the battle starts, from the HP he starts with, so it is not an effect with a place in the order
      if (a.a6) {
        base.CALLBACK.push(
          ordered(999, (x) => {
            x[Stats.CRIT_RATE].push({
              name: 'Ascension 6 Passive',
              source: 'Self',
              value: _.min([(_.max([x.getStartHP() - 4000, 0]) / 100) * 0.012, 0.48]),
              base: `${_.min([_.max([x.getStartHP() - 4000, 0]), 4000]).toFixed(2)} ÷ 100`,
              multiplier: 0.012,
            })
            x.I_HEAL.push({
              name: 'Talent',
              source: 'Self',
              value: _.min([(_.max([x.getStartHP() - 4000, 0]) / 100) * 0.0075, 0.3]),
              base: `${_.min([_.max([x.getStartHP() - 4000, 0]), 4000]).toFixed(2)} ÷ 100`,
              multiplier: 0.0075,
            })
            return x
          }),
        )
      }
      if (form.vendetta) {
        base.CALLBACK.push(
          effect(
            {
              id: '1404:kit:vendetta',
              label: 'Max HP from HP',
              source: 'Talent',
              kind: 'aura',
              weight: -2,
            },
            function (x, _d, _w, _all) {
              x.X_HP.push({
                name: 'Vendetta',
                source: 'Self',
                value: x.getHP(true) * 0.5,
                base: x.getHP(true),
                multiplier: 0.5,
              })
              x.BASE_DEF = 0
              x.BASE_DEF_L = 0
              x.BASE_DEF_C = 0
              x[Stats.DEF] = []
              x[Stats.P_DEF] = []
              return x
            },
          ),
        )
      }
    },
  }),
)
