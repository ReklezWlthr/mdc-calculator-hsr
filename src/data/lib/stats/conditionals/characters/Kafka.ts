import { StatsObject } from '../../baseConstant'
import { effect, output, THRESHOLD_WEIGHT } from '@src/domain/stats'
import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { kafkaText } from './text/Kafka'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1005',
  'Kafka',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  kafkaText,
  ({ c, a, talents, team, index }) => {
    const names = _.map(team, (item) => findCharacter(item?.cId)?.name)
    // the threshold is checked on whoever receives the ATK
    const a2 = (target: StatsObject, source: string) => {
      const meta = {
        id: '1005:kit:a2',
        label: "Each character's ATK from their own EHR",
        source: 'Ascension 2 Passive',
        kind: 'threshold' as const,
      }
      target.CALLBACK.push(
        effect({ ...meta, weight: THRESHOLD_WEIGHT }, (x) => {
          if (x.getValue(Stats.EHR) > 0.75) x[Stats.P_ATK].push({ name: `Ascension 2 Passive`, source, value: 1 })
          return x
        }),
      )
    }

    return {
      content: [
        {
          type: 'toggle',
          id: 'kafka_c1',
          text: `E1 DoT Vulnerability`,
          short: talents.c1.title,
          sub: 'E1: DoT Vulnerability+',
          ...talents.c1,
          show: c >= 1,
          default: true,
          debuff: true,
          chance: { base: 1, fixed: false },
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'kafka_ult',
          text: `Kafka's Ult Shock`,
          short: talents.ult.title,
          sub: 'Shock DoT',
          ...talents.ult,
          show: true,
          default: true,
          debuff: true,
          chance: { base: 1, fixed: false },
          duration: c >= 6 ? 3 : 2,
          debuffElement: Element.LIGHTNING,
        },
      ],
      teammate: ['kafka_c1', 'kafka_ult'],
      hits: (form) => {
        const shock = hit(TalentType.NONE, 'Shocked DMG', percent(talents.ult, 2), 0, {
          property: TalentProperty.DOT,
          chance: { base: 1, fixed: false },
          debuffElement: Element.LIGHTNING,
        })
        return {
          BASIC_SCALING: [
            hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
              energy: 20,
              sum: true,
              hitSplit: [0.5, 0.5],
            }),
          ],
          SKILL_SCALING: [
            hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, {
              energy: 30,
              sum: true,
              hitSplit: [0.2, 0.3, 0.5],
            }),
            hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1) + (c >= 6 ? 1.56 : 0), 10, { energy: 30 }),
          ],
          ULT_SCALING: [
            hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { energy: 5, sum: true }),
            ...(form.kafka_ult ? [shock] : []),
          ],
          TALENT_SCALING: [
            hit(TalentType.TALENT, 'Follow-Up', percent(talents.talent), 0, {
              property: TalentProperty.FUA,
              sum: true,
              hitSplit: [0.15, 0.15, 0.15, 0.15, 0.15, 0.25],
            }),
            ...(form.kafka_ult ? [shock] : []),
          ],
          TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.5, 0, { sum: true }), ...(form.kafka_ult ? [shock] : [])],
          DOT_SCALING: form.kafka_ult
            ? [
                {
                  ...shock,
                  overrideIndex: index,
                  dotType: DebuffTypes.SHOCKED,
                },
              ]
            : [],
        }
      },
      buffs: [
        {
          stat: StatsObjectKeys.DOT_VUL,
          name: `Eidolon 1`,
          value: 0.3,
          when: (f) => f.kafka_c1,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.DOT_DMG,
          name: `Eidolon 2`,
          value: 0.33,
          when: () => c >= 2,
          to: 'team',
        },
        { when: (f) => f.kafka_ult, debuff: DebuffTypes.SHOCKED },
      ],
      self: (base, form, { debuffs }) => {
        if (a.a2) a2(base, 'Self')
      },
      shared: (base) => {
        if (a.a2) a2(base, 'Kafka')
      },
      post: (base) => {
        base.CALLBACK.push(
          output((x, d, w, all) => {
            const dots = _.flatMap(all, (item) => item.DOT_SCALING)
            x.SKILL_SCALING.push(
              ..._.map(dots, (item) => ({
                ...item,
                chance: undefined,
                name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                ofOriginal: percent(talents.skill, 2),
                sum: true,
                detonate: true,
              })),
              ..._.map(dots, (item) => ({
                ...item,
                chance: undefined,
                name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation - Adjacent'),
                ofOriginal: percent(talents.skill, 3),
                sum: false,
                detonate: true,
              })),
            )
            x.ULT_SCALING.push(
              ..._.map(dots, (item, i) => ({
                ...item,
                chance: undefined,
                name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                ofOriginal: percent(talents.ult, 1),
                sum: true,
                detonate: true,
              })),
            )
            if (a.a6) {
              x.TALENT_SCALING.push(
                ..._.map(dots, (item, i) => ({
                  ...item,
                  chance: undefined,
                  name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                  ofOriginal: 0.8,
                  sum: true,
                  detonate: true,
                })),
              )
            }

            return x
          }),
        )
      },
    }
  },
)
