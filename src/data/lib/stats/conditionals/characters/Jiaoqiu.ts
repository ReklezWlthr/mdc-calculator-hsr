import { effect } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { jiaoqiuText } from './text/Jiaoqiu'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1218',
  'Jiaoqiu',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  jiaoqiuText,
  ({ c, a, talents, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'jq_ult',
        reapplies: true,
        text: `Pyrograph Arcanum`,
        short: talents.ult.title,
        sub: c >= 4 ? 'Ult Vulnerability+, ATK−' : 'Ult Vulnerability+',
        ...talents.ult,
        show: true,
        default: true,
        duration: 3,
        expireTurnStart: true,
        debuff: true,
      },
      {
        type: 'number',
        id: 'ashen_roast',
        reapplies: a.a6,
        reappliesWith: 'jq_ult',
        text: `Ashen Roast Stacks`,
        short: 'Ashen Roast',
        sub: 'Stacks: Vulnerability+',
        ...talents.talent,
        show: true,
        debuff: true,
        duration: 2,
        default: c >= 6 ? 9 : 5,
        min: 0,
        max: c >= 6 ? 9 : 5,
        debuffElement: Element.FIRE,
      },
    ],
    teammate: ['jq_ult', 'ashen_roast'],
    hits: (form) => {
      const burn = {
        name: 'Burn DMG',
        value: [{ scaling: percent(talents.talent, 2) + (c >= 2 ? 3 : 0), multiplier: Stats.ATK }],
        element: Element.FIRE,
        property: TalentProperty.DOT,
        type: TalentType.NONE,
      }
      return {
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, {
            chance: { base: 1, fixed: false },
            sum: true,
          }),
          hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10),
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, {
            chance: { base: percent(talents.ult, 2), fixed: false },
            sum: true,
          }),
        ],
        TALENT_SCALING: form.ashen_roast ? [{ ...burn, sum: true }] : [],
        DOT_SCALING: form.ashen_roast
          ? [
              {
                ...burn,
                overrideIndex: index,
                dotType: DebuffTypes.BURN,
              },
            ]
          : [],
      }
    },
    buffs: [
      {
        stat: StatsObjectKeys.ULT_VUL,
        name: `Pyrograph Arcanum`,
        value: percent(talents.ult, 1),
        when: (f) => f.jq_ult,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.ATK_REDUCTION,
        name: `Eidolon 4`,
        value: 0.15,
        when: (f) => f.jq_ult && c >= 4,
        to: 'team',
        debuff: DebuffTypes.ATK_RED,
      },
      {
        stat: StatsObjectKeys.VULNERABILITY,
        name: `Ashen Roast`,
        value: (f) => percent(talents.talent) + percent(talents.talent, 1) * (f.ashen_roast - 1),
        when: (f) => f.ashen_roast,
        debuff: DebuffTypes.BURN,
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_RED,
        name: `Eidolon 6`,
        value: (f) => 0.03 * f.ashen_roast,
        when: (f) => f.ashen_roast && c >= 6,
      },
      { stat: Stats.ALL_DMG, name: `Eidolon 1`, value: 0.4, when: (f) => f.ashen_roast && c >= 1, to: 'team' },
    ],
    shared: (base, form) => {
      if (form.ashen_roast) {
        base.VULNERABILITY.push({
          name: `Ashen Roast`,
          source: 'Jiaoqiu',
          value: percent(talents.talent) + percent(talents.talent, 1) * (form.ashen_roast - 1),
        })
        if (c >= 6) {
          base.ALL_TYPE_RES_RED.push({
            name: `Eidolon 6`,
            source: 'Self',
            value: 0.03 * form.ashen_roast,
          })
        }
      }
    },
    post: (base) => {
      if (a.a4)
        base.CALLBACK.push(
          effect(
            { id: '1218:kit:a2', label: 'ATK from EHR', source: 'Ascension 4 Passive', kind: 'threshold' },
            (x) => {
              if (x.getValue(Stats.EHR) >= 0.8)
                x[Stats.P_ATK].push({
                  name: `Ascension 4 Passive`,
                  source: 'Self',
                  value: _.min([_.max([x.getValue(Stats.EHR) - 0.8, 0]) / 0.15, 4]) * 0.6,
                })
              return x
            },
          ),
        )
    },
  }),
)
