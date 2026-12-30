import { addAllyExtra } from '../../allyExtra'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { effect, deferRows } from '@src/domain/stats'
import { teamOptionGenerator } from '@src/core/utils/data_format'
import { defineKit, hitsFor, percent } from '../kit'
import { cerydraText } from './text/Cerydra'

const hit = hitsFor(Element.WIND)

export default defineKit(
  '1412',
  'Cerydra',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  cerydraText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'cerydra_a6',
        text: `A6 SPD Bonus`,
        short: talents.a6.title,
        sub: 'SPD+',
        ...talents.a6,
        show: a.a6,
        default: false,
        duration: 3,
      },
      {
        type: 'element',
        id: 'military_merit',
        text: `Military Merit`,
        short: 'Military Merit',
        sub: 'Ally: ATK+, Additional DMG',
        ...talents.talent,
        show: true,
        default: '1',
        options: teamOptionGenerator(team),
        excludeSummon: true,
      },
      {
        type: 'toggle',
        id: 'peerage',
        text: `Peerage`,
        short: 'Peerage',
        sub: 'Skill CDMG+, RES PEN+',
        ...talents.skill,
        show: true,
        default: true,
        excludeSummon: true,
      },
    ],
    teammate: ['cerydra_a6', 'military_merit', 'peerage'],
    hits: {
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult) + (c >= 4 ? 2.4 : 0), 20, { sum: true })],
    },
    buffs: [
      {
        stat: Stats.CRIT_RATE,
        name: 'Ascension 4 Passive',
        value: 1,
        when: () => a.a4,
      },
    ],
    post: (base, form, _2, _3, _4, globalCallback) => {
      // fixed grants run with the set-up callbacks, so that stat checks see them
      globalCallback.push(function (_x, _d, _w, all) {
        _.forEach(all, (f, i: number) => {
          if (+form.military_merit - 1 === i) {
            if (form.cerydra_a6) {
              f[Stats.SPD].push({
                name: 'Ascension 6 Passive',
                value: 20,
                source: i === index ? 'Self' : 'Cerydra',
              })
            }
          }
        })
        return all
      })
      globalCallback.push(
        effect(
          {
            id: '1412:kit:military_merit',
            label: 'Military Merit ATK from own ATK',
            source: 'Talent',
            kind: 'aura',
            weight: 99,
            rows: 3,
          },
          function (_x, _d, _w, all) {
            const cap = percent(talents.talent) * all[index].getAtk(true)
            const atk = {
              name: 'Military Merit',
              value: cap,
              base: all[index].getAtk(true),
              multiplier: percent(talents.talent),
            }
            const cd = {
              name: 'Peerage',
              value: percent(talents.skill),
            }

            _.forEach(all, (f, i) => {
              if (+form.military_merit - 1 === i) {
                f.X_ATK.push({ ...atk, source: index === i ? 'Self' : 'Cerydra' })
                if (c >= 6) {
                  f.ALL_TYPE_RES_PEN.push({
                    name: 'Eidolon 6',
                    value: 0.2,
                    source: i === index ? 'Self' : 'Cerydra',
                  })
                }
                if (c >= 1) {
                  f.DEF_PEN.push({
                    name: 'Eidolon 1',
                    value: 0.16,
                    source: index === i ? 'Self' : 'Cerydra',
                  })
                }
                if (c >= 2) {
                  f[Stats.ALL_DMG].push({
                    name: 'Eidolon 2',
                    value: 0.4,
                    source: index === i ? 'Self' : 'Cerydra',
                  })
                }
                deferRows(() => {
                  _.forEach(
                    [f.BASIC_SCALING, f.SKILL_SCALING, f.ULT_SCALING, f.TALENT_SCALING, f.MEMO_SKILL_SCALING],
                    (item) => {
                      addAllyExtra(
                        item,
                        hit(
                          TalentType.NONE,
                          `Military Merit Additional DMG`,
                          percent(talents.talent, 1) + (c >= 6 ? 3 : 0),
                          0,
                          { property: TalentProperty.ADD, sum: true, overrideIndex: index },
                        ),
                        { single: true },
                      )
                    },
                  )
                })
                if (form.peerage) {
                  f.SKILL_CD.push({ ...cd, source: index === i ? 'Self' : 'Cerydra' })
                  f.ALL_TYPE_RES_PEN.push({
                    name: 'Peerage',
                    value: percent(talents.skill, 1),
                    source: index === i ? 'Self' : 'Cerydra',
                  })
                  if (c >= 1) {
                    f.SKILL_DEF_PEN.push({
                      name: 'Eidolon 1',
                      value: 0.2,
                      source: index === i ? 'Self' : 'Cerydra',
                    })
                  }
                }
              }
            })
            return all
          },
        ),
      )
      if (+form.military_merit - 1 >= 0 && +form.military_merit - 1 !== index) {
        if (form.cerydra_a6) {
          base[Stats.SPD].push({
            name: 'Ascension 6 Passive',
            value: 20,
            source: 'Self',
          })
        }
        if (c >= 2) {
          base[Stats.ALL_DMG].push({
            name: 'Eidolon 2',
            value: 1.6,
            source: 'Self',
          })
        }
        if (c >= 6) {
          base.ALL_TYPE_RES_PEN.push({
            name: 'Eidolon 6',
            value: 0.2,
            source: 'Self',
          })
        }
      }
      if (a.a2) {
        globalCallback.push(
          effect(
            {
              id: '1412:kit:a2',
              label: 'CRIT DMG from ATK',
              source: 'Ascension 2 Passive',
              kind: 'threshold',
              weight: 999,
            },
            function (_1, _2, _3, a) {
              const base = _.max([a[index].getAtk() - 2000, 0])
              a[index][Stats.CRIT_DMG].push({
                name: 'Ascension 2 Passive',
                source: 'Self',
                value: _.min([(base / 100) * 0.18, 3.6]),
                base: `(${_.min([2000, base]).toLocaleString()} ÷ 100)`,
                multiplier: 0.18,
              })
              return a
            },
          ),
        )
      }
    },
  }),
)
