import { effect, output } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { ruanMeiText } from './text/RuanMei'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '1303',
  'Ruan Mei',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  ruanMeiText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'overtone',
        text: `Overtone`,
        short: 'Overtone',
        sub: 'DMG+, Break Efficiency+',
        ...talents.skill,
        show: true,
        default: true,
        duration: 3,
        expireTurnStart: true,
      },
      {
        type: 'toggle',
        id: 'ruan_ult',
        text: `Petals to Stream, Repose in Dream`,
        short: talents.ult.title,
        sub: c >= 1 ? 'RES PEN+, E1: DEF PEN+' : 'All-Type RES PEN+',
        ...talents.ult,
        show: true,
        default: true,
        duration: c >= 6 ? 3 : 2,
        expireTurnStart: true,
      },
      {
        type: 'toggle',
        id: 'ruan_c4',
        text: `E4 Break Effect Bonus`,
        short: talents.c4.title,
        sub: 'E4: Break Effect+',
        ...talents.c4,
        show: c >= 4,
        default: true,
        duration: 3,
      },
    ],
    teammate: ['overtone', 'ruan_ult'],
    hits: {
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      ULT_SCALING: [
        {
          name: 'Thanatoplum Rebloom DMG',
          value: [],
          multiplier: percent(talents.ult, 1),
          element: Element.ICE,
          property: TalentProperty.BREAK,
          type: TalentType.NONE,
          sum: true,
        },
      ],
      TALENT_SCALING: [
        {
          name: 'Coordinate Break DMG',
          value: [],
          multiplier: percent(talents.talent, 1) + (c >= 6 ? 2 : 0),
          element: Element.ICE,
          property: TalentProperty.BREAK,
          type: TalentType.NONE,
          sum: true,
        },
      ],
    },
    buffs: [
      {
        stat: Stats.BE,
        name: 'Ascension 2 Passive',
        value: 0.2,
        when: () => a.a2,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
        name: 'Ultimate',
        value: percent(talents.ult),
        when: (f) => f.ruan_ult,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.ADD_DEBUFF,
        name: 'Thanatoplum Rebloom',
        when: (f) => f.ruan_ult,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.DEF_PEN,
        name: 'Eidolon 1',
        value: 0.2,
        when: (f) => f.ruan_ult && c >= 1,
        to: 'team',
      },
      {
        stat: Stats.BE,
        name: 'Eidolon 4',
        value: 1,
        when: (f) => f.ruan_c4,
      },
      {
        stat: Stats.P_SPD,
        name: 'Talent',
        value: percent(talents.talent),
        when: () => true,
        to: 'others',
      },
      { stat: Stats.P_ATK, name: 'Eidolon 2', value: 0.4, when: (_f, _x, { broken }) => broken && c >= 2, to: 'team' },
    ],
    post: (base, form, _2, team) => {
      if (form.overtone) {
        _.forEach(team, (t, i) => {
          t.CALLBACK.push(
            output(
              effect({ id: '1303:kit:a6', label: 'Ruan Mei: Skill DMG from Break Effect', kind: 'aura' }, (x) => {
                const buff = {
                  name: 'Skill',
                  source: i === index ? 'Self' : 'Ruan Mei',
                  value:
                    percent(talents.skill) +
                    (a.a6 ? _.min([(_.max([base.getValue(Stats.BE) - 1.2, 0]) / 0.1) * 0.06, 0.36]) : 0),
                  flat: toPercentage(percent(talents.skill)),
                  base: toPercentage(_.min([_.max([base.getValue(Stats.BE) - 1.2, 0]) / 0.1, 0.6])),
                  multiplier: a.a6 ? 0.06 : 0,
                }
                x[Stats.ALL_DMG].push(buff)
                if (x.SUMMON_STATS) {
                  x.SUMMON_STATS[Stats.ALL_DMG].push(buff)
                }

                return x
              }),
            ),
          )
          const efficiency = {
            name: 'Skill',
            source: i === index ? 'Self' : 'Ruan Mei',
            value: 0.5,
          }
          t.BREAK_EFF.push(efficiency)
          t.SUMMON_STATS?.BREAK_EFF.push(efficiency)
        })
      }
    },
  }),
)
