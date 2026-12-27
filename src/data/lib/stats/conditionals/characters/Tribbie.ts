import { effect, deferRows } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent, hitsFor } from '../kit'
import { tribbieText } from './text/Tribbie'

const hit = hitsFor(Element.QUANTUM, Stats.HP)

export default defineKit(
  '1403',
  'Tribbie',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  tribbieText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'numinosity',
        text: `Numinosity`,
        ...talents.skill,
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'tribbie_ult',
        text: `Guess Who Lives Here`,
        ...talents.ult,
        show: true,
        default: true,
        duration: 3,
        unique: true,
      },
      {
        type: 'number',
        id: 'tribbie_a2',
        text: `A2 DMG Bonus`,
        ...talents.a2,
        show: a.a2,
        default: 1,
        min: 0,
        max: 3,
        duration: 2,
      },
    ],
    teammate: ['numinosity', 'tribbie_ult'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true }),
        hit(TalentType.BA, 'Adjacent', percent(talents.normal, 1), 5),
      ],
      ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true })],
      TALENT_SCALING: [
        hit(TalentType.TALENT, 'AoE', percent(talents.talent), 5, {
          property: TalentProperty.FUA,
          bonus: c >= 6 ? 7.29 : 0,
          sum: true,
        }),
      ],
    },
    buffs: [
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
        name: 'Numinosity',
        value: percent(talents.skill),
        when: (f) => f.numinosity,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.DEF_PEN,
        name: 'Eidolon 2',
        value: 0.18,
        when: (f) => f.numinosity && c >= 4,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.VULNERABILITY,
        name: 'Ultimate',
        value: percent(talents.ult),
        when: (f) => f.tribbie_ult,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Ascension 2 Passive',
        value: (f) => 0.72 * f.tribbie_a2,
        when: (f) => f.tribbie_a2,
      },
    ],
    post: (base, form, _2, team) => {
      _.last(team).CALLBACK.push(
        effect(
          {
            id: '1403:kit:a4',
            cross: true,
            label: 'Max HP from team Max HP',
            source: 'Ascension 4 Passive',
            kind: 'threshold',
            weight: 99,
          },
          function (x, _d, _w, all) {
            if (form.tribbie_ult && a.a4) {
              all[index].X_HP.push({
                name: 'Ascension 4 Passive',
                source: 'Self',
                value: _.sumBy(all, (t) => t.getHP(true)) * 0.09,
                base: _.sumBy(all, (t) => t.getHP(true)),
                multiplier: 0.09,
              })
            }
            deferRows(() => {
              if (form.tribbie_ult) {
                _.forEach(all, (t) =>
                  _.forEach(
                    [
                      t.BASIC_SCALING,
                      t.SKILL_SCALING,
                      t.ULT_SCALING,
                      t.TALENT_SCALING,
                      t.MEMO_SKILL_SCALING,
                      t.MEMO_TALENT_SCALING,
                    ],
                    (s) => {
                      const add = hit(TalentType.NONE, 'Additional DMG per Enemy', percent(talents.ult, 1), 0, {
                        property: TalentProperty.ADD,
                        multiplier: c >= 2 ? 1.2 : 1,
                        overrideIndex: index,
                        sum: true,
                      })
                      if (
                        _.some(s, (ss) =>
                          _.includes([TalentProperty.NORMAL, TalentProperty.FUA, TalentProperty.ELATION], ss.property),
                        )
                      ) {
                        s.push(add)
                      }
                      if (_.some(s, (ss) => ss.property === TalentProperty.SERVANT)) {
                        s.push({
                          ...add,
                          name: add.name + ` (${t.SUMMON_STATS?.NAME})`,
                        })
                      }
                      if (c >= 1) {
                        _.forEach(s, (ss) => {
                          if (
                            !_.includes(
                              [TalentProperty.HEAL, TalentProperty.SHIELD, TalentProperty.TRUE],
                              ss.property,
                            ) &&
                            (ss.property !== TalentProperty.DOT || ss.detonate)
                          ) {
                            s.push({
                              ...ss,
                              name: `${ss.name} - Tribbie E1`,
                              multiplier: (ss.multiplier || 1) * 0.24,
                              property: TalentProperty.TRUE,
                              break: ss.break,
                              chance: null,
                              wasBreak: ss.property === TalentProperty.BREAK,
                            })
                          }
                        })
                      }
                    },
                  ),
                )
              }
            })
            return x
          },
        ),
      )
    },
  }),
)
