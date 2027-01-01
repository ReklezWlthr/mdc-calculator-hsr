import _ from 'lodash'
import { StatsObjectKeys } from '../../baseConstant'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { effect } from '@src/domain/stats'
import { defineKit, percent, hitsFor } from '../kit'
import { robinSPText } from './text/RobinSP'

const hit = hitsFor(Element.WIND, Stats.HP)

export default defineKit(
  '1512',
  'Robin • Summeretto',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
    memo_skill: c >= 5 ? 1 : 0,
    memo_talent: c >= 3 ? 1 : 0,
  }),
  robinSPText,
  ({ c, a, talents, index }) => {
    return {
      content: [
        {
          type: 'number',
          id: 'vibes',
          text: `Vibes`,
          short: 'Vibes',
          sub: 'Stacks: Buffs+',
          ...talents.talent,
          show: true,
          default: 12,
          min: 0,
          max: c >= 2 ? 70 : 50,
        },
        {
          type: 'toggle',
          id: 'fever',
          text: `Fever`,
          short: 'Fever',
          sub: 'DMG+, DEF PEN+',
          ...talents.talent,
          show: true,
          default: true,
        },
        {
          type: 'toggle',
          id: 'robin_sp_tech',
          text: `Technique DMG Bonus`,
          short: talents.technique.title,
          sub: 'DMG+',
          ...talents.technique,
          show: true,
          default: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'robin_sp_a2',
          text: `A2 ATK or CRIT DMG Bonus`,
          short: talents.a2.title,
          sub: 'ATK+ or CDMG+',
          ...talents.a2,
          show: a.a2,
          default: true,
          duration: 2,
        },
        {
          type: 'number',
          id: 'robin_sp_c1',
          unique: true,
          text: `E1 Non-True DMG Tally`,
          short: 'Non-True DMG Tally',
          sub: 'E1: True DMG tally',
          ...talents.c1,
          show: c >= 1,
          default: 10000,
          min: 0,
        },
      ],
      teammate: ['vibes', 'fever', 'robin_sp_tech'],
      ally: ['robin_sp_a2'],
      summon: (x) => ({
        ...x,
        BASE_ATK: x.BASE_ATK,
        BASE_DEF: x.BASE_DEF,
        BASE_SPD: 1.8 * x.BASE_SPD,
        ELEMENT: Element.NONE,
        BASE_HP: x.BASE_HP * 0.7,
        [Stats.HP]: _.map(x[Stats.HP], (item) => ({ ...item, value: item.value * 0.7 })),
        [Stats.P_HP]: x[Stats.P_HP],
        [Stats.P_SPD]: x[Stats.P_SPD],
        [Stats.SPD]: _.map(x[Stats.SPD], (item) => ({ ...item, value: item.value * 1.8 })),
        SUMMON_ID: '1512',
        NAME: 'Summer Songbirds',
        MAX_ENERGY: 0,
      }),
      hits: (form) => ({
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [],
        MEMO_SKILL_SCALING: [
          hit(TalentType.SERVANT, 'AoE', percent(talents.summon_skill), 10, {
            multiplier: c >= 6 ? 2 : 1,
            property: TalentProperty.SERVANT,
            sum: true,
          }),
          ...(form.robin_sp_c1
            ? [
                hit(TalentType.NONE, 'E1 True DMG', [], 0, {
                  flat: form.robin_sp_c1,
                  multiplier: 0.11 + 0.001 * form.vibes || 0,
                  element: Element.NONE,
                  property: TalentProperty.TRUE,
                  sum: true,
                  trueRaw: true,
                }),
              ]
            : []),
        ],
        ULT_SCALING: [],
        TECHNIQUE_SCALING: [],
      }),
      buffs: [
        { stat: Stats.CRIT_RATE, name: `Ascension 6 Passive`, value: 0.5, when: () => a.a6, memo: true },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Memosprite Passive`,
          value: (f) =>
            f.vibes >= 12
              ? percent(talents.summon_talent, 4)
              : f.vibes >= 6
                ? percent(talents.summon_talent, 3)
                : percent(talents.summon_talent, 2),
          when: () => true,
          to: 'team',
          memo: true,
          from: 'Summer Songbirds',
        },
        {
          stat: Stats.P_SPD,
          name: `Eidolon 4`,
          value: (f) => ({ value: 0.2 + (0.005 * f.vibes || 0), flat: '20%', base: f.vibes || 0, multiplier: 0.005 }),
          when: () => c >= 4,
          to: 'memo',
        },
        {
          stat: Stats.ALL_DMG,
          name: `Memosprite Passive`,
          value: (f) => ({
            value: percent(talents.summon_talent) + (percent(talents.summon_talent, 1) * f.vibes || 0),
            flat: toPercentage(percent(talents.summon_talent)),
            multiplier: percent(talents.summon_talent, 1),
            base: f.vibes || 0,
          }),
          when: (f) => f.fever,
          memo: true,
          from: 'Summer Songbirds',
        },
        {
          stat: Stats.ALL_DMG,
          name: `Technique`,
          value: 0.3,
          when: (f) => f.robin_sp_tech,
          to: 'team',
          memo: true,
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Eidolon 2`,
          value: 0.18,
          when: () => c >= 2,
          to: 'team',
          memo: true,
        },
        { flag: StatsObjectKeys.COUNTDOWN, set: 140, when: () => true, debuff: DebuffTypes.OTHER },
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: `Talent`,
          value: (f) => ({
            value: percent(talents.talent) + (0.005 * f.vibes || 0),
            base: f.vibes || 0,
            multiplier: 0.005,
            flat: toPercentage(percent(talents.talent)),
          }),
          when: (f) => f.fever,
          to: 'team',
          memo: true,
        },
      ],
      post: (x, form, _2, _3, allForm, globalCallback) => {
        if (x.SUMMON_STATS) {
          globalCallback.push(
            effect(
              {
                id: '1512:kit:vibes',
                reads: ['vibes'],
                label: 'Team ATK from own Max HP, or CRIT DMG',
                source: 'Ascension 2 Passive',
                kind: 'snapshot',
                weight: 99,
              },
              function (_x, _d, _w, all) {
                const atk = all[index].getAtk()
                const hp = all[index].getHP()
                _.forEach(all, (t, i) => {
                  if (allForm[i].robin_sp_a2) {
                    if (t.getAtk() > atk) {
                      t[Stats.ATK].push({
                        name: `Ascension 2 Passive`,
                        source: index === i ? 'Self' : 'Robin • Summeretto',
                        value: hp * (0.16 + 0.004 * (form.vibes || 0)),
                        base: hp,
                        multiplier: 0.16 + 0.004 * (form.vibes || 0),
                      })
                    } else {
                      t[Stats.CRIT_DMG].push({
                        name: `Ascension 2 Passive`,
                        source: index === i ? 'Self' : 'Robin • Summeretto',
                        value: 0.4 + 0.015 * (form.vibes || 0),
                        base: form.vibes || 0,
                        multiplier: 0.015,
                        flat: '40%',
                      })
                    }
                  }
                  if (allForm[i].memo?.robin_sp_a2 && t.SUMMON_STATS) {
                    if (t.SUMMON_STATS.getAtk() > atk) {
                      t.SUMMON_STATS[Stats.ATK].push({
                        name: `Ascension 2 Passive`,
                        source: 'Robin • Summeretto',
                        value: hp * (0.16 + 0.004 * (form.vibes || 0)),
                        base: hp,
                        multiplier: 0.16 + 0.004 * (form.vibes || 0),
                      })
                    } else {
                      t.SUMMON_STATS[Stats.CRIT_DMG].push({
                        name: `Ascension 2 Passive`,
                        source: 'Robin • Summeretto',
                        value: 0.4 + 0.015 * (form.vibes || 0),
                        base: form.vibes || 0,
                        multiplier: 0.015,
                        flat: '40%',
                      })
                    }
                  }
                })

                return all
              },
            ),
          )
        }
      },
    }
  },
)
