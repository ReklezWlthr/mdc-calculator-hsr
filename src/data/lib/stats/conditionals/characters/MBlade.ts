import { addDebuff, findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { PathType } from '../../../../../domain/constant'
import { ordered, output } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent, hitsFor } from '../kit'
import { mBladeText } from './text/MBlade'

const hit = hitsFor(Element.FIRE, Stats.HP)

export default defineKit(
  '1507',
  'Mortenax Blade',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  mBladeText,
  ({ c, a, talents, team }) => {
    const nihilityCount = _.filter(team, (t) => findCharacter(t.cId)?.path === PathType.NIHILITY)?.length || 1
    return {
      content: [
        {
          type: 'toggle',
          id: 'mblade_ult',
          text: `Infinite Fury`,
          short: 'Infinite Fury',
          sub: a.a6 ? 'Enhanced attacks, DMG+' : 'Enhanced attacks',
          ...talents.ult,
          show: true,
          default: true,
          sync: true,
        },
        {
          type: 'toggle',
          id: 'balefire_bind',
          text: `Balefire Bind`,
          short: 'Balefire Bind',
          sub: 'Enemy DEF−, Vulnerability+',
          ...talents.ult,
          show: true,
          default: true,
          duration: 2,
          debuff: true,
        },
        {
          type: 'toggle',
          id: 'mblade_tech',
          text: `Technique DMG Reduction`,
          short: talents.technique.title,
          sub: 'DMG Reduction+',
          ...talents.technique,
          show: true,
          default: true,
          duration: 2,
        },
      ],
      teammate: ['balefire_bind'],
      hits: (form) => ({
        BASIC_SCALING: [
          hit(
            TalentType.BA,
            'Single Target',
            form.mblade_ult ? percent(talents.normal_alt) : percent(talents.normal),
            10,
            { sum: true, hitSplit: form.mblade_ult ? [0.2, 0.2, 0.2, 0.2, 0.2] : undefined },
          ),
        ],
        SKILL_SCALING: [
          hit(
            TalentType.SKILL,
            'Total Single Target DMG',
            [
              { scaling: percent(talents.skill), multiplier: Stats.HP },
              { scaling: percent(talents.skill, 1), hits: 4, multiplier: Stats.HP },
            ],
            30,
            { sum: true, spendsSp: false },
          ),
          hit(TalentType.SKILL, 'AoE', percent(talents.skill), 10),
          hit(TalentType.SKILL, 'DMG per Bounce', percent(talents.skill, 1), 5),
        ],
        TALENT_SCALING: [
          hit(
            TalentType.SKILL,
            'Total Single Target DMG',
            [
              { scaling: percent(talents.skill), multiplier: Stats.HP },
              { scaling: percent(talents.skill, 1), hits: 4, multiplier: Stats.HP },
            ],
            30,
            { property: TalentProperty.FUA, sum: true },
          ),
          hit(TalentType.SKILL, 'AoE', percent(talents.skill), 10, { property: TalentProperty.FUA }),
          hit(TalentType.SKILL, 'DMG per Bounce', percent(talents.skill, 1), 5, { property: TalentProperty.FUA }),
        ],
        ULT_SCALING: form.mblade_ult
          ? [
              hit(TalentType.ULT, 'AoE', percent(talents.ult_alt), 20, {
                property: c >= 2 ? TalentProperty.FUA : TalentProperty.NORMAL,
                sum: true,
                multiplier: c >= 6 ? 1.5 : 1,
              }),
            ]
          : [],
      }),
      buffs: [
        {
          stat: StatsObjectKeys.FUA_DMG,
          name: `Eidolon 2`,
          value: 0.75,
          when: () => c >= 2,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.DMG_REDUCTION,
          name: `Technique`,
          value: 0.9,
          when: (f) => f.mblade_tech,
        },
        {
          stat: Stats.ALL_DMG,
          name: `Ascension 6 Passive`,
          value: c >= 4 ? 1 : 0.5,
          when: (f) => f.mblade_ult && a.a6,
          to: 'others',
        },
        {
          stat: StatsObjectKeys.ULT_DMG,
          name: `Ascension 6 Passive`,
          value: 0.75,
          when: (f) => f.mblade_ult && a.a6 && nihilityCount > 1,
          to: 'others',
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_RED,
          name: `Eidolon 1`,
          value: 0.2,
          when: (f) => f.mblade_ult && c >= 1,
          to: 'others',
        },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Balefire Bind`,
          value: percent(talents.ult, 1),
          when: (f) => f.balefire_bind,
          to: 'others',
        },
        {
          stat: StatsObjectKeys.DEF_REDUCTION,
          name: `Balefire Bind`,
          value: percent(talents.ult),
          when: (f) => f.balefire_bind,
          to: 'others',
        },
        { flag: StatsObjectKeys.COUNTDOWN, set: 70, when: () => true },
        { flag: StatsObjectKeys.BA_ALT, when: (f) => f.mblade_ult },
        { flag: StatsObjectKeys.ULT_ALT, when: (f) => f.mblade_ult },
      ],
      self: (base, form, { debuffs }) => {
        if (form.mblade_ult) {
          base[Stats.CRIT_RATE].push({
            name: `Infinite Fury`,
            source: 'Self',
            value: 0.2,
          })
          base[Stats.CRIT_DMG].push({
            name: `Infinite Fury`,
            source: 'Self',
            value: percent(talents.ult, 2),
          })
          if (a.a4) {
            base.DMG_REDUCTION.push({
              name: `Ascension 4 Passive`,
              source: 'Self',
              value: 0.5,
            })
            base.I_HEAL.push({
              name: `Ascension 4 Passive`,
              source: 'Self',
              value: 0.5,
            })
          }
          if (a.a6) {
            if (nihilityCount > 1) {
              base[Stats.ALL_DMG].push({
                name: `Ascension 6 Passive`,
                source: 'Self',
                value: c >= 4 ? 1 : 0.5,
              })
              base.ULT_DMG.push({
                name: `Ascension 6 Passive`,
                source: 'Self',
                value: 0.75,
              })
            } else {
              base[Stats.ALL_DMG].push({
                name: `Ascension 6 Passive`,
                source: 'Self',
                value: c >= 4 ? 1.75 : 1.25,
              })
            }
          }
          if (c >= 1) {
            base.ALL_TYPE_RES_RED.push({
              name: `Eidolon 1`,
              source: 'Self',
              value: 0.2,
            })
            addDebuff(debuffs, DebuffTypes.OTHER)
          }
        }
        if (form.balefire_bind) {
          base.VULNERABILITY.push({
            name: `Balefire Bind`,
            source: 'Self',
            value: percent(talents.ult, 1),
          })
          addDebuff(debuffs, DebuffTypes.OTHER)
          base.DEF_REDUCTION.push({
            name: `Balefire Bind`,
            source: 'Self',
            value: percent(talents.ult),
          })
          addDebuff(debuffs, DebuffTypes.DEF_RED)
        }
      },
      post: (base, _1, _2, _3, _4, globalCallback) => {
        if (c >= 2) {
          globalCallback.push(
            output(
              ordered(999, function (_b, _d, _w, all) {
                _.forEach(all, (t) => {
                  t.ULT_SCALING = _.map(t.ULT_SCALING, (s) =>
                    s.property === TalentProperty.NORMAL ? { ...s, property: TalentProperty.FUA } : s,
                  )
                })
                return all
              }),
            ),
          )
        }
      },
    }
  },
)
