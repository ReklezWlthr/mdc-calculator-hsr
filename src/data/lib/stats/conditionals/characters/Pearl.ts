import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { AbilityTag, Element, PathType, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { teamOptionGenerator, toPercentage } from '@src/core/utils/data_format'
import { Banger } from '@src/domain/conditional'
import { calcScaling } from '@src/core/utils/calculator'
import { effect, output } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, percent, hitsFor } from '../kit'
import { pearlText } from './text/Pearl'

const hit = hitsFor(Element.ICE, Stats.DEF)

export default defineKit(
  '1503',
  'Pearl',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
    elation: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  pearlText,
  ({ c, a, level, talents, team, index }) => {
    const { basic, elation } = level
    const elationCount = _.filter(team, (t) => findCharacter(t.cId)?.path === PathType.ELATION)?.length || 1
    const nihilux = _.find(team, (x) => x?.cId === '1511')
    if (nihilux) {
      talents.innate = {
        trace: `Innate Trace`,
        title: `Faces of Elation ★ Leaping Off the Page`,
        content: `When <i class="text-red">the Path of Elation ascends</i>, the upper limit for Pearl's <b class="text-indigo-300">Party Trick</b> increases to <span class="text-desc">75</span>. When the extra turn granted by the Ultimate ends, {{0}}% of the <b class="text-blue">Certified Banger</b> and {{0}}% of the <b class="text-orange-400">Punchline</b> gained at the start of the extra turn are retained.`,
        value: [{ base: 10, growth: 10, style: 'linear' }],
        tag: AbilityTag.ENHANCE,
        level: (nihilux?.cons ?? -1) >= 2 ? 2 : 1,
        image: 'SkillIcon_1503_Aha.png',
      }
    }
    const maxBanger = nihilux ? 75 : 50
    const allies = _.filter(teamOptionGenerator(team), (item) => item.value !== (index + 1).toString())
    return {
      content: [
        { ...Banger, max: maxBanger, default: maxBanger },
        {
          type: 'element',
          id: 'aesthetic_archetype',
          unique: true,
          text: `Aesthetic Archetype`,
          short: 'Aesthetic Archetype',
          sub: 'Ally: Deep Learning',
          ...talents.ult,
          show: true,
          // the first teammate, as Pearl cannot pick herself
          default: _.find(allies, (item) => item.value !== '0')?.value || '0',
          options: allies,
        },
        {
          type: 'toggle',
          id: 'pearl_elation_add',
          text: `Pearl's Elation Add DMG`,
          short: talents.summon_skill.title,
          sub: 'Allies: extra Elation DMG',
          ...talents.summon_skill,
          show: true,
          default: true,
        },
        {
          type: 'toggle',
          id: 'pearl_talent',
          text: `Talent DMG Reduction`,
          short: talents.talent.title,
          sub: 'HP ≤50%: DMG Reduction+',
          ...talents.talent,
          show: true,
          default: false,
        },
      ],
      teammate: ['aesthetic_archetype'],
      ally: ['pearl_elation_add', 'pearl_talent'],
      hits: {
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Healing', percent(talents.skill), 0, {
            flat: flat(talents.skill, 1),
            element: TalentProperty.HEAL,
            property: TalentProperty.HEAL,
            sum: true,
          }),
          hit(TalentType.SKILL, 'Lowest HP Healing', percent(talents.skill), 0, {
            flat: flat(talents.skill, 1),
            multiplier: 2,
            element: TalentProperty.HEAL,
            property: TalentProperty.HEAL,
          }),
        ],
        MEMO_SKILL_SCALING: [],
      },
      buffs: [
        {
          stat: StatsObjectKeys.ELATION_MERRYMAKE,
          name: `Eidolon 2`,
          value: 0.15,
          when: () => c >= 2,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Eidolon 6`,
          value: 0.2,
          when: () => c >= 6,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.DMG_REDUCTION,
          name: `Talent`,
          value: percent(talents.talent),
          when: (f) => f.pearl_talent,
          to: 'ally',
        },
        {
          stat: Stats.E_RES,
          name: `Ascension 4 Passive`,
          value: 0.5,
          when: (f) => f.banger && a.a4,
          to: 'team',
        },
      ],
      self: (base, form) => {
        const aesIndex = Number(form.aesthetic_archetype) - 1
        if (aesIndex >= 0) {
          if (findCharacter(team[aesIndex]?.cId)?.path === PathType.ELATION) {
            base.BA_ALT = 2
            base.BASIC_SCALING = [
              hit(TalentType.BA, 'AoE', calcScaling(0.5, 0.1, basic, 'linear'), 10, { sum: true }),
              hit(TalentType.BA, 'Healing', calcScaling(0.04, 0.008, basic, 'linear'), 0, {
                flat: calcScaling(80, 16, basic, 'linear'),
                element: TalentProperty.HEAL,
                property: TalentProperty.HEAL,
              }),
              hit(TalentType.BA, 'Lowest HP Healing', calcScaling(0.04, 0.008, basic, 'linear'), 0, {
                flat: calcScaling(80, 16, basic, 'linear'),
                multiplier: 2,
                element: TalentProperty.HEAL,
                property: TalentProperty.HEAL,
              }),
            ]
            if (form.banger) {
              base.BASIC_SCALING.push(
                hit(
                  TalentType.BA,
                  'Certified Banger DMG',
                  [{ scaling: percent(talents.normal_alt2, 3), multiplier: Stats.ELATION }],
                  0,
                  { property: TalentProperty.ELATION, sum: true, punchline: form.banger },
                ),
              )
            }
          } else {
            base.BA_ALT = 1
            base.BASIC_SCALING = [
              hit(TalentType.BA, 'AoE', calcScaling(0.5, 0.1, basic, 'linear'), 10, { sum: true }),
              hit(TalentType.BA, 'Healing', calcScaling(0.04, 0.008, basic, 'linear'), 0, {
                flat: calcScaling(80, 16, basic, 'linear'),
                element: TalentProperty.HEAL,
                property: TalentProperty.HEAL,
              }),
              hit(TalentType.BA, 'Lowest HP Healing', calcScaling(0.04, 0.008, basic, 'linear'), 0, {
                flat: calcScaling(80, 16, basic, 'linear'),
                multiplier: 2,
                element: TalentProperty.HEAL,
                property: TalentProperty.HEAL,
              }),
            ]
          }
        } else {
          base.BASIC_SCALING = [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })]
        }
      },
      post: (base, form, _2, _3, allForm, globalCallback) => {
        globalCallback.push(
          effect(
            {
              id: '1503:kit:def',
              label: c >= 1 && elationCount > 1 ? 'Elation from DEF, team Elation' : 'Elation from DEF',
              source: c >= 1 && elationCount > 1 ? 'Ascension 2 Passive, Eidolon 1' : 'Ascension 2 Passive',
              kind: 'threshold',
              weight: 999,
            },
            function (_x, _d, _w, all) {
              const def = all[index].getDef()
              if (def >= 2400 && a.a2) {
                all[index][Stats.ELATION].push({
                  name: `Ascension 2 Passive`,
                  source: 'Self',
                  value: 0.32 + (_.min([def - 2400, 3600]) / 100) * 0.03,
                  base: _.floor(_.min([def - 2400, 3600]) / 100, 1).toLocaleString(),
                  multiplier: 0.03,
                  flat: `32%`,
                })
              }

              if (c >= 1) {
                let scaling = 0
                switch (elationCount) {
                  case 2:
                    scaling = 0.1
                    break
                  case 3:
                    scaling = 0.2
                    break
                  case 4:
                    scaling = 0.6
                    break
                }

                if (scaling) {
                  _.forEach(all, (item, i) => {
                    const buff = {
                      name: `Eidolon 1`,
                      source: i === index ? 'Self' : 'Pearl',
                      value: scaling,
                    }
                    item[Stats.ELATION].push(buff)
                    item.SUMMON_STATS?.[Stats.ELATION].push(buff)
                  })
                }
              }

              return all
            },
          ),
        )
        globalCallback.push(
          output(
            effect(
              { id: '1503:kit:heal', label: 'Pearl: healing from Elation', kind: 'threshold', weight: 99999 },
              function (_x, _d, _w, all) {
                if (a.a2) {
                  const elation = all[index].getTotalElation()

                  all[index][Stats.HEAL].push({
                    name: `Ascension 2 Passive`,
                    source: 'Self',
                    value: elation * 0.2,
                    base: toPercentage(elation, 1),
                    multiplier: 0.2,
                  })
                }

                const aesIndex = Number(form.aesthetic_archetype) - 1
                if (findCharacter(team[aesIndex]?.cId)?.path === PathType.ELATION) {
                  all[index].BASIC_SCALING.push(
                    hit(
                      TalentType.NONE,
                      'Additional Deep Learning DMG',
                      [{ scaling: percent(talents.ult), multiplier: Stats.ELATION }],
                      0,
                      {
                        overrideIndex: aesIndex,
                        property: TalentProperty.ELATION,
                        sum: true,
                        punchline: allForm[aesIndex].banger,
                      },
                    ),
                  )
                }

                if (aesIndex >= 0 && c >= 6) {
                  base.BASIC_SCALING.push(
                    hit(TalentType.BA, 'E6 Add DMG', [{ scaling: 2.4, multiplier: Stats.ELATION }], 0, {
                      property: TalentProperty.ELATION,
                      sum: true,
                      overrideIndex: aesIndex,
                    }),
                  )
                }

                let scaling = 0
                switch (elationCount) {
                  case 1:
                    scaling = percent(talents.summon_skill)
                    break
                  case 2:
                    scaling = percent(talents.summon_skill, 1)
                    break
                  case 3:
                    scaling = percent(talents.summon_skill, 2)
                    break
                  case 4:
                    scaling = percent(talents.summon_skill, 3)
                    break
                }
                scaling = scaling * (c >= 4 ? 2 : 1)
                _.forEach(all, (c, i) => {
                  if (allForm[i].pearl_elation_add) {
                    _.forEach(
                      [
                        c.BASIC_SCALING,
                        c.SKILL_SCALING,
                        c.ULT_SCALING,
                        c.TALENT_SCALING,
                        c.MEMO_SKILL_SCALING,
                        c.MEMO_TALENT_SCALING,
                      ],
                      (s) => {
                        const add = hit(
                          TalentType.NONE,
                          "Pearl's Elation Skill Add DMG",
                          [{ scaling, multiplier: Stats.ELATION }],
                          0,
                          {
                            element: c.ELEMENT,
                            property: TalentProperty.ELATION,
                            overrideIndex: i,
                            elation: all[i].getTotalElation(),
                            sum: true,
                            nextAttack: true,
                          },
                        )
                        if (
                          _.some(s, (item) =>
                            _.includes(
                              [TalentProperty.NORMAL, TalentProperty.FUA, TalentProperty.ELATION],
                              item.property,
                            ),
                          )
                        ) {
                          s.push(add)
                        }
                        if (_.some(s, (item) => item.property === TalentProperty.SERVANT)) {
                          s.push({
                            ...add,
                            name: add.name + ` (${c.SUMMON_STATS?.NAME})`,
                            // the memosprite is the attacker here, so the hit takes its stats
                            type: c.SUMMON_STATS ? TalentType.SERVANT : add.type,
                            elation: (c.SUMMON_STATS || all[i]).getTotalElation(),
                          })
                        }
                      },
                    )
                  }
                })

                return all
              },
            ),
          ),
        )
      },
    }
  },
)
