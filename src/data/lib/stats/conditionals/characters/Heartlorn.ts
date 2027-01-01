import { addDebuff, findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, PathType, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { teamOptionGenerator } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { effect, output } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { heartlornText } from './text/Heartlorn'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1602',
  'Hearthlorn',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
    finality: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  heartlornText,
  ({ c, a, talents, team, index }) => {
    const filmset = _.some(team, (cc) => findCharacter(cc.cId)?.path === PathType.FINALITY) ? 'finality' : 'trailblaze'
    return {
      content: [
        {
          type: 'element',
          id: 'first_mate',
          text: `First Mate`,
          short: 'First Mate',
          sub: a.a4 ? 'Ally: CR+, CDMG+' : 'Ally: CDMG+',
          ...talents.skill,
          show: true,
          default: '1',
          options: _.filter(teamOptionGenerator(team), (item) => item.value !== (index + 1).toString()),
        },
        {
          type: 'number',
          id: 'course',
          text: `Course`,
          short: 'Course',
          sub: 'Stacks: CDMG+',
          ...talents.skill,
          show: true,
          default: 20,
          min: 0,
          max: c >= 2 ? 30 : 20,
        },
        {
          type: 'toggle',
          id: 'heartlorn_talent_ot',
          text: `Off-Turn Skill DMG Bonus`,
          short: 'Skill DMG Boost',
          sub: 'Off-turn: Skill DMG+',
          ...talents.talent,
          show: true,
          default: false,
        },
        {
          type: 'toggle',
          id: 'heartlorn_ult',
          text: `Ult All-Type RES PEN`,
          short: 'All-Type RES PEN Boost',
          sub: 'All-Type RES PEN+',
          ...talents.ult,
          show: true,
          default: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'heartlorn_talent',
          text: `Overture C-Time Boost`,
          short: 'Contra-Time DMG Boost',
          sub: 'Contra-Time DMG+',
          ...talents.talent,
          show: filmset === 'finality',
          default: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'heartlorn_c1',
          text: `E1 DEF Reduction`,
          short: 'DEF Reduction',
          sub: 'E1: Enemy DEF−',
          ...talents.c1,
          show: c >= 1,
          default: true,
          duration: 3,
          debuff: true,
        },
      ],
      teammate: ['first_mate', 'course', 'heartlorn_ult', 'heartlorn_talent', 'heartlorn_talent_ot', 'heartlorn_c1'],
      hits: {
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'AoE', percent(talents.skill_alt), 10, { sum: c < 6, spendsSp: false }),
          ...(c >= 6
            ? [
                {
                  name: 'DMG per Bounce',
                  value: [{ scaling: 1.2, multiplier: Stats.ATK }],
                  element: Element.PHYSICAL,
                  property: TalentProperty.NORMAL,
                  type: TalentType.SKILL,
                },
                {
                  name: 'Total E6 DMG',
                  value: [
                    { scaling: percent(talents.skill_alt), multiplier: Stats.ATK },
                    { scaling: 1.2, multiplier: Stats.ATK, hits: 3 },
                  ],
                  element: Element.PHYSICAL,
                  property: TalentProperty.NORMAL,
                  type: TalentType.SKILL,
                  sum: true,
                },
              ]
            : []),
        ],
        ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult, 1), 20, { sum: true })],
        TALENT_SCALING: [
          ...(a.a4
            ? [
                {
                  name: 'AoE FUA',
                  value: [{ scaling: percent(talents.skill_alt), multiplier: Stats.ATK }],
                  element: Element.PHYSICAL,
                  property: TalentProperty.FUA,
                  type: TalentType.SKILL,
                  break: 10,
                  sum: c < 6,
                },
              ]
            : []),
          ...(a.a4 && c >= 6
            ? [
                {
                  name: 'DMG per Bounce',
                  value: [{ scaling: 1.2, multiplier: Stats.ATK }],
                  element: Element.PHYSICAL,
                  property: TalentProperty.FUA,
                  type: TalentType.SKILL,
                },
                {
                  name: 'Total E6 DMG',
                  value: [
                    { scaling: percent(talents.skill_alt), multiplier: Stats.ATK },
                    { scaling: 1.2, multiplier: Stats.ATK, hits: 3 },
                  ],
                  element: Element.PHYSICAL,
                  property: TalentProperty.FUA,
                  type: TalentType.SKILL,
                  sum: true,
                },
              ]
            : []),
        ],
      },
      buffs: [
        {
          stat: Stats.CRIT_DMG,
          name: 'Skill',
          value: (f) => percent(talents.skill) + percent(talents.skill, 1) * f.course,
          when: (f) => +f.first_mate - 1 >= 0,
        },
        {
          stat: Stats.CRIT_RATE,
          name: 'Ascension 4 Passive',
          value: 1,
          when: (f) => +f.first_mate - 1 >= 0 && a.a4,
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: 'Ultimate',
          value: percent(talents.ult),
          when: (f) => f.heartlorn_ult,
        },
        {
          stat: StatsObjectKeys.DEF_REDUCTION,
          name: 'Eidolon 1',
          value: 0.15,
          when: (f) => f.heartlorn_c1,
          debuff: DebuffTypes.DEF_RED,
        },
        {
          stat: Stats.P_SPD,
          name: 'Eidolon 2',
          value: 0.2,
          when: () => c >= 2,
        },
        { flag: StatsObjectKeys.SKILL_ALT, when: () => true },
      ],
      self: (base, form, { globalMod }) => {
        if (c >= 6 && +form.first_mate - 1 >= 0) {
          if (filmset === 'trailblaze') {
            base.SKILL_DMG.push({
              name: 'Talent',
              source: 'Self',
              value: percent(talents.talent) + (c >= 2 ? form.course * 0.02 : 0) + (form.heartlorn_talent_ot ? 0.3 : 0),
            })
            if (c >= 6) {
              base.SKILL_MULT.push({
                original: true,
                name: 'Eidolon 6',
                source: 'Self',
                value: 0.2,
              })
            }
          } else {
            base.CONTRA_TIME_BOOST.push({
              name: 'Talent',
              source: 'Self',
              value: percent(talents.talent, 1) + (c >= 2 ? form.course * 0.01 : 0),
            })
            if (globalMod.finality) {
              base.CONTRA_TIME_OVERRIDE = true
            }
            if (c >= 6) {
              base.CONTRA_AMP.push({
                name: 'Eidolon 6',
                source: 'Self',
                value: 0.15,
              })
            }
          }
          if (form.heartlorn_talent && filmset === 'finality') {
            base.CONTRA_TIME_BOOST.push({
              name: 'Contra-Time Overture',
              source: 'Self',
              value: 0.15,
            })
          }
        }
        if (filmset === 'trailblaze') {
          base[Stats.CRIT_DMG].push({
            name: 'Talent',
            source: 'Self',
            value: 0.35,
          })
        } else {
          base.BASE_CONTRA_TIME.push({
            name: 'Talent',
            source: 'Self',
            value: 0.15,
          })
          if (globalMod.finality) {
            base.CONTRA_MODE = 'time'
            base.CONTRA_TIME_OVERRIDE = true
          }
        }
      },
      shared: (base, form, _2, { debuffs, globalMod }, own) => {
        _.forEach(team, (x, i) => {
          if (+form.first_mate - 1 === i && x?.cId === base.ID && x?.cId !== own.ID && !base.SUMMON_ID) {
            base[Stats.CRIT_DMG].push({
              name: 'Skill',
              source: 'Heartlorn',
              value: percent(talents.skill) + percent(talents.skill, 1) * form.course,
            })
            if (form.heartlorn_talent && filmset === 'finality') {
              base.CONTRA_TIME_BOOST.push({
                name: 'Contra-Time Overture',
                source: 'Heartlorn',
                value: 0.15,
              })
            }
            if (filmset === 'trailblaze') {
              base.SKILL_DMG.push({
                name: 'Talent',
                source: 'Heartlorn',
                value:
                  percent(talents.talent) + (c >= 2 ? form.course * 0.02 : 0) + (form.heartlorn_talent_ot ? 0.3 : 0),
              })
              if (c >= 6) {
                base.SKILL_MULT.push({
                  original: true,
                  name: 'Eidolon 6',
                  source: 'Heartlorn',
                  value: 0.2,
                })
              }
            } else {
              base.CONTRA_TIME_BOOST.push({
                name: 'Talent',
                source: 'Heartlorn',
                value: percent(talents.talent, 1) + (c >= 2 ? form.course * 0.01 : 0),
              })
              if (c >= 6) {
                base.CONTRA_AMP.push({
                  name: 'Eidolon 6',
                  source: 'Heartlorn',
                  value: 0.15,
                })
              }
              if (globalMod.finality) {
                base.CONTRA_TIME_OVERRIDE = true
              }
            }
          }
        })
        if (form.heartlorn_ult) {
          base.ALL_TYPE_RES_PEN.push({
            name: 'Ultimate',
            source: 'Heartlorn',
            value: percent(talents.ult),
          })
        }
        if (filmset === 'trailblaze') {
          base[Stats.CRIT_DMG].push({
            name: 'Talent',
            source: 'Heartlorn',
            value: 0.35,
          })
        } else {
          base.BASE_CONTRA_TIME.push({
            name: 'Finality Skill',
            source: 'Heartlorn',
            value: 0.15,
          })
        }
        if (form.heartlorn_c1) {
          base.DEF_REDUCTION.push({
            name: 'Eidolon 1',
            source: 'Self',
            value: 0.15,
          })
          addDebuff(debuffs, DebuffTypes.DEF_RED)
        }
      },
      post: (base, _1, _2, _3, _4, globalCallback) => {
        globalCallback.push(
          output(
            effect(
              { id: '1602:kit:a6', label: 'Heartlorn: DMG from SPD', kind: 'threshold', weight: 999 },
              function (_x, _d, _w, all) {
                const spd = all[index].getSpd()
                if (spd >= 120 && a.a6) {
                  all[index][Stats.ALL_DMG].push({
                    name: `Ascension 6 Passive`,
                    source: 'Self',
                    value: (0.3 + _.min([spd - 120, 200]) * 0.01) * (c >= 4 ? 2 : 1),
                    base: _.floor(_.min([spd - 120, 200]), 1).toLocaleString(),
                    multiplier: c >= 4 ? 0.02 : 0.01,
                    flat: c >= 4 ? `60%` : `30%`,
                  })
                }

                return all
              },
            ),
          ),
        )
      },
    }
  },
)
