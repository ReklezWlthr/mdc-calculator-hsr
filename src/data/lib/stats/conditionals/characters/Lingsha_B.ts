import { effect } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent } from '../kit'
import { lingshaBText } from './text/Lingsha_B'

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
  lingshaBText,
  ({ c, a, talents }) => ({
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
        id: 'lingsha_c2',
        text: `E2 Break Effect Bonus`,
        short: talents.c2.title,
        sub: 'E2: Break Effect+',
        ...talents.c2,
        show: c >= 2,
        default: true,
        duration: 3,
      },
    ],
    teammate: ['befog'],
    hits: () => {
      const talentBase = percent(talents.talent)
      const c6Scaling =
        c >= 6
          ? [
              {
                name: 'Max Single Target DMG',
                value: [
                  { scaling: talentBase, hits: 2, multiplier: Stats.ATK },
                  { scaling: 0.5, hits: 4, multiplier: Stats.ATK },
                ],
                element: Element.FIRE,
                property: TalentProperty.FUA,
                type: TalentType.TALENT,
                break: 30,
                sum: true,
                summon: true,
              },
              {
                name: 'AoE',
                value: [{ scaling: talentBase, multiplier: Stats.ATK }],
                element: Element.FIRE,
                property: TalentProperty.FUA,
                type: TalentType.TALENT,
                break: 10,
                summon: true,
              },
              {
                name: 'E6 Extra Hit',
                value: [{ scaling: 0.5, multiplier: Stats.ATK }],
                element: Element.FIRE,
                property: TalentProperty.FUA,
                type: TalentType.TALENT,
                break: 5,
                summon: true,
              },
            ]
          : [
              {
                name: 'Max Single Target DMG',
                value: [{ scaling: talentBase, hits: 2, multiplier: Stats.ATK }],
                element: Element.FIRE,
                property: TalentProperty.FUA,
                type: TalentType.TALENT,
                break: 10,
                sum: true,
                summon: true,
              },
              {
                name: 'AoE',
                value: [{ scaling: talentBase, multiplier: Stats.ATK }],
                element: Element.FIRE,
                property: TalentProperty.FUA,
                type: TalentType.TALENT,
                break: 10,
                summon: true,
              },
            ]
      const c4Scaling =
        c >= 4
          ? [
              {
                name: 'E4 Healing',
                value: [{ scaling: 0.4, multiplier: Stats.ATK }],
                element: TalentProperty.HEAL,
                property: TalentProperty.HEAL,
                type: TalentType.TALENT,
              },
            ]
          : []
      return {
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'AoE', percent(talents.skill), 10, { sum: true }),
          {
            name: 'Healing',
            value: [{ scaling: percent(talents.skill, 1), multiplier: Stats.ATK }],
            flat: flat(talents.skill, 2),
            element: TalentProperty.HEAL,
            property: TalentProperty.HEAL,
            type: TalentType.SKILL,
          },
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'AoE', percent(talents.ult, 1), 20, { sum: true }),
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
          ...c6Scaling,
          {
            name: 'Healing',
            value: [{ scaling: percent(talents.talent, 1), multiplier: Stats.ATK }],
            flat: flat(talents.talent, 2),
            element: TalentProperty.HEAL,
            property: TalentProperty.HEAL,
            type: TalentType.TALENT,
          },
          ...c4Scaling,
        ],
      }
    },
    buffs: [
      {
        stat: StatsObjectKeys.BREAK_VUL,
        name: 'Befog',
        value: percent(talents.ult),
        when: (f) => f.befog,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.BE,
        name: 'Eidolon 2',
        value: 0.4,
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
      { stat: StatsObjectKeys.BREAK_EFF, name: 'Eidolon 1', value: 0.5, when: () => c >= 1 },
      {
        stat: StatsObjectKeys.DEF_REDUCTION,
        name: 'Eidolon 1',
        value: 0.2,
        when: (_f, _x, { broken }) => c >= 1 && broken,
        debuff: DebuffTypes.DEF_RED,
        to: 'team',
      },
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
  }),
)
