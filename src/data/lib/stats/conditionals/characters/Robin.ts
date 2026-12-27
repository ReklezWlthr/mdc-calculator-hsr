import _, { add } from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { effect, deferRows } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { calcScaling } from '@src/core/utils/calculator'
import { defineKit, flat, hitsFor, percent } from '../kit'
import { robinText } from './text/Robin'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1309',
  'Robin',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  robinText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'aria',
        text: `Aria`,
        ...talents.skill,
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'concerto',
        text: `Concerto`,
        ...talents.ult,
        show: true,
        default: true,
      },
      {
        type: 'toggle',
        id: 'robin_c6',
        text: `E6 Enhanced Add DMG`,
        ...talents.c6,
        show: c >= 6,
        default: true,
      },
    ],
    teammate: ['aria', 'concerto', 'robin_c6'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.33, 0.33, 0.34] }),
      ],
    },
    buffs: [
      {
        stat: Stats.CRIT_DMG,
        name: 'Talent',
        value: percent(talents.talent),
        when: () => true,
        to: 'team',
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Skill',
        value: percent(talents.skill),
        when: (f) => f.aria,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.FUA_CD,
        name: 'Ultimate',
        value: 0.25,
        when: (f) => f.concerto && a.a4,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
        name: 'Eidolon 1',
        value: 0.24,
        when: (f) => f.concerto && c >= 1,
        to: 'team',
      },
      {
        stat: Stats.P_SPD,
        name: 'Eidolon 2',
        value: 0.16,
        when: (f) => f.concerto && c >= 2,
        to: 'team',
      },
      {
        stat: Stats.E_RES,
        name: 'Eidolon 4',
        value: 0.5,
        when: (f) => f.concerto && c >= 4,
        to: 'team',
      },
    ],
    post: (base, form, _2, team, _4, globalCallback) => {
      if (form.concerto) {
        globalCallback.push(
          effect(
            { id: '1309:kit:concerto', label: 'Team ATK from own ATK', source: 'Ultimate', kind: 'aura', weight: 99 },
            function (_b, _d, _w, a) {
              const atk = a[index].getAtk(true)
              _.forEach(a, (x, i) => {
                const multiplier = percent(talents.ult)
                const xATK = {
                  name: 'Ultimate',
                  source: index === i ? 'Self' : 'Robin',
                  value: multiplier * atk,
                  base: atk,
                  multiplier,
                }
                const bATK = {
                  name: 'Ultimate',
                  source: index === i ? 'Self' : 'Robin',
                  value: flat(talents.ult, 1),
                  flat: flat(talents.ult, 1),
                }
                x.X_ATK.push(xATK)
                x[Stats.ATK].push(bATK)
                if (x.SUMMON_STATS) {
                  x.SUMMON_STATS.X_ATK.push(xATK)
                  x.SUMMON_STATS[Stats.ATK].push(bATK)
                }
                deferRows(() => {
                  if (index !== i)
                    _.forEach(
                      [
                        team[i].BASIC_SCALING,
                        team[i].SKILL_SCALING,
                        team[i].ULT_SCALING,
                        team[i].TALENT_SCALING,
                        team[i].MEMO_SKILL_SCALING,
                        team[i].MEMO_TALENT_SCALING,
                      ],
                      (s) => {
                        const add = hit(
                          TalentType.NONE,
                          "Concerto's Additional DMG",
                          calcScaling(0.72, 0.048, talents.ult.level, 'curved'),
                          0,
                          {
                            property: TalentProperty.ADD,
                            overrideIndex: index,
                            overrideCr: 1,
                            overrideCd: form.robin_c6 ? 6 : 1.5,
                            sum: true,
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
                            name: add.name + ` (${team[i].SUMMON_STATS?.NAME})`,
                          })
                        }
                      },
                    )
                })
              })
              return a
            },
          ),
        )
      }
    },
  }),
)
