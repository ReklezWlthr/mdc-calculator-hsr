import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, PathType, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { teamOptionGenerator } from '@src/core/utils/data_format'
import { Banger } from '@src/domain/conditional'
import { calcScaling } from '@src/core/utils/calculator'
import { effect } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent } from '../kit'
import { ahaText } from './text/Aha'

export default defineKit(
  '1511',
  'Aeon ★ Aha',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
    elation: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  ahaText,
  ({ c, a, level, talents, team, index }) => {
    const { talent } = level
    const elationCount = _.filter(team, (t) => findCharacter(t.cId)?.path === PathType.ELATION)?.length || 1
    return {
      content: [
        { ...Banger },
        {
          type: 'element',
          id: 'emanator_elation',
          text: `Emanator of Elation`,
          short: 'Emanator of Elation',
          sub: 'Ally: Elation+',
          ...talents.skill,
          show: true,
          default: index === 0 ? '2' : '1',
          options: _.filter(teamOptionGenerator(team), (item) => item.value !== (index + 1).toString()),
        },
        {
          type: 'number',
          id: 'aha_elation_total',
          text: `Aha Instant Total DMG`,
          short: talents.summon_skill.title,
          sub: 'Instant total: True DMG',
          ...talents.summon_skill,
          show: true,
          default: 1000000,
        },
        {
          type: 'toggle',
          id: 'aha_talent',
          text: `Talent CRIT DMG`,
          short: talents.talent.title,
          sub: 'CDMG+',
          ...talents.talent,
          show: true,
          default: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'faces_of_elation',
          text: `Faces of Elation ★ Ex Nihilo`,
          short: 'Faces of Elation',
          sub: 'CR+, DEF PEN+',
          ...talents.innate,
          show: true,
          default: true,
        },
      ],
      ally: ['aha_talent'],
      hits: {},
      buffs: [
        {
          stat: StatsObjectKeys.ELATION_MERRYMAKE,
          name: `Eidolon 1`,
          value: 0.15,
          when: () => c >= 1,
        },
        {
          stat: Stats.ELATION,
          name: `Emanator of Elation`,
          value: percent(talents.skill, 1),
          when: (f, x) => +f.emanator_elation > 0 && !x.SUMMON_ID,
          to: 'slot',
          slot: 'emanator_elation',
        },
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: `Faces of Elation ★ Ex Nihilo`,
          value: c >= 2 ? 0.6 : 0.3,
          when: (f) => f.faces_of_elation,
        },
        {
          stat: Stats.CRIT_RATE,
          name: `Faces of Elation ★ Ex Nihilo`,
          value: c >= 2 ? 0.2 : 0.12,
          when: (f) => f.faces_of_elation,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Talent`,
          value: percent(talents.talent),
          when: (f) => f.aha_talent,
          to: 'team',
        },
      ],
      shared: (base) => {
        if (c >= 1) {
          base.ELATION_MERRYMAKE.push({
            name: `Eidolon 1`,
            source: 'Pearl',
            value: 0.15,
          })
        }
      },
      post: (base, form, { globalMod }, _3, allForm, globalCallback) => {
        const modBanger = c >= 4 ? _.sumBy(allForm, (af) => af.banger) : form.banger
        base.BASIC_SCALING = [
          {
            name: 'Single Target',
            value: [{ scaling: percent(talents.normal), multiplier: Stats.ELATION }],
            element: Element.QUANTUM,
            property: TalentProperty.ELATION,
            type: TalentType.BA,
            break: 10,
            sum: true,
            punchline: modBanger,
          },
        ]
        base.SKILL_SCALING = [
          {
            name: 'AoE FUA',
            value: [{ scaling: percent(talents.skill), multiplier: Stats.ELATION }],
            element: Element.QUANTUM,
            property: TalentProperty.ELATION,
            type: TalentType.SKILL,
            sum: true,
            break: 10,
            isFua: true,
            punchline: modBanger,
          },
        ]
        base.MEMO_SKILL_SCALING = [
          {
            name: 'AoE',
            value: [{ scaling: percent(talents.summon_skill), multiplier: Stats.ELATION }],
            element: Element.QUANTUM,
            property: TalentProperty.ELATION,
            type: TalentType.ELATION,
            sum: true,
            break: 10,
          },
          {
            name: 'Main Target - True DMG',
            value: [],
            flat: (c >= 4 ? 0.2 * 1.25 : 0.2) * form.aha_elation_total,
            multiplier: 1 / globalMod.enemy_count,
            element: Element.NONE,
            property: TalentProperty.TRUE,
            type: TalentType.NONE,
            sum: true,
            trueRaw: true,
          },
        ]
        const emaIndex = Number(form.emanator_elation) - 1
        if (a.a2 && team[emaIndex]?.cId) {
          base.SKILL_SCALING.push({
            name: 'A2 Extra Emanator DMG',
            value: [{ scaling: 0.2, multiplier: Stats.ELATION }],
            element: findCharacter(team[emaIndex].cId).element,
            property: TalentProperty.ELATION,
            type: TalentType.SKILL,
            sum: true,
          })
        }
        base.ULT_SCALING = [
          {
            name: 'Total Single Target DMG',
            value: [
              { scaling: percent(talents.ult), multiplier: Stats.ELATION },
              { scaling: percent(talents.ult, 1), multiplier: Stats.ELATION, hits: 5 },
            ],
            element: Element.QUANTUM,
            property: TalentProperty.ELATION,
            type: TalentType.ULT,
            sum: true,
            break: 45,
            punchline: modBanger,
          },
          {
            name: 'AoE',
            value: [{ scaling: percent(talents.ult), multiplier: Stats.ELATION }],
            element: Element.QUANTUM,
            property: TalentProperty.ELATION,
            type: TalentType.ULT,
            break: 20,
            punchline: modBanger,
          },
          {
            name: 'DMG per Bounce',
            value: [{ scaling: percent(talents.ult, 1), multiplier: Stats.ELATION }],
            element: Element.QUANTUM,
            property: TalentProperty.ELATION,
            type: TalentType.ULT,
            break: 5,
            punchline: modBanger,
          },
        ]
        globalCallback.push(
          effect(
            {
              id: '1511:kit:a6',
              label: 'Elation from SPD',
              source: 'Ascension 6 Passive',
              kind: 'threshold',
              weight: 999,
            },
            function (_x, _d, _w, all) {
              const spd = all[index].getSpd()
              if (spd >= 125 && a.a6) {
                all[index][Stats.ELATION].push({
                  name: `Ascension 6 Passive`,
                  source: 'Self',
                  value: spd >= 150 ? 1.5 : 1.2,
                })
              }

              return all
            },
          ),
        )
      },
    }
  },
)
