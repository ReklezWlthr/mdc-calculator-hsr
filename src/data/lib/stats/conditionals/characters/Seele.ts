import { afterAllRows, trueCopy } from '../../trueDmg'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { seeleText } from './text/Seele'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1102',
  'Seele',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  seeleText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'resurgence',
        text: `Amplification State`,
        short: 'Amplification',
        sub: a.a4 ? 'DMG+, Quantum RES PEN+' : 'DMG+',
        ...talents.talent,
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'seele_spd',
        text: `Skill SPD Boost`,
        short: talents.skill.title,
        sub: 'SPD+',
        ...talents.skill,
        show: c < 2,
        default: true,
        duration: 3,
      },
      {
        type: 'number',
        id: 'seele_spd',
        text: `Skill SPD Boost`,
        short: talents.skill.title,
        sub: 'Stacks: SPD+',
        ...talents.skill,
        show: c >= 2,
        default: 1,
        min: 0,
        max: 2,
      },
      {
        type: 'number',
        id: 'seele_a2',
        text: `A2 Dmg Bonus Stack`,
        short: talents.a2.title,
        sub: 'Stacks: DMG+',
        ...talents.a2,
        show: a.a2,
        default: 1,
        min: 0,
        max: 3,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'seele_c1',
        text: `E1 CRIT Rate & DEF PEN`,
        short: talents.c1.title,
        sub: 'E1: CR+, DEF PEN+',
        ...talents.c1,
        show: c >= 1,
        default: false,
      },
      {
        type: 'toggle',
        id: 'seele_c6',
        text: `Butterfly Flurry`,
        short: 'Butterfly Flurry',
        sub: 'E6: extra True DMG',
        ...talents.c6,
        show: c >= 6,
        default: true,
        debuff: true,
      },
    ],
    teammate: ['seele_c6'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
          energy: 20,
          sum: true,
          hitSplit: [0.3, 0.7],
        }),
      ],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, {
          energy: 30,
          sum: true,
          hitSplit: [0.2, 0.1, 0.1, 0.6],
        }),
      ],
      ULT_SCALING: [hit(TalentType.ULT, 'Single Target', percent(talents.ult), 30, { energy: 5, sum: true })],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'Single Target', percent(talents.skill), 20, { sum: true, cr: 1 })],
    },
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: `Talent`,
        value: percent(talents.talent),
        when: (f) => f.resurgence,
      },
      {
        stat: StatsObjectKeys.QUANTUM_RES_PEN,
        name: `Ascension 4 Passive`,
        value: 0.25,
        when: (f) => f.resurgence && a.a4,
      },
      {
        stat: Stats.P_SPD,
        name: `Skill`,
        value: (f) => f.seele_spd * 0.25,
        when: (f) => f.seele_spd,
      },
      {
        stat: Stats.ALL_DMG,
        name: `Ascension 2 Passive`,
        value: (f) => 0.5 * f.seele_a2,
        when: (f) => f.seele_a2,
      },
      {
        stat: Stats.CRIT_RATE,
        name: `Eidolon 1`,
        value: 0.15,
        when: (f) => f.seele_c1,
      },
      {
        stat: StatsObjectKeys.DEF_PEN,
        name: `Eidolon 1`,
        value: 0.2,
        when: (f) => f.seele_c1,
      },
      {
        stat: StatsObjectKeys.ADD_DEBUFF,
        name: 'Butterfly Flurry',
        when: (f) => f.seele_c6,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
    ],
    post: (base, form, _2, _3, _4, globalCallback) => {
      if (form.seele_c6) {
        afterAllRows(globalCallback, (all) => {
          const ult = _.find(all[index].ULT_SCALING, { name: 'Single Target' })
          _.forEach(all, (t) => {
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
                  ...trueCopy(ult, 0.3, ''),
                  name: 'Blutterfly Flurry Additional DMG',
                  type: TalentType.NONE,
                  break: undefined,
                  energy: undefined,
                  overrideIndex: index,
                  sum: true,
                }
                if (
                  _.some(s, (item) =>
                    _.includes([TalentProperty.NORMAL, TalentProperty.FUA, TalentProperty.ELATION], item.property),
                  )
                ) {
                  s.push(add)
                }
                if (_.some(s, (item) => item.property === TalentProperty.SERVANT)) {
                  s.push({
                    ...add,
                    name: add.name + ` (${t.SUMMON_STATS?.NAME})`,
                  })
                }
              },
            )
          })
        })
      }
    },
  }),
)
