import _ from 'lodash'
import { teamOptionGenerator } from '@src/core/utils/data_format'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { ordered } from '@src/domain/stats'
import { defineKit, hitsFor, percent } from '../kit'
import { tingyunText } from './text/Tingyun'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1202',
  'Tingyun',
  (c) => ({ basic: c >= 3 ? 1 : 0, skill: c >= 5 ? 2 : 0, ult: c >= 3 ? 2 : 0, talent: c >= 5 ? 2 : 0 }),
  tingyunText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'element',
        id: 'tingyun_skill',
        text: `Benediction`,
        ...talents.skill,
        show: true,
        default: '1',
        options: teamOptionGenerator(team, true),
      },
      {
        type: 'toggle',
        id: 'tingyun_ult',
        text: `Ult DMG Bonus`,
        ...talents.ult,
        show: true,
        default: false,
      },
      {
        type: 'toggle',
        id: 'tingyun_a2',
        text: `A2 SPD Bonus`,
        ...talents.a6,
        show: a.a6,
        default: true,
        duration: 1,
      },
      {
        type: 'toggle',
        id: 'tingyun_c1',
        text: `E1 SPD Bonus`,
        ...talents.c1,
        show: c >= 1,
        default: false,
        duration: 1,
      },
    ],
    teammate: ['tingyun_skill', 'tingyun_c1'],
    ally: ['tingyun_ult'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.3, 0.7] }),
      ],
    },
    buffs: [
      { stat: Stats.ALL_DMG, name: 'Ultimate', value: percent(talents.ult), when: (f) => f.tingyun_ult, to: 'ally' },
      { stat: Stats.P_SPD, name: 'Ascension 2 Passive', value: 0.2, when: (f) => f.tingyun_a2 },
      { stat: 'BASIC_DMG', name: 'Ascension 4 Passive', value: 0.4, when: () => a.a4 },
      { stat: Stats.P_SPD, name: 'Eidolon 1', value: 0.2, when: (f) => f.tingyun_c1, to: 'ally' },
    ],
    // Benediction goes to one chosen slot and reads that ally's stats
    post: (base, form, _battle, stats, _allForm, callbacks) => {
      callbacks.push(
        ordered(2, function (_x, _d, _w, all) {
          _.forEach(all, (f, i) => {
            const buffIndex = +form.tingyun_skill - 1
            const add = {
              name: `Benediction's Additional DMG`,
              value: [
                {
                  scaling: percent(talents.skill, 2) + (c >= 4 ? 0.2 : 0),
                  multiplier: Stats.ATK,
                },
              ],
              element: Element.LIGHTNING,
              property: TalentProperty.ADD,
              type: TalentType.NONE,
              sum: true,
            }
            if (_.includes([i, i + 10], buffIndex)) {
              const target = i >= 10 ? f?.SUMMON_STATS : f
              _.forEach(
                [
                  target.BASIC_SCALING,
                  target.SKILL_SCALING,
                  target.ULT_SCALING,
                  target.TALENT_SCALING,
                  target.MEMO_SKILL_SCALING,
                  target.MEMO_TALENT_SCALING,
                ],
                (s) => {
                  if (
                    _.some(s, (item) =>
                      _.includes(
                        i >= 10
                          ? [TalentProperty.SERVANT]
                          : [TalentProperty.NORMAL, TalentProperty.FUA, TalentProperty.ELATION],
                        item.property,
                      ),
                    )
                  )
                    s.push(add)
                },
              )
              const raw = percent(talents.skill) * target.BASE_ATK
              const cap = percent(talents.skill, 1) * all[index].getAtk()
              const base = cap > raw ? target.BASE_ATK : all[index].getAtk()
              const multiplier = cap > raw ? percent(talents.skill) : percent(talents.skill, 1)
              target[Stats.ATK].push({
                name: 'Skill',
                source: index === i ? 'Self' : 'Tingyun',
                value: _.min([raw, cap]),
                base,
                multiplier,
              })
              if (i !== index)
                stats[index].TALENT_SCALING.push({
                  name: `${target.NAME}'s Additional DMG`,
                  value: [{ scaling: percent(talents.talent), multiplier: Stats.ATK }],
                  element: Element.LIGHTNING,
                  property: TalentProperty.ADD,
                  type: TalentType.NONE,
                  overrideIndex: i,
                  sum: true,
                })
            }
          })
          return all
        }),
      )
    },
  }),
)
