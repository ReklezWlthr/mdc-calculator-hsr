import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { teamOptionGenerator } from '@src/core/utils/data_format'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { fugueText } from './text/Fugue'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1225',
  'Fugue',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  fugueText,
  ({ c, a, level, talents, team, index }) => {
    const { basic, skill } = level

    return {
      content: [
        {
          type: 'element',
          id: 'foxian_prayer',
          text: `Foxian Prayer`,
          short: 'Foxian Prayer',
          sub: 'Ally: Break Effect+',
          ...talents.skill,
          show: c < 6,
          default: '1',
          duration: 3,
          expireTurnStart: true,
          options: teamOptionGenerator(team, true),
        },
        {
          type: 'toggle',
          id: 'foxian_prayer',
          text: `Foxian Prayer`,
          short: 'Foxian Prayer',
          sub: 'Break Effect+',
          ...talents.skill,
          show: c >= 6,
          default: true,
          duration: 3,
          expireTurnStart: true,
        },
        {
          type: 'toggle',
          id: 'fugue_skill',
          text: `Skill DEF Shred`,
          short: talents.skill.title,
          sub: 'Enemy DEF−',
          ...talents.skill,
          show: true,
          default: true,
          debuff: true,
          chance: { base: 1, fixed: false },
          duration: 2,
        },
        {
          type: 'number',
          id: 'fugue_a6',
          text: `A6 Break Effect Bonus`,
          short: talents.a6.title,
          sub: 'Stacks: Break Effect+',
          ...talents.a6,
          show: a.a6,
          default: 2,
          min: 0,
          max: 2,
          duration: 2,
        },
      ],
      teammate: ['fugue_a6', 'fugue_skill', 'foxian_prayer'],
      hits: (form) => ({
        ULT_SCALING: [
          hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true, hitSplit: [0.6, 0.1, 0.1, 0.1, 0.1] }),
        ],
        BASIC_SCALING: +form.foxian_prayer
          ? [
              {
                name: 'Main Target',
                value: [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
                element: Element.FIRE,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: 10,
                sum: true,
              },
              {
                name: 'Adjacent',
                value: [{ scaling: percent(talents.normal_alt, 1), multiplier: Stats.ATK }],
                element: Element.FIRE,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: 5,
              },
            ]
          : [
              {
                name: 'Single Target',
                value: [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
                element: Element.FIRE,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: 10,
                sum: true,
              },
            ],
      }),
      buffs: [
        {
          stat: StatsObjectKeys.SUPER_BREAK_MULT,
          name: 'Talent',
          value: percent(talents.talent),
          when: () => true,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.DEF_REDUCTION,
          name: 'Skill',
          value: percent(talents.skill, 1),
          when: (f) => f.fugue_skill,
          to: 'team',
          debuff: DebuffTypes.DEF_RED,
        },
        {
          stat: Stats.BE,
          name: 'Ascension 4 Passive',
          value: 0.3,
          when: () => a.a4,
        },
        {
          stat: Stats.BE,
          name: 'Ascension 6 Passive',
          value: (f, _x, _b, fugue) => (fugue.getValue(Stats.BE) >= 2.1 ? 0.18 : 0.06) * f.fugue_a6,
          when: (f) => f.fugue_a6,
          to: 'others',
          // level with Dahlia's A2, so team order decides whether each sees the other
          at: 'convert',
          id: 'a6',
          reads: ['fugue_a6'],
          label: "Allies' Break Effect, based on own Break Effect",
          kind: 'snapshot',
          weight: -18,
        },
        { flag: StatsObjectKeys.BA_ALT, when: (f) => +f.foxian_prayer },
        { flag: StatsObjectKeys.SUPER_BREAK, when: () => true, to: 'team' },
      ],
      self: (base, form) => {
        if ((c < 6 && +form.foxian_prayer - 1 === index) || (c >= 6 && form.foxian_prayer)) {
          base[Stats.BE].push({
            name: 'Foxian Prayer',
            source: 'Self',
            value: calcScaling(0.2, 0.02, skill, 'curved'),
          })
          base.WEAKNESS_BYPASS.push(0.5)
          if (c >= 1) {
            base.BREAK_EFF.push({
              name: 'Foxian Prayer',
              source: 'Fugue',
              value: 0.5,
            })
          }
          if (c >= 4) {
            base.BREAK_DMG.push({
              name: 'Eidolon 4',
              source: 'Self',
              value: 0.2,
            })
          }
          if (c >= 6) {
            base.BREAK_EFF.push({
              name: 'Eidolon 6',
              source: 'Self',
              value: 0.5,
            })
          }
        }
      },
      shared: (base, form) => {
        const aIndex = _.findIndex(team, (item) => item?.cId === base.ID) + (base.SUMMON_ID ? 10 : 0)
        if ((c < 6 && +form.foxian_prayer - 1 === aIndex) || (c >= 6 && form.foxian_prayer)) {
          base[Stats.BE].push({
            name: 'Foxian Prayer',
            source: 'Fugue',
            value: calcScaling(0.2, 0.02, skill, 'curved'),
          })
          base.WEAKNESS_BYPASS.push(0.5)
          if (c >= 1) {
            base.BREAK_EFF.push({
              name: 'Foxian Prayer',
              source: 'Fugue',
              value: 0.5,
            })
          }
          if (c >= 4) {
            base.BREAK_DMG.push({
              name: 'Eidolon 4',
              source: 'Fugue',
              value: 0.2,
            })
          }
        }
      },
    }
  },
)
