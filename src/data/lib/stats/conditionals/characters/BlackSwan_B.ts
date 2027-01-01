import { effect, output } from '@src/domain/stats'
import { addDebuff } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { blackSwanBText } from './text/BlackSwan_B'

const hit = hitsFor(Element.WIND)

export default defineKit(
  '1307',
  'Black Swan',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  blackSwanBText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'number',
        id: 'arcana',
        reapplies: a.a4 ? 1 : false,
        text: `Arcana Stacks`,
        short: 'Arcana',
        sub: 'Stacks: Arcana DoT+',
        ...talents.talent,
        show: true,
        default: 1,
        min: 0,
        max: 50,
        debuff: true,
      },
      {
        type: 'toggle',
        id: 'bs_skill',
        text: `Skill DEF Reduction`,
        short: talents.skill.title,
        sub: 'Enemy DEF−',
        ...talents.skill,
        show: true,
        default: true,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'epiphany',
        text: `Epiphany`,
        short: 'Epiphany',
        sub: c >= 4 ? 'Vul+, E4: Effect RES−' : 'Vulnerability+',
        ...talents.ult,
        show: true,
        default: false,
        debuff: true,
        duration: 2,
      },
    ],
    teammate: ['arcana', 'bs_skill', 'epiphany'],
    hits: (form) => {
      const arcana = hit(
        TalentType.NONE,
        'Arcana DMG',
        percent(talents.talent, 1) + form.arcana * percent(talents.talent, 2),
        0,
        {
          property: TalentProperty.DOT,
          chance: { base: percent(talents.talent), fixed: false },
          sum: true,
          on_turn_def_pen: form.arcana >= 7 ? 0.2 : 0,
        },
      )
      return {
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
            energy: 20,
            chance: { base: percent(talents.normal, 1), fixed: false },
            sum: true,
          }),
        ],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, {
            energy: 30,
            chance: { base: 1, fixed: false },
            sum: true,
          }),
          hit(TalentType.SKILL, 'Adjacent', percent(talents.skill), 10, {
            energy: 30,
            chance: { base: 1, fixed: false },
          }),
        ],
        ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult, 1), 20, { energy: 5, sum: true })],
        TALENT_SCALING: [
          ...(form.arcana ? [arcana] : []),
          ...(form.arcana >= 3
            ? [
                hit(TalentType.NONE, 'Adjacent Arcana DMG', percent(talents.talent, 3), 0, {
                  property: TalentProperty.DOT,
                  chance: { base: percent(talents.talent), fixed: false },
                  on_turn_def_pen: form.arcana >= 7 ? 0.2 : 0,
                }),
              ]
            : []),
        ],
      }
    },
    buffs: [
      {
        stat: StatsObjectKeys.DEF_REDUCTION,
        name: `Skill`,
        value: percent(talents.skill, 1),
        when: (f) => f.bs_skill,
        to: 'team',
        debuff: DebuffTypes.DEF_RED,
      },
      {
        stat: StatsObjectKeys.VULNERABILITY,
        name: `Epiphany`,
        value: percent(talents.ult),
        when: (f) => f.epiphany,
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.E_RES_RED,
        name: `Eidolon 4`,
        value: 0.1,
        when: (f) => f.epiphany && c >= 4,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.VULNERABILITY,
        name: `Ultimate (Epiphany)`,
        value: percent(talents.ult),
        when: (f) => f.epiphany,
        to: 'others',
      },
      { add: StatsObjectKeys.WIND_SHEAR_STACK, amount: (f) => f.arcana, when: (f) => f.arcana, to: 'others' },
    ],
    self: (base, form, { debuffs }) => {
      const arcana = hit(
        TalentType.NONE,
        'Arcana DMG',
        percent(talents.talent, 1) + form.arcana * percent(talents.talent, 2),
        0,
        {
          property: TalentProperty.DOT,
          chance: { base: percent(talents.talent), fixed: false },
          sum: true,
          on_turn_def_pen: form.arcana >= 7 ? 0.2 : 0,
        },
      )
      if (form.arcana) {
        base.DOT_SCALING.push({
          ...arcana,
          overrideIndex: index,
          dotType: form.epiphany ? DebuffTypes.DOT : DebuffTypes.WIND_SHEAR,
        })
        addDebuff(debuffs, form.epiphany ? DebuffTypes.DOT : DebuffTypes.WIND_SHEAR)
        base.WIND_SHEAR_STACK += form.arcana
      }
    },
    post: (base, _1, { debuffs }, team) => {
      if (a.a6)
        base.CALLBACK.push(
          output(
            effect({ id: '1307:kit:a6', label: 'Black Swan: DMG from EHR', kind: 'threshold' }, (x) => {
              x[Stats.ALL_DMG].push({
                name: 'Ascension 6 Passive',
                source: 'Self',
                value: _.min([x.getValue(Stats.EHR) * 0.6, 0.72]),
                base: toPercentage(_.min([x.getValue(Stats.EHR), 1.2])),
                multiplier: 0.6,
              })
              return x
            }),
          ),
        )
      if (c >= 1) {
        const wind =
          _.sumBy(
            _.filter(debuffs, (item) => _.includes([DebuffTypes.WIND_SHEAR, DebuffTypes.DOT], item.type)),
            (item) => item.count,
          ) >= 1
        const physical =
          _.sumBy(
            _.filter(debuffs, (item) => _.includes([DebuffTypes.BLEED, DebuffTypes.DOT], item.type)),
            (item) => item.count,
          ) >= 1
        const fire =
          _.sumBy(
            _.filter(debuffs, (item) => _.includes([DebuffTypes.BURN, DebuffTypes.DOT], item.type)),
            (item) => item.count,
          ) >= 1
        const lightning =
          _.sumBy(
            _.filter(debuffs, (item) => _.includes([DebuffTypes.SHOCKED, DebuffTypes.DOT], item.type)),
            (item) => item.count,
          ) >= 1

        addDebuff(debuffs, DebuffTypes.OTHER, _.sum([wind, physical, fire, lightning]))

        _.forEach(team, (x, i) => {
          const source = index === i ? 'Self' : 'Black Swan'
          _.forEach(_.compact([x, x.SUMMON_STATS as any]), (unit) => {
            if (wind)
              unit.WIND_RES_PEN.push({
                name: `Eidolon 1`,
                source,
                value: 0.25,
              })
            if (physical)
              unit.PHYSICAL_RES_PEN.push({
                name: `Eidolon 1`,
                source,
                value: 0.25,
              })
            if (fire)
              unit.FIRE_RES_PEN.push({
                name: `Eidolon 1`,
                source,
                value: 0.25,
              })
            if (lightning)
              unit.LIGHTNING_RES_PEN.push({
                name: `Eidolon 1`,
                source,
                value: 0.25,
              })
          })
        })
      }
    },
  }),
)
