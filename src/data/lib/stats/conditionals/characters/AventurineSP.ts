import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { AbilityTag, Element, PathType, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { Banger } from '@src/domain/conditional'
import { calcScaling } from '@src/core/utils/calculator'
import { effect } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { aventurineSPText } from './text/AventurineSP'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1513',
  'Aventurine • Waveflair',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
    elation: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  aventurineSPText,
  ({ c, a, level, talents, team, index }) => {
    const { elation } = level
    const elationCount = _.filter(team, (t) => findCharacter(t.cId)?.path === PathType.ELATION)?.length || 1
    const nihilux = _.find(team, (x) => x?.cId === '1511')
    if (nihilux) {
      talents.innate = {
        trace: `Innate Trace`,
        title: `Faces of Elation ★ Three-Card Monte`,
        content: `When <i class="text-red">the Path of Elation ascends</i>, if Aeon ★ Aha is the only Elation teammate, then in the Trace <b>Revel in Raging Tides</b>, the effect that normally requires Aventurine • Waveflair to be the only Elation character will also become active. And this effect is enhanced: The SPD of all allies increases by {{0}}%. After a teammate attacks, Aventurine • Waveflair additionally gains {{1}} <b class="text-green-300">Fervor</b> and {{1}} <b class="text-orange-600">Bliss</b>.`,
        value: [
          { base: 15, growth: 10, style: 'linear' },
          { base: 1, growth: 1, style: 'linear' },
        ],
        tag: AbilityTag.ENHANCE,
        level: (nihilux?.cons ?? -1) >= 2 ? 2 : 1,
        image: 'SkillIcon_1513_Aha.png',
      }
    }
    return {
      content: [
        { ...Banger, duration: 3 }, // his Talent makes it last a turn longer
        {
          type: 'toggle',
          id: 'aven_sp_elation',
          text: `Enhanced Elation Skill`,
          short: 'Enhanced Elation Skill',
          sub: 'Enhanced Elation Skill',
          ...talents.talent,
          show: true,
          default: true,
          sync: true,
          unique: true,
        },
        {
          type: 'toggle',
          id: 'aven_sp_skill',
          text: `Ultimate SPD Bonus`,
          short: 'SPD Boost',
          sub: 'SPD+',
          ...talents.ult,
          show: true,
          default: true,
          duration: 4,
        },
        {
          type: 'number',
          id: 'fervor',
          text: `Fervor`,
          short: 'Fervor',
          sub: 'Stacks: Elation hits+',
          ...talents.talent,
          show: true,
          default: 10,
          min: 0,
          max: c >= 2 ? 50 : 30,
        },
        {
          type: 'toggle',
          id: 'aven_sp_a6',
          text: `A6 CRIT DMG Bonus`,
          short: talents.a6.title,
          sub: 'CDMG+',
          ...talents.a6,
          show: a.a6,
          default: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'aven_sp_c4',
          text: `E4 Team DEF PEN`,
          short: talents.c4.title,
          sub: 'E4: DEF PEN+',
          ...talents.c4,
          show: c >= 4,
          default: true,
          duration: 3,
        },
      ],
      teammate: ['aven_sp_c4'],
      hits: (form) => {
        const hits = form.aven_sp_elation ? form.fervor || 0 : 0
        return {
          BASIC_SCALING: [
            hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
              sum: true,
              hitSplit: [0.25, 0.25, 0.25, 0.25],
            }),
          ],
          SKILL_SCALING: [
            hit(TalentType.SKILL, 'AoE', percent(talents.skill), 10, { sum: true }),
            ...(form.banger
              ? [
                  {
                    name: 'Certified Banger DMG',
                    value: [{ scaling: percent(talents.talent), multiplier: Stats.ELATION }],
                    element: Element.QUANTUM,
                    property: TalentProperty.ELATION,
                    type: TalentType.SKILL,
                    sum: true,
                    punchline: form.banger,
                  },
                ]
              : []),
          ],
          ULT_SCALING: [
            hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true }),
            ...(form.banger
              ? [
                  {
                    name: 'Certified Banger DMG',
                    value: [{ scaling: percent(talents.talent, 1), multiplier: Stats.ELATION }],
                    element: Element.QUANTUM,
                    property: TalentProperty.ELATION,
                    type: TalentType.ULT,
                    sum: true,
                    punchline: form.banger,
                  },
                ]
              : []),
          ],
          TECHNIQUE_SCALING: [
            {
              name: 'AoE',
              value: [{ scaling: 1, multiplier: Stats.ATK }],
              element: Element.QUANTUM,
              property: TalentProperty.NORMAL,
              type: TalentType.TECH,
              sum: true,
            },
          ],
          MEMO_SKILL_SCALING: [
            ...[
              {
                name: 'Max Single Target DMG',
                value:
                  form.aven_sp_elation && form.fervor
                    ? [
                        { scaling: calcScaling(0.3, 0.03, elation, 'curved'), multiplier: Stats.ELATION },
                        { scaling: calcScaling(0.09, 0.009, elation, 'curved'), hits: 10, multiplier: Stats.ELATION },
                        { scaling: percent(talents.summon_skill_alt, 2), hits, multiplier: Stats.ELATION },
                      ]
                    : [
                        { scaling: calcScaling(0.3, 0.03, elation, 'curved'), multiplier: Stats.ELATION },
                        { scaling: calcScaling(0.09, 0.009, elation, 'curved'), hits: 10, multiplier: Stats.ELATION },
                      ],
                element: Element.QUANTUM,
                property: TalentProperty.ELATION,
                type: TalentType.ELATION,
                break: (form.aven_sp_elation ? 20 : 10) + hits * 5 + 100 / 3,
                sum: true,
                isFua: a.a4 && elationCount === (nihilux ? 2 : 1),
              },
              {
                name: 'AoE',
                value: [{ scaling: calcScaling(0.3, 0.03, elation, 'curved'), multiplier: Stats.ELATION }],
                element: Element.QUANTUM,
                property: TalentProperty.ELATION,
                type: TalentType.ELATION,
                break: form.aven_sp_elation ? 20 : 10,
                isFua: a.a4 && elationCount === (nihilux ? 2 : 1),
              },
              {
                name: 'DMG per Bounce',
                value: [{ scaling: calcScaling(0.09, 0.009, elation, 'curved'), multiplier: Stats.ELATION }],
                element: Element.QUANTUM,
                property: TalentProperty.ELATION,
                type: TalentType.ELATION,
                break: 10 / 3,
                isFua: a.a4 && elationCount === (nihilux ? 2 : 1),
              },
            ],
            ...(form.aven_sp_elation && form.fervor
              ? [
                  {
                    name: 'DMG per Fervor Bounce',
                    value: [{ scaling: percent(talents.summon_skill_alt, 2), multiplier: Stats.ELATION }],
                    element: Element.QUANTUM,
                    property: TalentProperty.ELATION,
                    type: TalentType.ELATION,
                    break: 5,
                    isFua: a.a4 && elationCount === (nihilux ? 2 : 1),
                  },
                ]
              : []),
          ],
        }
      },
      buffs: [
        {
          stat: Stats.P_SPD,
          name: `Faces of Elation ★ Three-Card Monte`,
          value: (nihilux?.cons ?? -1) >= 2 ? 0.25 : 0.15,
          when: () => nihilux && elationCount === 2,
          to: 'team',
        },
        {
          stat: Stats.P_SPD,
          name: `Ultimate`,
          value: percent(talents.ult, 1),
          when: (f) => f.aven_sp_skill,
        },
        {
          stat: Stats.ELATION,
          name: `Ascension 4 Passive`,
          value: 1,
          when: () => a.a4 && elationCount > 1,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Ascension 6 Passive`,
          value: (f) => (f.aven_sp_a6 ? 0.96 : 0.48),
          when: () => a.a6,
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Eidolon 1`,
          value: 0.24,
          when: () => c >= 1,
        },
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: `Eidolon 4`,
          value: 0.18,
          when: (f) => f.aven_sp_c4,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.ELATION_MERRYMAKE,
          name: `Eidolon 6`,
          value: 0.25,
          when: () => c >= 6,
        },
        {
          stat: Stats.ELATION,
          name: `Ascension 4 Passive`,
          value: 0.2,
          when: () => a.a4 && elationCount > 1,
          to: 'others',
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Ascension 6 Passive`,
          value: 0.48,
          when: (f) => f.aven_sp_a6,
          to: 'others',
        },
        { flag: StatsObjectKeys.MEMO_SKILL_ALT, when: (f) => f.aven_sp_elation },
      ],
      post: (base, _1, _2, _3, _4, globalCallback) => {
        globalCallback.push(
          effect(
            {
              id: '1513:kit:a2',
              label: 'Elation from SPD',
              source: 'Ascension 2 Passive',
              kind: 'threshold',
              weight: 999,
            },
            function (_x, _d, _w, all) {
              const spd = all[index].getSpd()
              if (spd >= 140 && a.a2) {
                all[index][Stats.ELATION].push({
                  name: `Ascension 2 Passive`,
                  source: 'Self',
                  value: 0.3 + _.min([spd - 140, 200]) * 0.01,
                  base: _.floor(_.min([spd - 140, 200]), 1).toLocaleString(),
                  multiplier: 0.01,
                  flat: `30%`,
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
