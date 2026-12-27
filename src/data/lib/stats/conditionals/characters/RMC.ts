import { effect, deferRows } from '@src/domain/stats'
import _ from 'lodash'
import { StatsObjectKeys } from '../../baseConstant'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { checkBuffExist } from '../../../../../core/utils/finder'
import { defineKit, flat, hitsFor, percent } from '../kit'
import { rmcText } from './text/RMC'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '8007',
  'Trailblazer (Remembrance)',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
    memo_skill: c >= 5 ? 1 : 0,
    memo_talent: c >= 3 ? 1 : 0,
  }),
  rmcText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'mem_support',
        text: `Mem's Support`,
        ...talents.summon_skill_2,
        show: true,
        default: false,
      },
      {
        type: 'toggle',
        id: 'mem_eba',
        text: `Joint Basic Attack`,
        ...talents.bonus,
        show: true,
        default: true,
      },
    ],
    ally: ['mem_support'],
    summon: (x) => ({
      ...x,
      BASE_ATK: x.BASE_ATK,
      BASE_DEF: x.BASE_DEF,
      BASE_SPD: 130,
      ELEMENT: Element.NONE,
      BASE_HP: x.BASE_HP * percent(talents.talent),
      [Stats.HP]: [
        { value: flat(talents.talent, 1), name: 'Talent', source: 'Self' },
        ..._.map(x[Stats.HP], (item) => ({ ...item, value: item.value * percent(talents.talent) })),
      ],
      [Stats.P_HP]: x[Stats.P_HP],
      [Stats.P_SPD]: [],
      [Stats.SPD]: [],
      SUMMON_ID: '8007',
      NAME: 'Mem',
      MAX_ENERGY: 0,
    }),
    hits: (form) => ({
      SKILL_SCALING: [],
      MEMO_SKILL_SCALING: [
        hit(
          TalentType.SERVANT,
          'Max Single Target DMG',
          [
            { scaling: percent(talents.summon_skill), hits: 4, multiplier: Stats.ATK },
            { scaling: percent(talents.summon_skill, 1), multiplier: Stats.ATK },
          ],
          30,
          { property: TalentProperty.SERVANT, sum: true },
        ),
        hit(TalentType.SERVANT, 'Bounce DMG', percent(talents.summon_skill), 5, { property: TalentProperty.SERVANT }),
        hit(TalentType.SERVANT, 'AoE', percent(talents.summon_skill, 1), 10, { property: TalentProperty.SERVANT }),
      ],
      ULT_SCALING: [
        hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { property: TalentProperty.SERVANT, sum: true }),
      ],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 1, 0, { sum: true })],
      BASIC_SCALING: form.mem_eba
        ? [
            hit(TalentType.SKILL, 'AoE - Trailblazer', percent(talents.normal_alt), 10, { sum: true }),
            hit(TalentType.SERVANT, 'AoE - Mem', percent(talents.normal_alt), 0, {
              property: TalentProperty.SERVANT,
              sum: true,
            }),
          ]
        : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
    }),
    buffs: [
      {
        stat: StatsObjectKeys.ULT_CR,
        name: `Eidolon 6`,
        value: 1,
        when: () => c >= 6,
      },
      { flag: StatsObjectKeys.BA_ALT, when: (f) => f.mem_eba },
    ],
    post: (x, _1, _2, _3, allForm) => {
      // the memosprite's pass would copy every row a second time, reading its forms as the units'
      if (x.SUMMON_ID) return
      // E1 is a fixed grant, not part of the conversion below, so it runs with the set-up callbacks
      x.CALLBACK.push(function (base, _b, _w, all) {
        const index = _.findIndex(team, (item) => item.cId === '8007')
        _.forEach(allForm, (f, i) => {
          const memomaster = f.mem_support || (c >= 1 && all[i]?.SUMMON_STATS && f.memo?.mem_support)
          const memosprite = (all[i]?.SUMMON_STATS && f.memo?.mem_support) || (f.mem_support && c >= 1)

          if ((memomaster || memosprite) && c >= 1) {
            const exist = checkBuffExist(all[i]?.[Stats.CRIT_RATE], {
              name: `Eidolon 1`,
              source: i === index && all[i].SUMMON_ID ? 'Self' : 'Mem',
            })
            if (!exist) {
              all[i]?.[Stats.CRIT_RATE].push({
                name: `Eidolon 1`,
                source: i === index && all[i].SUMMON_ID ? 'Self' : 'Mem',
                value: 0.1,
              })
              if (all[i]?.SUMMON_STATS) {
                all[i]?.SUMMON_STATS?.[Stats.CRIT_RATE].push({
                  name: `Eidolon 1`,
                  source: i === index && all[i].SUMMON_ID ? 'Self' : 'Mem',
                  value: 0.1,
                })
              }
            }
          }
        })

        return base
      })
      x.CALLBACK.push(
        effect(
          {
            id: '8007:kit:mem_cd',
            label: "Team CRIT DMG from Mem's CRIT DMG",
            source: 'Memosprite Talent',
            kind: 'aura',
            weight: 99,
          },
          function (base, b, w, all) {
            const index = _.findIndex(team, (item) => item.cId === '8007')

            if (base.SUMMON_STATS) {
              const memCrit = base.SUMMON_STATS?.getValue(Stats.CRIT_DMG) || 0
              _.forEach(all, (y, i) => {
                const multiplier = percent(talents.summon_talent)
                const source = i === index && all[i].SUMMON_ID ? 'Self' : 'Mem'
                const percentPart = {
                  name: `Memosprite Talent`,
                  source,
                  value: multiplier * memCrit,
                  multiplier,
                  base: toPercentage(memCrit),
                }
                const flatPart = { name: `Memosprite Talent`, source, value: percent(talents.summon_talent, 1) }
                _.forEach([y, y?.SUMMON_STATS?.SUMMON_ID ? y.SUMMON_STATS : null], (unit) => {
                  unit?.X_CRIT_DMG.push(percentPart)
                  unit?.[Stats.CRIT_DMG].push(flatPart)
                })
              })
            }

            _.forEach(allForm, (f, i) => {
              const multiplier = percent(talents.summon_skill_2)

              const memomaster = f.mem_support || (c >= 1 && all[i]?.SUMMON_STATS && f.memo?.mem_support)
              const memosprite = (all[i]?.SUMMON_STATS && f.memo?.mem_support) || (f.mem_support && c >= 1)

              deferRows(() => {
                if (memomaster) {
                  const m =
                    multiplier +
                    (a.a6 && all[i]?.MAX_ENERGY > 100
                      ? _.min([_.max([all[i]?.MAX_ENERGY - 100, 0]) * 0.002, 0.2])
                      : 0) +
                    (c >= 4 && all[i]?.MAX_ENERGY === 0 ? 0.06 : 0)
                  _.forEach(all, (a, j) => {
                    _.forEach(
                      [a.BASIC_SCALING, a.SKILL_SCALING, a.ULT_SCALING, a.TALENT_SCALING, a.MEMO_SKILL_SCALING],
                      (s) => {
                        _.forEach(s, (ss) => {
                          if (
                            !_.includes(
                              [TalentProperty.HEAL, TalentProperty.SHIELD, TalentProperty.TRUE, TalentProperty.SERVANT],
                              ss.property,
                            ) &&
                            // If DMG is DOT, only trigger True DMG if it's a detonation from supported target
                            (ss.property === TalentProperty.DOT
                              ? ss.detonate && ss.overrideIndex === i
                              : (ss.overrideIndex ?? j) === i)
                          ) {
                            s.push({
                              ...ss,
                              name: `${ss.name} - Mem's Support`,
                              multiplier: (ss.multiplier || 1) * m,
                              property: TalentProperty.TRUE,
                              break: ss.break,
                              chance: null,
                              wasBreak: ss.property === TalentProperty.BREAK,
                            })
                          }
                        })
                      },
                    )
                  })
                }
              })
              deferRows(() => {
                if (memosprite) {
                  const m = multiplier + (c >= 4 && all[i]?.SUMMON_STATS?.MAX_ENERGY === 0 ? 0.06 : 0)

                  _.forEach(all, (a, j) => {
                    _.forEach(
                      [a.BASIC_SCALING, a.SKILL_SCALING, a.ULT_SCALING, a.MEMO_SKILL_SCALING, a.MEMO_TALENT_SCALING],
                      (s) => {
                        _.forEach(s, (ss) => {
                          if (_.includes([TalentProperty.SERVANT], ss.property) && (ss.overrideIndex ?? j) === i) {
                            s.push({
                              ...ss,
                              name: `${ss.name} - Mem's Support`,
                              multiplier: (ss.multiplier || 1) * m,
                              property: TalentProperty.TRUE,
                              break: ss.break,
                              chance: null,
                              wasBreak: ss.property === TalentProperty.BREAK,
                            })
                          }
                        })
                      },
                    )
                  })
                }
              })
            })

            return base
          },
        ),
      )
    },
  }),
)
