import { effect, output } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { rappaBText } from './text/Rappa_B'

const hit = hitsFor(Element.IMAGINARY)

export default defineKit(
  '1317',
  'Rappa',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  rappaBText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'sealform',
        text: `Sealform`,
        short: 'Sealform',
        sub: 'Enhanced Basic ATK',
        ...talents.ult,
        show: true,
        default: true,
        sync: true,
      },
      {
        type: 'number',
        id: 'rappa_charge',
        text: `Charge`,
        short: 'Charge',
        sub: 'Stacks: Talent Break DMG+',
        ...talents.talent,
        show: true,
        default: 10,
        max: c >= 6 ? 15 : 10,
        min: 0,
      },
      {
        type: 'toggle',
        id: 'rappa_a6',
        text: `A6 Break Vulnerability`,
        short: talents.a6.title,
        sub: 'Break Vulnerability+',
        ...talents.a6,
        show: a.a6,
        default: true,
        debuff: true,
        duration: 2,
      },
    ],
    hits: (form) => ({
      SKILL_SCALING: [hit(TalentType.SKILL, 'AoE', percent(talents.skill), 10, { hitSplit: [0.5, 0.5], sum: true })],
      TECHNIQUE_SCALING: [
        {
          name: 'Max Single Target DMG',
          value: [],
          multiplier: 5.6,
          element: Element.IMAGINARY,
          property: TalentProperty.BREAK,
          type: TalentType.TECH,
          sum: true,
        },
        {
          name: 'Main Target',
          value: [],
          multiplier: 2,
          element: Element.IMAGINARY,
          property: TalentProperty.BREAK,
          type: TalentType.TECH,
        },
        {
          name: 'Adjacent',
          value: [],
          multiplier: 1.8,
          element: Element.IMAGINARY,
          property: TalentProperty.BREAK,
          type: TalentType.TECH,
        },
      ],
      BASIC_SCALING: form.sealform
        ? [
            {
              name: 'Max Single Target DMG',
              value: [{ scaling: percent(talents.normal_alt), hits: 3, multiplier: Stats.ATK }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 25 + (c >= 2 ? 10 : 0),
              sum: true,
              weaknessBypass: 0.5,
            },
            {
              name: 'Blast Main Target',
              value: [{ scaling: percent(talents.normal_alt), multiplier: Stats.ATK }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 10 + (c >= 2 ? 5 : 0),
              weaknessBypass: 0.5,
            },
            {
              name: 'Blast Adjacent',
              value: [{ scaling: percent(talents.normal_alt, 1), multiplier: Stats.ATK }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 5,
              weaknessBypass: 0.5,
            },
            {
              name: 'Final AoE',
              value: [{ scaling: percent(talents.normal_alt), multiplier: Stats.ATK }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 5,
              weaknessBypass: 0.5,
            },
            {
              name: 'Talent Break DMG',
              value: [],
              multiplier: percent(talents.talent) + form.rappa_charge * percent(talents.talent, 1),
              element: Element.IMAGINARY,
              property: TalentProperty.BREAK,
              type: TalentType.TALENT,
              break: 2 + form.rappa_charge,
              sum: true,
              weaknessBypass: 1,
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
              hitSplit: [0.5, 0.5],
              sum: true,
            },
          ],
    }),
    buffs: [
      {
        stat: Stats.BE,
        name: 'Ultimate',
        value: percent(talents.ult),
        when: (f) => f.sealform,
      },
      {
        stat: StatsObjectKeys.BREAK_EFF,
        name: 'Ultimate',
        value: 0.5,
        when: (f) => f.sealform,
      },
      { stat: Stats.P_SPD, name: 'Eidolon 4', value: 0.12, when: (f) => f.sealform && c >= 4, to: 'team' },
      {
        stat: StatsObjectKeys.DEF_PEN,
        name: 'Eidolon 1',
        value: 0.15,
        when: (f) => f.sealform && c >= 1,
      },
      { flag: StatsObjectKeys.BA_ALT, when: (f) => f.sealform },
      { flag: StatsObjectKeys.SUPER_BREAK, when: (f) => a.a4 && f.sealform },
      {
        stat: StatsObjectKeys.BASIC_SUPER_BREAK,
        name: 'Ascension 6 Passive',
        value: 0.6,
        when: (f) => a.a4 && f.sealform,
      },
    ],
    post: (base, form, _2, team) => {
      _.last(team).CALLBACK.push(
        output(
          effect(
            {
              id: '1317:kit:a6',
              label: 'Rappa: Break Vulnerability from ATK',
              kind: 'snapshot',
              cross: true,
              weight: 99,
            },
            function (b, d, w, all) {
              const x = all[index]
              _.forEach(all, (item) => {
                if (form.rappa_a6) {
                  const base = _.min([_.max([0, x.getAtk() - 2400]) / 100, 8])
                  const multiplier = 0.01
                  const buff = {
                    name: 'Ascension 6 Passive',
                    source: 'Self',
                    value: 0.02 + base * multiplier,
                    max: base >= 8 || undefined,
                    base: `(${_.floor(base * 100).toLocaleString()} ÷ 100)`,
                    multiplier,
                    flat: '2%',
                  }
                  item.BREAK_VUL.push(buff)
                  item.SUMMON_STATS?.BREAK_VUL.push(buff)
                }
              })

              return b
            },
          ),
        ),
      )
    },
  }),
)
