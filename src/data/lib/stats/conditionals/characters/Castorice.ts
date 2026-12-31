import { splitParts } from '@src/core/utils/split_parts'
import { output } from '@src/domain/stats'
import _ from 'lodash'
import { StatsObjectKeys } from '../../baseConstant'
import { DebuffTypes, Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { defineKit, percent, hitsFor, heal } from '../kit'
import { castoriceText } from './text/Castorice'

const hit = hitsFor(Element.QUANTUM, Stats.HP)

export default defineKit(
  '1407',
  'Castorice',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
    memo_skill: c >= 5 ? 1 : 0,
    memo_talent: c >= 3 ? 1 : 0,
  }),
  castoriceText,
  ({ c, a, level, talents }) => {
    const { memo_talent } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'dead_dragon',
          text: `Enhanced Skill`,
          short: talents.ult.title,
          sub: 'Enhanced Skill',
          ...talents.ult,
          show: true,
          default: true,
          sync: true,
          unique: true,
        },
        {
          type: 'toggle',
          id: 'lost_netherland',
          reapplies: true,
          debuff: true,
          text: `Lost Netherland`,
          short: 'Lost Netherland',
          sub: 'Enemy All-Type RES−',
          ...talents.ult,
          show: true,
          default: true,
        },
        {
          type: 'number',
          id: 'castorice_breath',
          text: `Netherwing Breath Count`,
          short: 'Breath Scorches the Shadow',
          sub: 'Number of Breaths',
          ...splitParts(talents.summon_skill)[1],
          show: true,
          default: 4,
          min: 0,
          max: 6,
          unique: true,
        },
        {
          type: 'number',
          id: 'castorice_talent',
          text: `Talent DMG Bonus Stacks`,
          short: talents.talent.title,
          sub: 'Stacks: DMG+',
          ...talents.talent,
          show: true,
          default: 1,
          min: 0,
          max: 3,
        },
        {
          type: 'toggle',
          id: 'castorice_memo_talent',
          text: `On-Summon DMG Bonus`,
          short: talents.summon_talent_3.title,
          sub: 'DMG+',
          ...talents.summon_talent_3,
          show: true,
          default: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'castorice_a2',
          text: `A2 SPD Bonus`,
          short: talents.a2.title,
          sub: 'SPD+',
          ...talents.a2,
          show: a.a2,
          default: true,
        },
        {
          type: 'number',
          id: 'castorice_a6',
          text: `A6 Claw DMG Bonus`,
          short: talents.a6.title,
          sub: 'Stacks: Breath DMG+',
          ...talents.a6,
          show: a.a6,
          default: 1,
          min: 0,
          max: 6,
        },
        {
          type: 'element',
          id: 'castorice_c1',
          text: `C1 Enemy HP DMG Bonus`,
          short: talents.c1.title,
          sub: 'E1, Enemy HP: DMG+',
          options: [
            { name: '×1 (>80%)', value: '0' },
            { name: '×1.2 (<=80%)', value: '1' },
            { name: '×1.4 (<=50%)', value: '2' },
          ],
          ...talents.c1,
          show: c >= 1,
          default: '0',
        },
      ],
      summon: (x) => ({
        ...x,
        BASE_ATK: x.BASE_ATK,
        BASE_DEF: x.BASE_DEF,
        BASE_SPD: 165,
        ELEMENT: Element.NONE,
        BASE_HP: 34000,
        SUMMON_ID: '1407',
        NAME: 'Netherwing: Pollux',
        MAX_ENERGY: 0,
        [Stats.P_SPD]: [],
        [Stats.SPD]: [],
      }),
      hits: (form) => {
        let c1Mult = 0
        switch (form.castorice_c1) {
          case '1':
            c1Mult = 1.2
            break
          case '2':
            c1Mult = 1.4
            break
        }
        const skillRows = form.dead_dragon
          ? [
              hit(TalentType.SKILL, 'AoE - Castorice', percent(talents.skill, 1), 20, {
                joint: 'Netherwing: Pollux',
                sum: true,
                ofOriginal: c1Mult || 1,
              }),
              hit(TalentType.SERVANT, 'AoE - Netherwing', percent(talents.skill), 0, {
                property: TalentProperty.SERVANT,
                joint: 'Netherwing: Pollux',
                sum: true,
                useOwnerStats: true,
                ofOriginal: c1Mult || 1,
              }),
            ]
          : [
              hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, { sum: true }),
              hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10),
            ]
        const breath1 = percent(talents.summon_skill, 1)
        const breath2 = percent(talents.summon_skill, 2)
        const breath3 = percent(talents.summon_skill, 3)
        const totalScaling = _.map(Array(form.castorice_breath), (_v, i) => {
          switch (i) {
            case 0:
              return { scaling: breath1, multiplier: Stats.HP }
            case 1:
              return { scaling: breath2, multiplier: Stats.HP }
            default:
              return { scaling: breath3, multiplier: Stats.HP }
          }
        })
        const sumScaling = _.sumBy(totalScaling, (item) => item.scaling)
        const memoSkillRows = [
          hit(TalentType.SERVANT, 'Claw DMG', percent(talents.summon_skill), 10, {
            property: TalentProperty.SERVANT,
            sum: false,
            useOwnerStats: true,
            bonus: form.castorice_a6 ? 0.3 * form.castorice_a6 : 0,
            ofOriginal: c1Mult || 1,
          }),
          hit(TalentType.SERVANT, 'Total Breath DMG', totalScaling, 10, {
            property: TalentProperty.SERVANT,
            sum: true,
            useOwnerStats: true,
            bonusSplit: a.a6 ? _.map(Array(form.castorice_breath), (_v, i) => 0.3 * (i + 1)) : [],
            ofOriginal: c1Mult || 1,
            hitSplit: _.map(Array(form.castorice_breath), (_v, i) => {
              switch (i) {
                case 0:
                  return breath1 / sumScaling
                case 1:
                  return breath2 / sumScaling
                default:
                  return breath3 / sumScaling
              }
            }),
          }),
        ]
        const memoTalentRows = [
          hit(
            TalentType.SERVANT,
            'Total Single Target DMG',
            [{ scaling: percent(talents.summon_talent), multiplier: Stats.HP, hits: c >= 6 ? 9 : 6 }],
            24,
            {
              ofOriginal: c1Mult || 1,
              property: TalentProperty.SERVANT,
              sum: true,
              useOwnerStats: true,
              bonus: form.castorice_a6 ? 0.3 * form.castorice_a6 : 0,
            },
          ),
          hit(TalentType.SERVANT, 'Bounce DMG', percent(talents.summon_talent), 4, {
            property: TalentProperty.SERVANT,
            useOwnerStats: true,
            bonus: form.castorice_a6 ? 0.3 * form.castorice_a6 : 0,
            ofOriginal: c1Mult || 1,
          }),
          heal('Healing', [{ scaling: calcScaling(0.03, 0.006, memo_talent, 'linear'), multiplier: Stats.HP }], {
            flat: calcScaling(400, 80, memo_talent, 'linear'),
          }),
        ]
        return {
          BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
          ULT_SCALING: [],
          TALENT_SCALING: [],
          TECHNIQUE_SCALING: [],
          SKILL_SCALING: _.map(skillRows, (row) => ({ ...row, spendsSp: false })),
          MEMO_SKILL_SCALING: memoSkillRows,
          MEMO_TALENT_SCALING: memoTalentRows,
        }
      },
      buffs: [
        {
          stat: Stats.ALL_DMG,
          name: `Talent`,
          value: (f) => percent(talents.talent) * f.castorice_talent,
          when: (f) => f.castorice_talent,
          memo: true,
        },
        {
          stat: Stats.ALL_DMG,
          name: `Memosprite Talent`,
          value: 0.1,
          when: (f) => f.castorice_memo_talent,
          to: 'team',
          memo: true,
          from: 'Pollux',
        },
        { stat: StatsObjectKeys.QUANTUM_RES_PEN, name: `Eidolon 6`, value: 0.2, when: () => c >= 6, memo: true },
        {
          stat: Stats.P_SPD,
          name: `Ascension 2 Passive`,
          value: 0.4,
          when: (f) => f.castorice_a2,
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Lost Netherland`,
          value: percent(talents.talent),
          when: (f) => f.lost_netherland,
          to: 'team',
          memo: true,
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.I_HEAL,
          name: `Eidolon 4`,
          value: 0.2,
          when: () => c >= 4,
          to: 'team',
          memo: true,
        },
        { flag: StatsObjectKeys.SKILL_ALT, when: (f) => f.dead_dragon },
        { flag: StatsObjectKeys.COUNTDOWN, set: 100, when: () => true },
      ],
      post: (base) => {
        // Clear Bonus HP for Netherwing, after every Max HP buff is in
        base.CALLBACK.push(
          output(function (x) {
            if (x.SUMMON_STATS) {
              x.SUMMON_STATS[Stats.HP] = []
              x.SUMMON_STATS[Stats.P_HP] = []
              x.SUMMON_STATS.X_HP = []
            }

            return x
          }),
        )
      },
    }
  },
)
