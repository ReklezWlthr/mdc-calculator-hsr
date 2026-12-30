import { output } from '@src/domain/stats'
import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { kafkaBText } from './text/Kafka_B'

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
  kafkaBText,
  ({ c, a, talents, team, index }) => {
    const names = _.map(team, (item) => findCharacter(item?.cId)?.name)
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
          chance: { base: 1 + (a.a6 ? 0.3 : 0), fixed: false },
          duration: c >= 6 ? 3 : 2,
          debuffElement: Element.LIGHTNING,
        },
      ],
      teammate: ['kafka_c1', 'kafka_ult'],
      hits: (form) => {
        const shock = hit(TalentType.NONE, 'Shocked DMG', percent(talents.ult, 2), 0, {
          property: TalentProperty.DOT,
          chance: { base: 1 + (a.a6 ? 0.3 : 0), fixed: false },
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
          value: 0.25,
          when: () => c >= 2,
          to: 'team',
        },
        { when: (f) => f.kafka_ult, debuff: DebuffTypes.SHOCKED },
      ],
      post: (base) => {
        base.CALLBACK.push(
          output((x, d, w, all) => {
            const dots = _.flatMap(all, (item) => item.DOT_SCALING)
            const shock = _.filter(dots, (item) => _.includes([DebuffTypes.SHOCKED, DebuffTypes.DOT], item.dotType))
            x.SKILL_SCALING.push(
              ..._.map(dots, (item) => ({
                ...item,
                chance: undefined,
                name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                ofOriginal: percent(talents.skill, 2),
                sum: true,
              })),
            )
            x.ULT_SCALING.push(
              ..._.map(a.a2 ? dots : shock, (item, i) => ({
                ...item,
                chance: undefined,
                name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                ofOriginal: percent(talents.ult, 1),
                sum: true,
              })),
            )

            return x
          }),
        )
      },
    }
  },
)
