import { effect, deferRows } from '@src/domain/stats'
import { countDebuff } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { weltText } from './text/Welt'

const hit = hitsFor(Element.IMAGINARY)

export default defineKit(
  '1004',
  'Welt',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  weltText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'welt_skill',
        text: `Skill SPD Reduction`,
        short: talents.skill.title,
        sub: 'Enemy SPD−',
        ...talents.skill,
        show: true,
        default: true,
        debuff: true,
        chance: { base: percent(talents.skill, 1), fixed: false },
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'welt_ult',
        text: `Welt's Imprisonment`,
        short: talents.ult.title,
        sub: 'Imprison, Enemy SPD−',
        ...talents.ult,
        show: true,
        default: true,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 1,
        debuffElement: Element.IMAGINARY,
      },
      {
        type: 'number',
        id: 'welt_a2',
        text: `A2 DMG Bonus`,
        short: talents.a2.title,
        sub: 'Stacks: DMG+',
        ...talents.a2,
        show: a.a2,
        default: 10,
        max: 10,
        min: 0,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'weightless',
        text: `Weightless`,
        short: 'Weightless',
        sub: 'Enemy DEF−, SPD−',
        ...talents.talent,
        show: true,
        default: true,
        debuff: true,
      },
    ],
    teammate: ['welt_skill', 'welt_ult', 'welt_a2', 'weightless'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true }),
        ...(a.a4
          ? [
              hit(TalentType.NONE, 'A4 Additional DMG', percent(talents.normal) * 0.8, 0, {
                property: TalentProperty.ADD,
                sum: true,
              }),
            ]
          : []),
      ],
      SKILL_SCALING: [
        hit(TalentType.SKILL, `Bounce`, percent(talents.skill), 10, {
          chance: { base: percent(talents.skill, 1), fixed: false },
        }),
        hit(
          TalentType.SKILL,
          `Max Single Target DMG`,
          [{ scaling: percent(talents.skill), multiplier: Stats.ATK, hits: 5 }],
          50,
          { sum: true },
        ),
        ...(a.a4
          ? [
              hit(TalentType.NONE, 'A4 Additional DMG', percent(talents.skill) * 1.2, 0, {
                property: TalentProperty.ADD,
              }),
              hit(TalentType.NONE, `A4 Max Single Target Additional DMG`, percent(talents.skill) * 1.2, 0, {
                property: TalentProperty.ADD,
                multiplier: 5,
                sum: true,
              }),
            ]
          : []),
      ],
      ULT_SCALING: [
        hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, {
          energy: 5,
          sum: true,
          hitSplit: [0.1, 0.9],
          chance: { base: 1, fixed: false },
        }),
      ],
      TALENT_SCALING: [
        hit(TalentType.NONE, 'Additional Damage', percent(talents.talent), 0, {
          property: TalentProperty.ADD,
          sum: true,
        }),
      ],
    },
    buffs: [
      { debuff: DebuffTypes.IMPRISON, when: (f) => f.welt_ult },
      {
        stat: StatsObjectKeys.SPD_REDUCTION,
        name: `Skill`,
        value: 0.1,
        when: (f) => f.welt_skill,
        to: 'team',
        debuff: DebuffTypes.SPD_RED,
      },
      {
        stat: Stats.ALL_DMG,
        name: `Ascension 2 Passive`,
        value: (f) => 0.1 * f.welt_a2,
        when: (f) => f.welt_a2,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.SPD_REDUCTION,
        name: `Ultimate`,
        value: 0.1,
        when: (f) => f.welt_ult,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.DEF_REDUCTION,
        name: `Talent`,
        value: 0.4,
        when: (f) => f.weightless,
        to: 'team',
        debuff: DebuffTypes.DEF_RED,
      },
      {
        stat: StatsObjectKeys.SPD_REDUCTION,
        name: `Talent`,
        value: 0.05,
        when: (f) => f.weightless,
        to: 'team',
        debuff: DebuffTypes.SPD_RED,
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_RED,
        name: `Eidolon 4`,
        value: 0.3,
        when: (f) => f.weightless && c >= 4,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
    ],
    post: (base, form, { debuffs }) => {
      if (a.a6) {
        base.CALLBACK.push(
          effect(
            { id: '1004:kit:a2', label: 'ATK from EHR', source: 'Ascension 6 Passive', kind: 'threshold' },
            (x, _d, _w, a) => {
              const ehr = x.getValue(Stats.EHR)
              if (ehr > 0.4) {
                base[Stats.P_ATK].push({
                  name: 'Ascension 6 Passive',
                  source: 'Self',
                  value: _.min([(ehr - 0.4) * 2, 0.8]),
                  base: toPercentage(_.min([ehr - 0.4, 0.4])),
                  multiplier: 2,
                })
              }
              if (countDebuff(debuffs, DebuffTypes.SPD_RED) || countDebuff(debuffs, DebuffTypes.IMPRISON)) {
                const add = hit(TalentType.NONE, 'Talent Additional DMG', percent(talents.talent), 0, {
                  property: TalentProperty.ADD,
                  sum: true,
                })
                deferRows(() => {
                  x.BASIC_SCALING.push(add)
                })
                deferRows(() => {
                  x.SKILL_SCALING.push(
                    { ...add, sum: false },
                    {
                      ...add,
                      name: `Talent Max Single Target Additional DMG`,
                      multiplier: 5,
                      sum: true,
                    },
                  )
                })
                deferRows(() => {
                  x.ULT_SCALING.push(add)
                })
                if (c >= 6) {
                  x.SKILL_CR.push({
                    name: `Eidolon 6`,
                    source: 'Self',
                    value: 0.3,
                  })
                  x.ULT_CR.push({
                    name: `Eidolon 6`,
                    source: 'Self',
                    value: 0.3,
                  })
                  x.SKILL_CD.push({
                    name: `Eidolon 6`,
                    source: 'Self',
                    value: 0.6,
                  })
                  x.ULT_CD.push({
                    name: `Eidolon 6`,
                    source: 'Self',
                    value: 0.6,
                  })
                }
              }
              deferRows(() => {
                if (form.weightless && c >= 1) {
                  const add = hit(TalentType.NONE, 'E1 Additional DMG', percent(talents.ult) * 0.4, 0, {
                    property: TalentProperty.ADD,
                    sum: true,
                  })
                  x.SKILL_SCALING.push(add)
                  x.ULT_SCALING.push(add)
                }
              })
              return x
            },
          ),
        )
      }
    },
  }),
)
