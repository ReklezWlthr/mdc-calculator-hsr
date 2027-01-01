import { addDebuff, findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { StatsObjectKeys } from '../../baseConstant'
import { Element, PathType, Stats, TalentProperty, TalentType, GlobalModifiers } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { effect } from '@src/domain/stats'
import { defineKit, percent, hitsFor } from '../kit'
import { evernightText } from './text/Evernight'

const hit = hitsFor(Element.ICE, Stats.HP)

// Eidolon 1 by the number of enemies on the field
const e1Bonus = (globalMod: GlobalModifiers) => {
  const count = Number(globalMod.enemy_count)
  return count === 0 ? 0 : ([0.5, 0.3, 0.25][count - 1] ?? 0.2)
}

export default defineKit(
  '1413',
  'Evernight',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
    memo_skill: c >= 5 ? 1 : 0,
    memo_talent: c >= 3 ? 1 : 0,
  }),
  evernightText,
  ({ c, a, talents, team, index }) => {
    const remembranceCount = _.filter(team, (m) => findCharacter(m.cId)?.path === PathType.REMEMBRANCE).length
    let skillCritDmg = 0
    switch (remembranceCount) {
      case 1:
        skillCritDmg = 0.05
        break
      case 2:
        skillCritDmg = 0.15
        break
      case 3:
        skillCritDmg = 0.5
        break
      case 4:
        skillCritDmg = 0.65
        break
    }
    return {
      content: [
        {
          type: 'number',
          id: 'memoria',
          text: `Memoria`,
          short: 'Memoria',
          sub: 'Stacks: Evey DMG+, SPD+',
          ...talents.talent,
          show: true,
          default: 16,
          min: 0,
        },
        {
          type: 'toggle',
          id: 'evernight_skill',
          text: `Memosprite CRIT DMG Bonus`,
          short: talents.skill.title,
          sub: 'Memosprite CDMG+',
          ...talents.skill,
          show: true,
          default: true,
          duration: 2,
          expireTurnStart: true,
        },
        {
          type: 'toggle',
          id: 'darkest_riddle',
          text: `Darkest Riddle`,
          short: 'Darkest Riddle',
          sub: 'DMG+, Vulnerability+',
          ...talents.ult,
          show: true,
          default: true,
        },
        {
          type: 'toggle',
          id: 'evernight_talent',
          text: `Talent CRIT DMG Bonus`,
          short: talents.talent.title,
          sub: 'CDMG+',
          ...talents.talent,
          show: true,
          default: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'evernight_a2',
          text: `A2 CRIT DMG Bonus`,
          short: talents.a2.title,
          sub: 'CDMG+',
          ...talents.a2,
          show: a.a2,
          default: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'evernight_s_talent',
          text: `Memosprite Talent DMG Bonus`,
          short: talents.summon_talent.title,
          sub: 'DMG+',
          ...talents.summon_talent,
          show: true,
          default: true,
        },
        {
          type: 'toggle',
          id: 'evernight_s3_talent',
          text: `Memosprite Talent SPD Bonus`,
          short: talents.summon_talent_3.title,
          sub: 'SPD+',
          ...talents.summon_talent_3,
          show: true,
          default: true,
        },
      ],
      teammate: ['evernight_skill', 'darkest_riddle'],
      summon: (x) => ({
        ...x,
        BASE_ATK: x.BASE_ATK,
        BASE_DEF: x.BASE_DEF,
        BASE_SPD: 160,
        ELEMENT: Element.NONE,
        BASE_HP: x.BASE_HP * 0.5,
        [Stats.HP]: _.map(x[Stats.HP], (item) => ({ ...item, value: item.value * 0.5 })),
        [Stats.P_HP]: x[Stats.P_HP],
        [Stats.P_SPD]: [],
        [Stats.SPD]: [],
        SUMMON_ID: '1413',
        NAME: 'Evey',
        MAX_ENERGY: 0,
      }),
      hits: (form) => ({
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [],
        ULT_SCALING: [
          hit(TalentType.SERVANT, 'AoE', percent(talents.ult), 20, { property: TalentProperty.SERVANT, sum: true }),
        ],
        TECHNIQUE_SCALING: [],
        MEMO_SKILL_SCALING:
          form.memoria >= 16
            ? [
                hit(TalentType.SERVANT, 'Main Target', percent(talents.summon_skill_alt) * form.memoria, 30, {
                  property: TalentProperty.SERVANT,
                  sum: true,
                }),
                hit(TalentType.SERVANT, 'Others', percent(talents.summon_skill_alt, 1) * form.memoria, 20, {
                  property: TalentProperty.SERVANT,
                }),
              ]
            : [
                hit(
                  TalentType.SERVANT,
                  'Single Target',
                  percent(talents.summon_skill) + _.floor((form.memoria || 0) / 4) * percent(talents.summon_skill, 1),
                  10,
                  { property: TalentProperty.SERVANT, sum: true, hitSplit: [0.1, 0.1, 0.1, 0.1, 0.1, 0.5] },
                ),
              ],
      }),
      buffs: [
        {
          stat: StatsObjectKeys.SUMMON_MULT,
          original: true,
          name: `Eidolon 1`,
          value: (_f, _x, { globalMod }) => e1Bonus(globalMod),
          when: (_f, _x, { globalMod }) => c >= 1 && e1Bonus(globalMod),
          to: 'team',
        },
        {
          stat: Stats.ALL_DMG,
          name: `Darkest Riddle`,
          value: percent(talents.ult, 2),
          when: (f) => f.darkest_riddle,
          memo: true,
        },
        { stat: Stats.CRIT_DMG, name: `Eidolon 2`, value: 0.4, when: () => c >= 2, memo: true },
        { stat: Stats.CRIT_DMG, name: `Ascension 2 Passive`, value: 0.15, when: (f) => f.evernight_a2, memo: true },
        {
          stat: Stats.CRIT_DMG,
          name: `Talent`,
          value: percent(talents.talent),
          when: (f) => f.evernight_talent,
          memo: true,
        },
        {
          stat: Stats.ALL_DMG,
          name: `Memosprite Talent`,
          value: percent(talents.summon_talent),
          when: (f) => f.evernight_s_talent,
          memo: true,
          from: 'Evey',
        },
        {
          stat: Stats.P_SPD,
          name: `Memosprite Talent`,
          value: (f) => 0.1 * (_.min([f.memoria || 0, 40]) * 0.01),
          when: (f) => f.evernight_s3_talent,
          from: 'Evey',
        },
        { stat: Stats.CRIT_RATE, name: `Ascension 2 Passive`, value: 0.35, when: () => a.a2, memo: true },
        { stat: StatsObjectKeys.BREAK_EFF, name: `Eidolon 4`, value: 0.5, when: () => c >= 4, to: 'memo' },
        // allies' memosprites
        {
          stat: StatsObjectKeys.BREAK_EFF,
          name: `Eidolon 4`,
          value: 0.25,
          when: (_f, x) => c >= 4 && x.SUMMON_ID,
          to: 'others',
        },
        {
          stat: StatsObjectKeys.AGGRO,
          name: `Memosprite Talent`,
          value: 3,
          when: () => true,
          to: 'memo',
          from: 'Evey',
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Eidolon 6`,
          value: 0.2,
          when: () => c >= 6,
          to: 'team',
          memo: true,
        },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Darkest Riddle`,
          value: percent(talents.ult, 1),
          when: (f) => f.darkest_riddle,
          to: 'team',
          memo: true,
          debuff: DebuffTypes.OTHER,
        },
        { flag: StatsObjectKeys.MEMO_SKILL_ALT, when: (f) => f.memoria >= 16 },
      ],
      post: (x, form, _2, _3, allForm, globalCallback) => {
        if (x.SUMMON_STATS) {
          globalCallback.push(
            effect(
              {
                id: '1413:kit:skill',
                reads: ['cyrene_evernight'],
                label: 'Memosprite CRIT DMG from own CRIT DMG',
                source: a.a6 ? 'Skill, Ascension 6 Passive' : 'Skill',
                kind: 'snapshot',
                weight: 99,
              },
              function (b, d, w, all) {
                const index = _.findIndex(team, (item) => item?.cId === '1413')

                if (form.evernight_skill) {
                  const cyreneIndex = _.findIndex(team, (item) => item?.cId === '1415')
                  const cyreneBoost = allForm[cyreneIndex]?.cyrene_evernight
                  const b = all[index].getValue(Stats.CRIT_DMG) || 0
                  const multiplier =
                    percent(talents.skill) +
                    (cyreneBoost ? calcScaling(0.06, 0.012, all[cyreneIndex].CYRENE_SKILL_LEVEL || 1, 'linear') : 0)
                  _.forEach(all, (t) => {
                    if (t.SUMMON_STATS) {
                      t.SUMMON_STATS.X_CRIT_DMG.push({
                        name: `Skill`,
                        source: 'Evernight',
                        value: b * multiplier,
                        multiplier,
                        base: toPercentage(b),
                      })
                      if (a.a6) {
                        t.SUMMON_STATS[Stats.CRIT_DMG].push({
                          name: `Ascension 6 Passive`,
                          source: 'Evernight',
                          value: skillCritDmg,
                        })
                      }
                    }
                  })
                }

                return all
              },
            ),
          )
        }
      },
    }
  },
)
