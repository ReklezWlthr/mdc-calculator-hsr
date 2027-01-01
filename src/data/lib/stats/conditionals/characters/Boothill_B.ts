import { effect } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { boothillBText } from './text/Boothill_B'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1315',
  'Boothill',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  boothillBText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'number',
        id: 'trickshot',
        text: `Pocket Trickshot Stacks`,
        short: 'Pocket Trickshot',
        sub: 'Stacks: Break DMG+',
        ...talents.talent,
        show: true,
        default: 1,
        min: 0,
        max: 3,
        unique: true,
      },
      {
        type: 'toggle',
        id: 'boothill_implant',
        text: `Physical Weakness Implant`,
        short: 'Extra Physical Weakness',
        sub: 'Physical Weakness+',
        ...talents.ult,
        show: true,
        default: true,
        debuff: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'standoff',
        text: `Standoff`,
        short: 'Standoff',
        sub: 'Enhanced Basic ATK, Vul+',
        ...talents.skill,
        show: true,
        default: true,
        debuff: true,
        duration: 2,
        expireTurnStart: true,
      },
      {
        type: 'toggle',
        id: 'boothill_c2',
        text: `E2 Break Effect Bonus`,
        short: talents.c2.title,
        sub: 'E2: Break Effect+',
        ...talents.c2,
        show: c >= 2,
        default: true,
        duration: 2,
      },
    ],
    teammate: ['boothill_implant'],
    hits: (form, { broken }) => {
      const breakScale =
        form.trickshot === 3
          ? percent(talents.talent, 2)
          : form.trickshot === 2
            ? percent(talents.talent, 1)
            : percent(talents.talent)
      const c6Scale =
        c >= 6
          ? [
              {
                name: 'Adjacent Break DMG',
                value: [],
                multiplier: breakScale * 0.7,
                element: Element.PHYSICAL,
                property: TalentProperty.BREAK,
                type: TalentType.NONE,
                toughCap: 160,
                hitSplit: [0.2, 0.2, 0.6],
              },
            ]
          : []
      const talentScale =
        broken && form.trickshot
          ? [
              {
                name: 'Final-Hit Break DMG',
                value: [],
                multiplier: breakScale * (c >= 6 ? 1.4 : 1),
                element: Element.PHYSICAL,
                property: TalentProperty.BREAK,
                type: TalentType.NONE,
                toughCap: 160,
                sum: true,
                hitSplit: [0.2, 0.2, 0.6],
              },
              ...c6Scale,
            ]
          : []
      return {
        ULT_SCALING: [
          hit(TalentType.ULT, 'Single Target', percent(talents.ult), 30, { sum: true, hitSplit: [0.2, 0.8] }),
        ],
        BASIC_SCALING: form.standoff
          ? [
              {
                name: 'Single Target',
                value: [{ scaling: percent(talents.normal_alt), multiplier: Stats.ATK }],
                element: Element.PHYSICAL,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: (1 + form.trickshot * 0.5) * 20,
                sum: true,
                hitSplit: [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6],
              },
              ...talentScale,
            ]
          : [
              {
                name: 'Single Target',
                value: [{ scaling: percent(talents.normal), multiplier: Stats.ATK }],
                element: Element.PHYSICAL,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: 10,
                sum: true,
                hitSplit: [0.3, 0.7],
              },
            ],
      }
    },
    buffs: [
      {
        stat: StatsObjectKeys.DEF_PEN,
        name: 'Eidolon 1',
        value: 0.16,
        when: () => c >= 1,
      },
      {
        stat: Stats.BE,
        name: 'Eidolon 2',
        value: 0.3,
        when: (f) => f.boothill_c2,
      },
      {
        stat: StatsObjectKeys.ADD_DEBUFF,
        name: 'Standoff',
        when: (f) => f.standoff,
        to: 'others',
      },
      {
        implant: Element.PHYSICAL,
        when: (f, _x, { weakness }) => f.boothill_implant && !_.includes(weakness, Element.PHYSICAL),
      },
      { flag: StatsObjectKeys.BA_ALT, when: (f) => f.standoff, debuff: DebuffTypes.CONTROL },
      {
        stat: StatsObjectKeys.VULNERABILITY,
        name: 'Standoff',
        value: percent(talents.skill) + (c >= 4 ? 0.12 : 0),
        when: (f) => f.standoff,
      },
    ],
    post: (base) => {
      if (a.a2)
        base.CALLBACK.push(
          effect(
            {
              id: '1315:kit:a2',
              label: 'CRIT Rate and CRIT DMG from Break Effect',
              source: 'Ascension 2 Passive',
              kind: 'threshold',
            },
            (x) => {
              x[Stats.CRIT_RATE].push({
                name: 'Ascension 2 Passive',
                source: 'Self',
                value: _.min([0.1 * x.getValue(Stats.BE), 0.3]),
              })
              x[Stats.CRIT_DMG].push({
                name: 'Ascension 2 Passive',
                source: 'Self',
                value: _.min([0.5 * x.getValue(Stats.BE), 1.5]),
              })

              return x
            },
          ),
        )
    },
  }),
)
