import { effect, output } from '@src/domain/stats'
import { addDebuff } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { blackSwanText } from './text/BlackSwan'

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
  blackSwanText,
  ({ c, a, level, talents, team, index }) => {
    return {
      content: [
        {
          type: 'number',
          id: 'arcana',
          reapplies: c >= 2 ? 30 : a.a4 ? 1 : false,
          text: `Arcana Stacks`,
          short: 'Arcana',
          sub: 'Stacks: Arcana DoT+',
          ...talents.talent,
          show: true,
          default: c >= 2 ? 30 : 1,
          min: 0,
          max: c >= 6 ? 80 : 50,
          chance: { base: percent(talents.talent), fixed: false },
          debuff: true,
        },
        {
          type: 'toggle',
          id: 'bs_skill',
          reapplies: a.a4,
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
          sub: 'Vulnerability+',
          ...talents.ult,
          show: true,
          default: true,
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
            def_pen: 0.2,
          },
        )
        return {
          BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { energy: 20, sum: true })],
          SKILL_SCALING: [
            hit(TalentType.SKILL, 'Blast', percent(talents.skill), 20, {
              energy: 30,
              chance: { base: 1, fixed: false },
              sum: true,
            }),
          ],
          ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult, 1), 20, { energy: 5, sum: true })],
          TALENT_SCALING: form.arcana
            ? [
                arcana,
                hit(TalentType.NONE, 'Adjacent Arcana DMG', percent(talents.talent, 3), 0, {
                  property: TalentProperty.DOT,
                  chance: { base: percent(talents.talent), fixed: false },
                  def_pen: 0.2,
                }),
              ]
            : [],
          DOT_SCALING: form.arcana
            ? [
                {
                  ...arcana,
                  overrideIndex: index,
                  dotType: DebuffTypes.DOT,
                },
              ]
            : [],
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
          value: percent(talents.ult) + (c >= 4 ? 0.2 : 0),
          when: (f) => f.epiphany,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          add: StatsObjectKeys.WIND_SHEAR_STACK,
          amount: (f) => f.arcana,
          when: (f) => f.arcana,
          to: 'team',
          debuff: DebuffTypes.DOT,
        },
      ],
      post: (base, _1, { debuffs }, team) => {
        if (a.a6)
          base.CALLBACK.push(
            output(
              effect({ id: '1307:kit:a6', label: 'Black Swan: DMG from EHR', kind: 'threshold' }, (x, _d, _w, a) => {
                _.forEach(a, (item, i) => {
                  const buff = {
                    name: 'Ascension 6 Passive',
                    source: index === i ? 'Self' : 'Black Swan',
                    value: _.min([x.getValue(Stats.EHR) * 0.6, 0.72]),
                    base: toPercentage(_.min([x.getValue(Stats.EHR), 1.2])),
                    multiplier: 0.6,
                  }
                  item[Stats.ALL_DMG].push(buff)
                  item.SUMMON_STATS?.[Stats.ALL_DMG].push(buff)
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
    }
  },
)
