import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { output } from '@src/domain/stats'
import _, { add } from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { teamOptionGenerator } from '@src/core/utils/data_format'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { jadeText } from './text/Jade'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1314',
  'Jade',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  jadeText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'number',
        id: 'pawned',
        text: `Pawned Asset`,
        short: 'Pawned Asset',
        sub: a.a2 ? 'Stacks: CDMG+, ATK+' : 'Stacks: CDMG+',
        ...talents.talent,
        show: true,
        default: 3, // 1 for each enemy entering, of the 3 assumed
        min: 0,
        max: 50,
        unique: true,
      },
      {
        type: 'element',
        id: 'debt_collector',
        text: `Debt Collector`,
        short: 'Debt Collector',
        sub: 'Ally: SPD+, Additional DMG',
        ...talents.skill,
        show: true,
        default: '1',
        unique: true,
        duration: 3,
        options: teamOptionGenerator(team, true),
      },
      {
        type: 'toggle',
        id: 'jade_ult',
        text: `Ult FuA Multiplier Buff`,
        short: talents.ult.title,
        sub: 'FUA multiplier+',
        ...talents.ult,
        show: true,
        default: true,
      },
      {
        type: 'toggle',
        id: 'jade_c4',
        text: `E4 DEF PEN`,
        short: talents.c4.title,
        sub: 'E4: DEF PEN+',
        ...talents.c4,
        show: c >= 4,
        default: true,
        duration: 3,
      },
    ],
    teammate: ['debt_collector'],
    hits: (form) => ({
      BASIC_SCALING: [
        hit(TalentType.BA, 'Main Target', percent(talents.normal), 10, { sum: true }),
        hit(TalentType.BA, 'Adjacent', percent(talents.normal, 1), 5),
      ],
      ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true })],
      TALENT_SCALING: [
        hit(TalentType.TALENT, 'AoE', percent(talents.talent) + (form.jade_ult ? percent(talents.ult, 1) : 0), 10, {
          property: TalentProperty.FUA,
          sum: true,
          hitSplit: form.jade_ult ? [0.1, 0.1, 0.1, 0.1, 0.6] : [0.15, 0.15, 0.15, 0.15, 0.4],
        }),
      ],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.5, 20, { sum: true })],
    }),
    buffs: [
      {
        stat: Stats.CRIT_DMG,
        name: 'Talent',
        value: (f) => percent(talents.talent, 1) * f.pawned,
        when: (f) => f.pawned,
      },
      {
        stat: Stats.P_ATK,
        name: 'Ascension 2 Passive',
        value: (f) => 0.005 * f.pawned,
        when: (f) => f.pawned && a.a2,
      },
      {
        stat: Stats.CRIT_RATE,
        name: 'Eidolon 2',
        value: 0.18,
        when: (f) => f.pawned && f.pawned >= 15 && c >= 2,
      },
      {
        stat: StatsObjectKeys.TALENT_DMG,
        name: 'Eidolon 1',
        value: 0.32,
        when: () => c >= 1,
      },
      {
        stat: StatsObjectKeys.DEF_PEN,
        name: 'Eidolon 4',
        value: 0.12,
        when: (f) => f.jade_c4,
      },
    ],
    post: (base, form, _2, team) => {
      const dc = +form.debt_collector - 1
      const c6 = c >= 6 && dc >= 0
      if (c6)
        base.QUANTUM_RES_PEN.push({
          name: 'Eidolon 6',
          source: 'Self',
          value: 0.2,
        })
      const add = hit(TalentType.NONE, `Debt Collector's Additional DMG`, percent(talents.skill), 0, {
        property: TalentProperty.ADD,
        overrideIndex: index,
        sum: true,
      })
      _.forEach(team, (t, i) => {
        if (dc === i || (c6 && index === i)) {
          t.CALLBACK.push(
            output((x) => {
              _.forEach(
                [x.BASIC_SCALING, x.SKILL_SCALING, x.ULT_SCALING, x.TALENT_SCALING, x.MEMO_SKILL_SCALING],
                (s) => {
                  if (
                    _.some(s, (item) =>
                      _.includes([TalentProperty.NORMAL, TalentProperty.FUA, TalentProperty.ELATION], item.property),
                    )
                  ) {
                    s.push(add)
                  }
                },
              )
              return x
            }),
          )
        }
        if (dc === i + 10) {
          t.CALLBACK.push(
            output((x) => {
              _.forEach(
                [
                  x.BASIC_SCALING,
                  x.SKILL_SCALING,
                  x.ULT_SCALING,
                  x.TALENT_SCALING,
                  x.MEMO_SKILL_SCALING,
                  x.MEMO_TALENT_SCALING,
                ],
                (s) => {
                  if (_.some(s, (item) => _.includes([TalentProperty.SERVANT], item.property))) {
                    s.push(add)
                  }
                },
              )
              return x
            }),
          )
        }

        const collector = dc === i ? team[i] : dc === i + 10 ? (team[i].SUMMON_STATS as StatsObject) : null
        if (i !== index) {
          collector?.[Stats.SPD].push({
            name: 'Skill',
            source: 'Jade',
            value: 30,
          })
        }
      })
    },
  }),
)
