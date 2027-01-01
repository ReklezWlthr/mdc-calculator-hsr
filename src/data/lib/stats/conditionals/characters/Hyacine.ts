import _ from 'lodash'
import { effect, THRESHOLD_WEIGHT } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { defineKit, flat, percent, hitsFor, heal } from '../kit'
import { hyacineText } from './text/Hyacine'

const hit = hitsFor(Element.WIND, Stats.HP)

export default defineKit(
  '1409',
  'Hyacine',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
    memo_skill: c >= 3 ? 1 : 0,
    memo_talent: c >= 5 ? 1 : 0,
  }),
  hyacineText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'hyacine_tech',
        text: `Technique HP Bonus`,
        short: talents.technique.title,
        sub: 'Max HP+',
        ...talents.technique,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'clear_skies',
        text: `After Rain`,
        short: 'After Rain',
        sub: 'Max HP+',
        ...talents.ult,
        show: true,
        default: true,
        duration: 3,
        expireTurnStart: true,
      },
      {
        type: 'number',
        id: 'ica_tally',
        unique: true,
        text: `Total Healing Tally`,
        short: 'Healing Tally',
        sub: 'Total healing: Ica DMG',
        ...talents.summon_skill,
        show: true,
        default: 3000,
        min: 0,
      },
      {
        type: 'number',
        id: 'ica_talent',
        text: `Little Ica's Talent DMG Bonus`,
        short: talents.talent.title,
        sub: 'Stacks: Ica DMG+',
        ...talents.talent,
        show: true,
        default: 3,
        min: 0,
        max: 3,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'hyacine_a2',
        text: `A2 Healing Bonus`,
        short: talents.a2.title,
        sub: 'Ally HP ≤50%: Healing+',
        ...talents.a2,
        show: a.a2,
        default: false,
      },
      {
        type: 'toggle',
        id: 'hyacine_c2',
        text: `E2 SPD Bonus`,
        short: talents.c2.title,
        sub: 'E2: SPD+',
        ...talents.c2,
        show: c >= 2,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'hyacine_c6',
        text: `E6 All-Type RES PEN`,
        short: talents.c6.title,
        sub: 'E6: All-Type RES PEN+',
        ...talents.c6,
        show: c >= 6,
        default: true,
      },
    ],
    teammate: ['clear_skies', 'hyacine_c6'],
    ally: ['hyacine_c2'],
    summon: (x) => ({
      ...x,
      BASE_ATK: x.BASE_ATK,
      BASE_DEF: x.BASE_DEF,
      BASE_SPD: 0,
      ELEMENT: Element.NONE,
      BASE_HP: x.BASE_HP * 0.5,
      SUMMON_ID: '1409',
      NAME: 'Little Ica',
      MAX_ENERGY: 0,
      [Stats.HP]: _.map(x[Stats.HP], (item) => ({
        ...item,
        value: item.value * 0.5,
      })),
      [Stats.P_HP]: x[Stats.P_HP],
      [Stats.P_SPD]: [],
      [Stats.SPD]: [],
    }),
    hits: (form) => ({
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'Ally Healing', percent(talents.skill), 0, {
          flat: flat(talents.skill, 1),
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          sum: true,
        }),
        hit(TalentType.SKILL, 'Little Ica Healing', percent(talents.skill, 2), 0, {
          flat: flat(talents.skill, 3),
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
        }),
      ],
      MEMO_SKILL_SCALING: [
        hit(TalentType.SERVANT, 'AoE', [], 10, {
          flat: form.ica_tally,
          multiplier: percent(talents.summon_skill),
          property: TalentProperty.SERVANT,
          sum: true,
        }),
      ],
      MEMO_TALENT_SCALING: [
        hit(TalentType.SERVANT_T, 'Healing', percent(talents.summon_talent) * (form.clear_skies ? 2 : 1), 0, {
          flat: flat(talents.summon_talent, 1) * (form.clear_skies ? 2 : 1),
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          sum: true,
          useOwnerStats: true,
        }),
      ],
      ULT_SCALING: [
        hit(TalentType.ULT, 'Ally Healing', percent(talents.ult), 0, {
          flat: flat(talents.ult, 1),
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          sum: true,
        }),
        hit(TalentType.ULT, 'Little Ica Healing', percent(talents.ult, 2), 0, {
          flat: flat(talents.ult, 3),
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
        }),
      ],
      TALENT_SCALING: [...(c >= 1 ? [heal('E1 On-Attack Healing', [{ scaling: 0.08, multiplier: Stats.HP }])] : [])],
      TECHNIQUE_SCALING: [
        hit(TalentType.TECH, 'Healing', 0.3, 0, {
          flat: 600,
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          sum: true,
        }),
      ],
    }),
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: `Talent`,
        value: (f) => percent(talents.talent) * f.ica_talent,
        when: (f) => f.ica_talent,
        to: 'memo',
      },
      // Little Ica shows this one as Self, unlike the other buffs it shares
      {
        stat: Stats.P_HP,
        name: `After Rain`,
        value: percent(talents.ult, 4) + (c >= 1 ? 0.5 : 0),
        when: (f) => f.clear_skies,
        to: 'memo',
        from: 'Little Ica',
      },
      {
        stat: Stats.HP,
        name: `After Rain`,
        value: flat(talents.ult, 5),
        when: (f) => f.clear_skies,
        to: 'memo',
        from: 'Little Ica',
      },
      { stat: Stats.CRIT_RATE, name: `Ascension 2 Passive`, value: 1, when: () => a.a2, memo: true },
      { stat: Stats.HEAL, name: `Ascension 2 Passive`, value: 0.25, when: (f) => f.hyacine_a2, memo: true },
      {
        stat: Stats.E_RES,
        name: `Ascension 4 Passive`,
        value: 0.5,
        when: () => a.a4,
      },
      {
        stat: Stats.P_SPD,
        name: `Eidolon 2`,
        value: 0.3,
        when: (f) => f.hyacine_c2,
        to: 'ally',
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
        name: `Eidolon 6`,
        value: 0.2,
        when: (f) => f.hyacine_c6,
        to: 'team',
        memo: true,
      },
      {
        stat: Stats.P_HP,
        name: `Technique`,
        value: 0.2,
        when: (f) => f.hyacine_tech,
        to: 'team',
        memo: true,
      },
      {
        stat: Stats.P_HP,
        name: `After Rain`,
        value: percent(talents.ult, 4) + (c >= 1 ? 0.5 : 0),
        when: (f) => f.clear_skies,
        to: 'team',
      },
      {
        stat: Stats.HP,
        name: `After Rain`,
        value: flat(talents.ult, 5),
        when: (f) => f.clear_skies,
        to: 'team',
      },
    ],
    post: (base) => {
      // the memosprite's pass would grant it a second time
      if (a.a6 && !base.SUMMON_ID) {
        const meta = {
          id: '1409:kit:a6',
          label: c >= 4 ? 'Max HP, CRIT DMG and Healing from SPD' : 'Max HP and Healing from SPD',
          source: c >= 4 ? 'Ascension 6 Passive, Eidolon 4' : 'Ascension 6 Passive',
          kind: 'threshold' as const,
        }
        base.CALLBACK.push(
          effect({ ...meta, weight: THRESHOLD_WEIGHT }, (x) => {
            const spd = x.getSpd()

            if (spd >= 200) {
              x[Stats.HEAL].push({
                name: `Ascension 6 Passive`,
                source: 'Self',
                value: _.floor(_.min([spd - 200, 200])) / 100,
              })
              x.SUMMON_STATS[Stats.HEAL].push({
                name: `Ascension 6 Passive`,
                source: 'Hyacine',
                value: _.floor(_.min([spd - 200, 200])) / 100,
              })
              x[Stats.P_HP].push({
                name: `Ascension 6 Passive`,
                source: 'Self',
                value: 0.2,
              })
              x.SUMMON_STATS[Stats.P_HP].push({
                name: `Ascension 6 Passive`,
                source: 'Hyacine',
                value: 0.2,
              })
              if (c >= 4) {
                x[Stats.CRIT_DMG].push({
                  name: `Eidolon 4`,
                  source: 'Self',
                  value: _.floor(_.min([spd - 200, 200])) / 50,
                })
                x.SUMMON_STATS[Stats.CRIT_DMG].push({
                  name: `Eidolon 4`,
                  source: 'Hyacine',
                  value: _.floor(_.min([spd - 200, 200])) / 50,
                })
              }
            }
            return x
          }),
        )
      }
    },
  }),
)
