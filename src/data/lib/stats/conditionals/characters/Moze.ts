import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { mozeText } from './text/Moze'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1223',
  'Moze',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  mozeText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'prey',
        text: `Prey`,
        ...talents.talent,
        show: true,
        default: true,
        unique: true,
      },
      {
        type: 'toggle',
        id: 'moze_talent',
        text: `Technique DMG Bonus`,
        ...talents.technique,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'moze_c4',
        text: `E4 DMG Bonus`,
        ...talents.c4,
        show: c >= 4,
        default: true,
        duration: 2,
      },
    ],
    teammate: ['prey'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.15, 0.15, 0.7] }),
      ],
      SKILL_SCALING: [hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, { sum: true })],
      ULT_SCALING: [
        hit(TalentType.ULT, 'Single Target', percent(talents.ult), 30, {
          property: a.a6 ? TalentProperty.FUA : TalentProperty.NORMAL,
          sum: true,
        }),
      ],
      TALENT_SCALING: [
        hit(TalentType.TALENT, 'Single Target', percent(talents.talent, 1) + (c >= 6 ? 0.25 : 0), 10, {
          property: TalentProperty.FUA,
          sum: true,
          hitSplit: [0.08, 0.08, 0.08, 0.08, 0.08, 0.6],
        }),
      ],
    },
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: 'Talent',
        value: 0.3,
        when: (f) => f.moze_talent,
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Eidolon 4',
        value: 0.3,
        when: (f) => f.moze_c4,
      },
      {
        stat: StatsObjectKeys.ADD_DEBUFF,
        name: 'Prey',
        when: (f) => f.prey,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'Eidolon 2',
        value: 0.4,
        when: (f) => f.prey && c >= 2,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.FUA_VUL,
        name: 'Ascension 6 Passive',
        value: 0.25,
        when: (f) => f.prey && a.a6,
        to: 'team',
      },
    ],
    post: (base, form, _2, team) => {
      if (form.prey) {
        _.forEach(team, (t, i) => {
          if (i !== index) {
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
                const add = {
                  name: `Prey Additional DMG`,
                  value: [{ scaling: percent(talents.talent), multiplier: Stats.ATK }],
                  element: Element.LIGHTNING,
                  property: TalentProperty.ADD,
                  type: TalentType.NONE,
                  overrideIndex: index,
                  sum: true,
                }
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
              },
            )
          }
        })
      }
    },
  }),
)
