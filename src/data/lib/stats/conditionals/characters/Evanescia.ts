import _ from 'lodash'
import { AbilityTag, Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { Banger } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { effect } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { evanesciaText } from './text/Evanescia'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1505',
  'Evanescia',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
    elation: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  evanesciaText,
  ({ c, a, level, talents, team, index }) => {
    const { ult } = level
    const totalPT = `For every <span class="text-desc">480</span> <b class="text-indigo-300">Party Trick</b> accumulated, the DMG multiplier of the next Ultimate and the multiplier of the <b class="text-elation">Elation DMG</b> dealt by that Ultimate via the Talent increases by {{2}}% of their respective original values. This effect cannot stack.`
    const nihilux = _.find(team, (x) => x?.cId === '1511')
    if (nihilux) {
      talents.innate = {
        trace: `Innate Trace`,
        title: `Faces of Elation ★ Pages to Petals`,
        content: `When the <i class="text-red">the Path of Elation ascends</i>, overflow Energy can accumulate up to {{0}}. After using Ultimate, clears this accumulation to regenerate an equal amount of Energy. This instance of regeneration will not trigger the Talent's <b class="text-blue">Certified Banger</b> gain effect. The DMG dealt ignores {{1}}% of the enemy target's DEF. ${totalPT}`,
        value: [
          { base: 60, growth: 180, style: 'linear' },
          { base: 10, growth: 14, style: 'linear' },
          { base: 75, growth: 75, style: 'linear' },
        ],
        tag: AbilityTag.ENHANCE,
        level: (nihilux?.cons ?? -1) >= 2 ? 2 : 1,
        image: 'SkillIcon_1505_Aha.png',
      }
    }
    return {
      content: [
        { ...Banger, default: 280, duration: c >= 6 ? 3 : 2 },
        {
          type: 'toggle',
          id: 'fox_vuln',
          text: `Master Fox Vulnerability`,
          short: 'Vulnerability',
          sub: 'Vulnerability+',
          ...talents.a4,
          show: a.a4,
          default: true,
          debuff: true,
          duration: 3,
        },
        {
          type: 'number',
          id: 'aha_ult_mult',
          text: `Accumulated Party Trick`,
          short: 'Party Trick',
          sub: 'Amount: Ult DMG+',
          ...talents.innate,
          content: totalPT,
          show: !!nihilux,
          default: 500,
          min: 0,
        },
        {
          type: 'toggle',
          id: 'aha_def_pen',
          text: `Faces of Elation [DEF PEN]`,
          short: 'Faces of Elation',
          sub: 'DEF PEN+',
          ...talents.innate,
          show: !!nihilux,
          default: true,
        },
      ],
      teammate: ['fox_vuln'],
      hits: (form, { globalMod }) => {
        const bounce =
          +globalMod.enemy_count === 1 ? 9 : +globalMod.enemy_count === 2 ? 7 : +globalMod.enemy_count >= 3 ? 6 : 5
        return {
          BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
          SKILL_SCALING: [
            hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, {
              sum: true,
              hitSplit: [0.2, 0.2, 0.2, 0.4],
            }),
            hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10),
            ...(form.banger
              ? [
                  {
                    name: 'Certified Banger DMG',
                    value: [{ scaling: percent(talents.talent), multiplier: Stats.ELATION }],
                    element: Element.PHYSICAL,
                    property: TalentProperty.ELATION,
                    type: TalentType.SKILL,
                    sum: true,
                    punchline: form.banger,
                  },
                ]
              : []),
          ],
          MEMO_SKILL_SCALING: [
            {
              name: 'AoE',
              value: [{ scaling: percent(talents.summon_skill), multiplier: Stats.ELATION }],
              element: Element.PHYSICAL,
              property: TalentProperty.ELATION,
              type: TalentType.ELATION,
              break: 20,
              sum: true,
            },
          ],
          TALENT_SCALING: [
            hit(TalentType.TALENT, 'AoE', percent(talents.talent, 4), 10, { property: TalentProperty.FUA, sum: true }),
            ...(form.banger
              ? [
                  {
                    name: 'AoE Certified Banger DMG',
                    value: [{ scaling: percent(talents.talent, 3), multiplier: Stats.ELATION }],
                    element: Element.PHYSICAL,
                    property: TalentProperty.ELATION,
                    type: TalentType.TALENT,
                    sum: true,
                  },
                ]
              : []),
          ],
          TECHNIQUE_SCALING: [
            {
              name: 'AoE',
              value: [{ scaling: 1, multiplier: Stats.ATK }],
              element: Element.PHYSICAL,
              property: TalentProperty.NORMAL,
              type: TalentType.TECH,
              sum: true,
            },
          ],
          ULT_SCALING: [
            ...[
              {
                name: 'Total Single-Target DMG',
                value: [
                  { scaling: percent(talents.ult), multiplier: Stats.ATK },
                  { scaling: calcScaling(0.72, 0.048, ult, 'curved'), multiplier: Stats.ATK, hits: a.a2 ? bounce : 5 },
                ],
                element: Element.PHYSICAL,
                property: TalentProperty.NORMAL,
                type: TalentType.ULT,
                break: 45,
                sum: true,
              },
              {
                name: 'AoE',
                value: [{ scaling: percent(talents.ult), multiplier: Stats.ATK }],
                element: Element.PHYSICAL,
                property: TalentProperty.NORMAL,
                type: TalentType.ULT,
                break: 20,
              },
              {
                name: 'DMG per Bounce',
                value: [{ scaling: calcScaling(0.72, 0.048, ult, 'curved'), multiplier: Stats.ATK }],
                element: Element.PHYSICAL,
                property: TalentProperty.NORMAL,
                type: TalentType.ULT,
                break: 5,
              },
            ],
            ...(form.banger
              ? [
                  {
                    name: 'Total Certified Banger DMG',
                    value: [
                      { scaling: percent(talents.talent, 1), multiplier: Stats.ELATION },
                      {
                        scaling: percent(talents.talent, 2) * (a.a2 ? bounce : 5),
                        multiplier: Stats.ELATION,
                      },
                    ],
                    element: Element.PHYSICAL,
                    property: TalentProperty.ELATION,
                    type: TalentType.ULT,
                    sum: true,
                    punchline: _.max([form.banger, 480]),
                  },
                  {
                    name: 'AoE Certified Banger DMG',
                    value: [{ scaling: percent(talents.talent, 1), multiplier: Stats.ELATION }],
                    element: Element.PHYSICAL,
                    property: TalentProperty.ELATION,
                    type: TalentType.ULT,
                    punchline: _.max([form.banger, 480]),
                  },
                  {
                    name: 'Bounce Certified Banger DMG',
                    value: [{ scaling: percent(talents.talent, 2), multiplier: Stats.ELATION }],
                    element: Element.PHYSICAL,
                    property: TalentProperty.ELATION,
                    type: TalentType.ULT,
                    punchline: _.max([form.banger, 480]),
                  },
                ]
              : []),
          ],
        }
      },
      buffs: [
        {
          stat: StatsObjectKeys.ULT_MULT,
          name: `Faces of Elation ★ Pages to Petals`,
          value: (f) => _.floor(f.aha_ult_mult / 480) * ((nihilux?.cons ?? -1) >= 2 ? 1.5 : 0.75),
          when: (f) => +f.aha_ult_mult >= 480,
        },
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: `Faces of Elation ★ Pages to Petals`,
          value: (nihilux?.cons ?? -1) >= 2 ? 0.24 : 0.1,
          when: (f) => f.aha_def_pen,
        },
        {
          stat: Stats.CRIT_RATE,
          name: `Ascension 2 Passive`,
          value: 0.3,
          when: () => a.a2,
        },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Ascension 4 Passive`,
          value: (f) => 0.12 * (f.fox_vuln || 1),
          when: (f) => f.fox_vuln,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Eidolon 2`,
          value: 0.36,
          when: () => c >= 2,
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Eidolon 1`,
          value: 0.2,
          when: () => c >= 1,
        },
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: `Eidolon 4`,
          value: 0.12,
          when: () => c >= 4,
        },
        {
          stat: StatsObjectKeys.ELATION_MERRYMAKE,
          name: `Eidolon 6`,
          value: (f) => ({
            value: 0.15 + (_.min([f.banger || 0, 1000]) / 100) * 0.02,
            base: `${_.min([f.banger || 0, 1000]).toLocaleString()} ÷ 100`,
            multiplier: 0.02,
            flat: '15%',
          }),
          when: () => c >= 6,
        },
      ],
      post: (base, _1, _2, _3, _4, globalCallback) => {
        globalCallback.push(
          effect(
            {
              id: '1505:kit:talent',
              label: 'Elation from CRIT DMG',
              source: 'Talent',
              kind: 'threshold',
              weight: 10001,
            },
            function (_x, _d, _w, a) {
              const cdmg = a[index].getConvertibleCritDmg()
              a[index][Stats.ELATION].push({
                name: `Talent`,
                source: 'Self',
                value: cdmg * 0.2,
                base: toPercentage(cdmg),
                multiplier: 0.2,
              })

              return a
            },
          ),
        )
      },
    }
  },
)
