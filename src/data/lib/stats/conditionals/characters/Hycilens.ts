import { ordered, effect, output } from '@src/domain/stats'
import { addDebuff, findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { hycilensText } from './text/Hycilens'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1410',
  'Hysilens',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  hycilensText,
  ({ c, a, talents, team, index }) => {
    const names = _.map(team, (item) => findCharacter(item?.cId)?.name)
    return {
      content: [
        {
          type: 'toggle',
          id: 'hycilens_skill',
          text: `Skill Vulnerability`,
          short: talents.skill.title,
          sub: 'Vulnerability+',
          ...talents.skill,
          show: true,
          default: true,
          duration: 3,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
        {
          type: 'toggle',
          id: 'hycilens_ult',
          text: `Hysilens Zone`,
          short: talents.ult.title,
          sub: c >= 4 ? 'Enemy ATK−, DEF−, E4: RES−' : 'Enemy ATK−, DEF−',
          ...talents.ult,
          show: true,
          default: true,
          reapplies: true,
          debuff: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'hycilens_wind',
          text: `Hysilens's Wind Shear`,
          short: talents.talent.title,
          sub: 'Wind Shear DoT',
          ...talents.talent,
          show: true,
          default: true,
          duration: 2,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
        {
          type: 'toggle',
          id: 'hycilens_shock',
          text: `Hysilens's Shock`,
          short: talents.talent.title,
          sub: 'Shock DoT',
          ...talents.talent,
          show: true,
          default: true,
          duration: 2,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
        {
          type: 'toggle',
          id: 'hycilens_burn',
          text: `Hysilens's Burn`,
          short: talents.talent.title,
          sub: 'Burn DoT',
          ...talents.talent,
          show: true,
          default: true,
          duration: 2,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
        {
          type: 'toggle',
          id: 'hycilens_bleed',
          text: `Hysilens's Bleed`,
          short: talents.talent.title,
          sub: 'Bleed DoT',
          ...talents.talent,
          show: true,
          default: true,
          duration: 2,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
        {
          type: 'toggle',
          id: 'hycilens_e6_wind',
          text: `Hysilens's E1 Wind Shear`,
          short: talents.c1.title,
          sub: 'E1: extra Wind Shear DoT',
          ...talents.c1,
          show: c >= 1,
          default: true,
          duration: 2,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
        {
          type: 'toggle',
          id: 'hycilens_e6_shock',
          text: `Hysilens's E1 Shock`,
          short: talents.c1.title,
          sub: 'E1: extra Shock DoT',
          ...talents.c1,
          show: c >= 1,
          default: true,
          duration: 2,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
        {
          type: 'toggle',
          id: 'hycilens_e6_burn',
          text: `Hysilens's E1 Burn`,
          short: talents.c1.title,
          sub: 'E1: extra Burn DoT',
          ...talents.c1,
          show: c >= 1,
          default: true,
          duration: 2,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
        {
          type: 'toggle',
          id: 'hycilens_e6_bleed',
          text: `Hysilens's E1 Bleed`,
          short: talents.c1.title,
          sub: 'E1: extra Bleed DoT',
          ...talents.c1,
          show: c >= 1,
          default: true,
          duration: 2,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
      ],
      teammate: [
        'hycilens_skill',
        'hycilens_ult',
        'hycilens_wind',
        'hycilens_shock',
        'hycilens_burn',
        'hycilens_bleed',
        'hycilens_e6_wind',
        'hycilens_e6_shock',
        'hycilens_e6_burn',
        'hycilens_e6_bleed',
      ],
      hits: (form) => {
        const dot = {
          value: [{ scaling: percent(talents.talent), multiplier: Stats.ATK }],
          property: TalentProperty.DOT,
          type: TalentType.NONE,
          sum: false,
          chance: { base: 1, fixed: false },
        }
        const shock = {
          ...dot,
          name: 'Shocked DMG',
          element: Element.LIGHTNING,
          debuffElement: Element.LIGHTNING,
        }
        const burn = {
          ...dot,
          name: 'Burn DMG',
          element: Element.FIRE,
          debuffElement: Element.FIRE,
        }
        const wind = {
          ...dot,
          name: 'Wind Shear DMG',
          element: Element.WIND,
          debuffElement: Element.WIND,
        }
        const bleed = {
          ...dot,
          name: 'Bleed DMG',
          element: Element.PHYSICAL,
          debuffElement: Element.PHYSICAL,
          value: [{ scaling: 0.2, multiplier: Stats.EHP }],
          cap: { scaling: percent(talents.talent), multiplier: Stats.ATK },
        }
        return {
          BASIC_SCALING: [
            hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.5, 0.5] }),
          ],
          SKILL_SCALING: [hit(TalentType.SKILL, 'AoE', percent(talents.skill, 1), 20, { sum: true })],
          ULT_SCALING: [
            hit(TalentType.ULT, 'AoE', percent(talents.ult, 1), 20, { sum: true }),
            hit(TalentType.NONE, `Zone DoT per Instance`, percent(talents.ult, 2) + (c >= 6 ? 0.2 : 0), 0, {
              property: TalentProperty.DOT,
              sum: false,
            }),
          ],
          TALENT_SCALING: [
            ...(form.hycilens_shock ? [shock] : []),
            ...(form.hycilens_burn ? [burn] : []),
            ...(form.hycilens_wind ? [wind] : []),
            ...(form.hycilens_bleed ? [bleed] : []),
          ],
          TECHNIQUE_SCALING: [],
          DOT_SCALING: [
            ...(form.hycilens_shock ? [{ ...shock, overrideIndex: index, dotType: DebuffTypes.SHOCKED }] : []),
            ...(form.hycilens_burn ? [{ ...burn, overrideIndex: index, dotType: DebuffTypes.BURN }] : []),
            ...(form.hycilens_wind ? [{ ...wind, overrideIndex: index, dotType: DebuffTypes.WIND_SHEAR }] : []),
            ...(form.hycilens_bleed ? [{ ...bleed, overrideIndex: index, dotType: DebuffTypes.BLEED }] : []),
          ],
        }
      },
      buffs: [
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Skill`,
          value: percent(talents.skill),
          when: (f) => f.hycilens_skill,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.DOT_MULT,
          original: true,
          name: `Eidolon 1`,
          value: 0.16,
          when: () => c >= 1,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.ATK_REDUCTION,
          name: `Ultimate`,
          value: 0.15,
          when: (f) => f.hycilens_ult,
          to: 'others',
        },
        {
          stat: StatsObjectKeys.DEF_REDUCTION,
          name: `Ultimate`,
          value: percent(talents.ult),
          when: (f) => f.hycilens_ult,
          to: 'others',
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_RED,
          name: `Eidolon 4`,
          value: 0.2,
          when: (f) => f.hycilens_ult && c >= 4,
          to: 'others',
        },
        { when: (f) => f.hycilens_shock, debuff: DebuffTypes.SHOCKED },
        { when: (f) => f.hycilens_burn, debuff: DebuffTypes.BURN },
        { when: (f) => f.hycilens_wind, debuff: DebuffTypes.WIND_SHEAR },
        { when: (f) => f.hycilens_bleed, debuff: DebuffTypes.BLEED },
      ],
      self: (base, form, { debuffs }) => {
        const dot = {
          value: [{ scaling: percent(talents.talent), multiplier: Stats.ATK }],
          property: TalentProperty.DOT,
          type: TalentType.NONE,
          sum: false,
          chance: { base: 1, fixed: false },
        }
        if (form.hycilens_e6_shock) {
          const shock = {
            ...dot,
            name: 'E1 Shocked DMG',
            element: Element.LIGHTNING,
            debuffElement: Element.LIGHTNING,
          }
          base.TALENT_SCALING.push(shock)
          base.DOT_SCALING.push({ ...shock, overrideIndex: index, dotType: DebuffTypes.SHOCKED })
          addDebuff(debuffs, DebuffTypes.SHOCKED)
        }
        if (form.hycilens_e6_burn) {
          const burn = {
            ...dot,
            name: 'E1 Burn DMG',
            element: Element.FIRE,
            debuffElement: Element.FIRE,
          }
          base.TALENT_SCALING.push(burn)
          base.DOT_SCALING.push({ ...burn, overrideIndex: index, dotType: DebuffTypes.BURN })
          addDebuff(debuffs, DebuffTypes.BURN)
        }
        if (form.hycilens_e6_wind) {
          const wind = {
            ...dot,
            name: 'E1 Wind Shear DMG',
            element: Element.WIND,
            debuffElement: Element.WIND,
          }
          base.TALENT_SCALING.push(wind)
          base.DOT_SCALING.push({ ...wind, overrideIndex: index, dotType: DebuffTypes.WIND_SHEAR })
          addDebuff(debuffs, DebuffTypes.WIND_SHEAR)
        }
        if (form.hycilens_e6_bleed) {
          const bleed = {
            ...dot,
            name: 'E1 Bleed DMG',
            element: Element.PHYSICAL,
            debuffElement: Element.PHYSICAL,
            value: [{ scaling: 0.2, multiplier: Stats.EHP }],
            cap: { scaling: percent(talents.talent), multiplier: Stats.ATK },
          }
          base.TALENT_SCALING.push(bleed)
          base.DOT_SCALING.push({ ...bleed, overrideIndex: index, dotType: DebuffTypes.BLEED })
          addDebuff(debuffs, DebuffTypes.BLEED)
        }
        if (form.hycilens_ult) {
          base.ATK_REDUCTION.push({
            name: `Ultimate`,
            source: 'Self',
            value: 0.15,
          })
          addDebuff(debuffs, DebuffTypes.OTHER)

          base.DEF_REDUCTION.push({
            name: `Ultimate`,
            source: 'Self',
            value: percent(talents.ult),
          })
          addDebuff(debuffs, DebuffTypes.DEF_RED)

          if (c >= 4) {
            base.ALL_TYPE_RES_RED.push({
              name: `Eidolon 4`,
              source: 'Self',
              value: 0.2,
            })
            addDebuff(debuffs, DebuffTypes.OTHER)
          }
        }
      },
      post: (base) => {
        if (a.a6) {
          base.CALLBACK.push(
            output(
              effect({ id: '1410:kit:a2', label: 'Hysilens: DMG from EHR', kind: 'threshold' }, (x, d, w, all) => {
                const ehr = _.max([0, x.getValue(Stats.EHR) - 0.6])
                const buff = {
                  name: 'Ascension 6 Passive',
                  source: 'Self',
                  value: _.min([ehr * 1.5, 0.9]),
                  base: toPercentage(_.min([ehr, 0.6])),
                  multiplier: 1.5,
                }
                if (c >= 2) {
                  _.forEach(all, (char) => {
                    char[Stats.ALL_DMG].push(buff)
                    char.SUMMON_STATS?.[Stats.ALL_DMG].push(buff)
                  })
                } else {
                  x[Stats.ALL_DMG].push(buff)
                }
                return x
              }),
            ),
          )
        }
        base.CALLBACK.push(
          output(
            ordered(99, function (x, d, w, all) {
              _.map(all, (char) => {
                _.map([char.BASIC_SCALING, char.SKILL_SCALING, char.ULT_SCALING, char.TALENT_SCALING], (item) => {
                  const dot = _.filter(
                    item,
                    (v) => v.property === TalentProperty.DOT && _.endsWith(v.name, 'Detonation'),
                  )
                  if (_.size(dot)) {
                    item.push(
                      hit(
                        TalentType.NONE,
                        `Hysilens's Zone DoT`,
                        [
                          {
                            scaling: percent(talents.ult, 2) + (c >= 6 ? 0.2 : 0),
                            hits: _.min([_.size(dot), c >= 6 ? 12 : 8]),
                            multiplier: Stats.ATK,
                          },
                        ],
                        0,
                        { property: TalentProperty.DOT, sum: true, detonate: true, overrideIndex: index },
                      ),
                    )
                  }
                })
              })

              return x
            }),
          ),
        )
        if (a.a4) {
          base.CALLBACK.push(
            output((x, d, w, all) => {
              const dots = _.flatMap(all, (item) => item.DOT_SCALING)
              x.ULT_SCALING.push(
                ..._.map(dots, (item, i) => ({
                  ...item,
                  chance: undefined,
                  name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                  ofOriginal: 1.5,
                  sum: true,
                  detonate: true,
                })),
              )

              return x
            }),
          )
        }
      },
    }
  },
)
