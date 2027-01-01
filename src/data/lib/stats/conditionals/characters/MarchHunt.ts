import { StatsObjectKeys } from '../../baseConstant'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { PathType } from '../../../../../domain/constant'
import { teamOptionGenerator } from '@src/core/utils/data_format'
import { defineKit, hitsFor, percent } from '../kit'
import { marchHuntText } from './text/MarchHunt'

const hit = hitsFor(Element.IMAGINARY)

export default defineKit(
  '1224',
  'March 7th',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  marchHuntText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'march_enhance',
        text: `Enhanced Basic ATK`,
        short: talents.talent.title,
        sub: 'Enhanced Basic ATK, DMG+',
        ...talents.talent,
        show: true,
        default: true,
        sync: true,
      },
      {
        type: 'toggle',
        id: 'h_march_ult',
        unique: true,
        text: `Ult Enhanced Basic ATK`,
        short: talents.ult.title,
        sub: 'Enhanced Basic: more hits',
        ...talents.ult,
        show: true,
        default: true,
      },
      {
        type: 'toggle',
        id: 'h_march_c6',
        text: `E6 CRIT DMG Bonus`,
        short: talents.c6.title,
        sub: 'E6: Basic CDMG+',
        ...talents.c6,
        show: c >= 6,
        default: true,
      },
      {
        type: 'element',
        id: 'march_master',
        text: `March's Shifu`,
        short: 'Shifu',
        sub: 'Ally: SPD+, March bonus',
        ...talents.skill,
        show: true,
        default: '1',
        options: _.filter(teamOptionGenerator(team, true), (item) => item.value !== (index + 1).toString()),
      },
      {
        type: 'toggle',
        id: 'h_march_a6',
        text: `A6 Shifu's Bonus`,
        short: talents.a6.title,
        sub: 'Shifu: CDMG+, Break Effect+',
        ...talents.a6,
        duration: 2,
        show: a.a6,
        default: true,
      },
    ],
    teammate: ['march_master', 'h_march_a6'],
    hits: (form) => ({
      ULT_SCALING: [hit(TalentType.ULT, 'Single Target', percent(talents.ult), 30, { sum: true })],
      BASIC_SCALING: form.march_enhance
        ? [
            {
              name: 'Base DMG',
              value: [
                {
                  scaling: percent(talents.normal_alt),
                  hits: form.h_march_ult ? 5 : 3,
                  multiplier: Stats.ATK,
                },
              ],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 5 * (form.h_march_ult ? 5 : 3),
              hitSplit: Array(form.h_march_ult ? 5 : 3).fill(1 / (form.h_march_ult ? 5 : 3)),
            },
            {
              name: 'DMG Per Hit',
              value: [{ scaling: percent(talents.normal_alt), multiplier: Stats.ATK }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 5,
              chance: { base: form.h_march_ult ? 0.8 : 0.6, fixed: true },
            },
            {
              name: 'Max Single Target DMG',
              value: [
                {
                  scaling: percent(talents.normal_alt),
                  multiplier: Stats.ATK,
                  hits: form.h_march_ult ? 8 : 6,
                },
              ],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 5 * (form.h_march_ult ? 8 : 6),
              chance: { base: (form.h_march_ult ? 0.8 : 0.6) ** 3, fixed: true },
              sum: true,
              hitSplit: Array(form.h_march_ult ? 8 : 6).fill(1 / (form.h_march_ult ? 8 : 6)),
            },
          ]
        : [
            {
              name: 'Single Target',
              value: [{ scaling: percent(talents.normal), multiplier: Stats.ATK }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 10,
              sum: true,
              hitSplit: [0.4, 0.6],
            },
          ],
    }),
    buffs: [
      { flag: StatsObjectKeys.BA_ALT, when: (f) => f.march_enhance },
      { stat: Stats.ALL_DMG, name: `Talent`, value: percent(talents.talent), when: (f) => f.march_enhance },
      { stat: StatsObjectKeys.BASIC_CD, name: `Eidolon 6`, value: 0.5, when: (f) => f.march_enhance && f.h_march_c6 },
    ],
    shared: (base, form) => {
      const aIndex = _.findIndex(team, (item) => item?.cId === base.ID) + (base.SUMMON_ID ? 10 : 0)
      if (+form.march_master - 1 === aIndex && form.h_march_a6) {
        base[Stats.CRIT_DMG].push({
          name: `Ascension 6 Passive`,
          source: 'March 7th',
          value: 0.6,
        })
        base[Stats.BE].push({
          name: `Ascension 6 Passive`,
          source: 'March 7th',
          value: 0.36,
        })
      }
    },
    post: (base, form, _2, team) => {
      const memoTarget = +form.march_master >= 11
      const masterIndex = +form.march_master - (memoTarget ? 11 : 1)
      const target = memoTarget ? team[masterIndex].SUMMON_STATS : team[masterIndex]
      if (masterIndex >= 0) {
        target[Stats.P_SPD].push({
          name: 'Skill',
          source: 'March 7th',
          value: percent(talents.skill),
        })
        if (c >= 1)
          base[Stats.P_SPD].push({
            name: 'Eidolon 1',
            source: 'Self',
            value: 0.1,
          })
        if (c >= 2)
          base.SKILL_SCALING.push({
            name: `E2 FuA DMG`,
            value: [{ scaling: 0.6, multiplier: Stats.ATK }],
            element: Element.IMAGINARY,
            property: TalentProperty.FUA,
            type: TalentType.NONE,
            break: 15,
            sum: true,
            hitSplit: [0.4, 0.6],
          })
        if (
          _.includes(
            [PathType.DESTRUCTION, PathType.HUNT, PathType.ERUDITION, PathType.REMEMBRANCE, PathType.ELATION],
            team[masterIndex].PATH,
          )
        ) {
          const add = {
            name: `${target.NAME}'s Additional DMG`,
            value: [{ scaling: percent(talents.skill, 1), multiplier: Stats.ATK }],
            element: team[masterIndex].ELEMENT,
            property: TalentProperty.ADD,
            type: TalentType.NONE,
            sum: true,
          }
          base.BASIC_SCALING.push(
            { ...add, multiplier: form.h_march_ult ? 5 : 3, sum: false },
            {
              ...add,
              name: `${target.NAME}'s Maximum Additional DMG`,
              multiplier: form.h_march_ult ? 8 : 6,
            },
          )
          if (c >= 2) base.SKILL_SCALING.push(add)
        } else {
          base.BASIC_SCALING = _.map(base.BASIC_SCALING, (item) => ({ ...item, break: item.break * 2 }))
          if (c >= 2) base.SKILL_SCALING = _.map(base.SKILL_SCALING, (item) => ({ ...item, break: item.break * 2 }))
        }
      }
    },
  }),
)
