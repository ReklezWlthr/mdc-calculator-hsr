import _ from 'lodash'
import { AbilityTag, Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { Banger } from '@src/domain/conditional'
import { calcScaling } from '@src/core/utils/calculator'
import { ordered, output, effect } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent, hitsFor } from '../kit'
import { sparxieText } from './text/Sparxie'

const hit = hitsFor(Element.FIRE, Stats.ELATION)

export default defineKit(
  '1501',
  'Sparxie',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
    elation: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  sparxieText,
  ({ c, a, level, talents, team, index }) => {
    const { basic } = level
    const nihilux = _.find(team, (x) => x?.cId === '1511')
    if (nihilux) {
      talents.innate = {
        trace: `Innate Trace`,
        title: `Faces of Elation ★ Hat Trick`,
        content: `When <i class="text-red">the Path of Elation ascends</i>, Elation Skill's DMG multiplier increases by {{0}}% of its original multiplier, and ally targets ignore {{1}}% of the enemy target's DEF when dealing DMG. For every <span class="text-desc">10</span> <b class="text-indigo-300">Party Trick</b> held, triggering <b class="text-hsr-fire">Straight Fire</b> additionally provides <span class="text-desc">1</span> <b class="text-orange-600">Bliss</b>, up to {{2}}.`,
        value: [
          { base: 50, growth: 70, style: 'linear' },
          { base: 15, growth: 5, style: 'linear' },
          { base: 8, growth: 4, style: 'linear' },
        ],
        tag: AbilityTag.ENHANCE,
        level: (nihilux?.cons ?? -1) >= 2 ? 2 : 1,
        image: 'SkillIcon_1501_Aha.png',
      }
    }
    return {
      content: [
        Banger,
        {
          type: 'number',
          id: 'engagement',
          text: `Engagement Farming`,
          short: 'Engagement Farming',
          sub: 'Triggers: Basic ATK DMG+',
          ...talents.skill,
          show: true,
          default: 10,
          min: 0,
          max: 20,
          sync: true,
        },
        {
          type: 'number',
          id: 'sparxie_c2',
          text: `E2 CRIT DMG Bonus`,
          short: talents.c2.title,
          sub: 'E2, Stacks: CDMG+',
          ...talents.c2,
          show: c >= 2,
          default: 1,
          min: 0,
          max: 4,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'sparxie_c4',
          text: `E4 Elation Bonus`,
          short: talents.c4.title,
          sub: 'E4: Elation+',
          ...talents.c4,
          show: c >= 4,
          default: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'sparxie_aha',
          text: `Faces of Elation ★ Hat Trick`,
          short: 'Faces of Elation ★ Hat Trick',
          sub: 'Elation Skill+, DEF PEN+',
          ...talents.innate,
          show: !!nihilux,
          default: true,
        },
      ],
      teammate: ['sparxie_aha'],
      hits: (form, { globalMod }) => ({
        SKILL_SCALING: [],
        TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', [{ scaling: 0.5, multiplier: Stats.ATK }], 0, { sum: true })],
        BASIC_SCALING: [
          ...(form.engagement
            ? [
                hit(
                  TalentType.BA,
                  'Main Target',
                  [
                    { scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK },
                    { scaling: percent(talents.skill) * form.engagement, multiplier: Stats.ATK },
                  ],
                  10,
                  { sum: true, spendsSp: true },
                ),
                hit(
                  TalentType.BA,
                  'Adjacent',
                  [
                    { scaling: percent(talents.normal_alt, 1), multiplier: Stats.ATK },
                    { scaling: percent(talents.skill, 1) * form.engagement, multiplier: Stats.ATK },
                  ],
                  5,
                ),
              ]
            : [
                hit(
                  TalentType.BA,
                  'Single Target',
                  [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
                  10,
                  { sum: true },
                ),
              ]),
          ...(form.banger
            ? [
                hit(TalentType.BA, 'Certified Banger Main DMG', percent(talents.talent), 0, {
                  property: TalentProperty.ELATION,
                  sum: true,
                  punchline: form.banger,
                }),
                hit(TalentType.BA, 'Certified Banger Adjacent DMG', percent(talents.talent, 1), 0, {
                  property: TalentProperty.ELATION,
                  punchline: form.banger,
                }),
                hit(
                  TalentType.BA,
                  'Certified Banger Bounce DMG',
                  [{ scaling: percent(talents.talent, 1), hits: form.engagement, multiplier: Stats.ELATION }],
                  0,
                  { property: TalentProperty.ELATION, sum: true, punchline: form.banger },
                ),
              ]
            : []),
        ],
        MEMO_SKILL_SCALING: [
          hit(
            TalentType.ELATION,
            'Max Single Target DMG',
            [
              { scaling: percent(talents.summon_skill), multiplier: Stats.ELATION },
              {
                scaling: percent(talents.summon_skill, 1),
                hits: c >= 6 ? _.min([20 + globalMod.punchline, 40]) : 20,
                multiplier: Stats.ELATION,
              },
            ],
            25 / 3,
            { property: TalentProperty.ELATION, sum: true },
          ),
          hit(TalentType.ELATION, 'AoE', percent(talents.summon_skill), 20 / 3, { property: TalentProperty.ELATION }),
          hit(TalentType.ELATION, 'DMG per Bounce', percent(talents.summon_skill, 1), 5 / 3, {
            property: TalentProperty.ELATION,
          }),
        ],
      }),
      buffs: [
        {
          stat: StatsObjectKeys.ELATION_SKILL_MULT,
          name: `Faces of Elation ★ Hat Trick`,
          value: (nihilux?.cons ?? -1) >= 2 ? 1.2 : 0.5,
          when: (f) => f.sparxie_aha,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Eidolon 2`,
          value: (f) => f.sparxie_c2 * 0.1,
          when: (f) => f.sparxie_c2,
        },
        {
          stat: Stats.ELATION,
          name: `Eidolon 4`,
          value: 0.36,
          when: (f) => f.sparxie_c4,
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Eidolon 6`,
          value: 0.2,
          when: () => c >= 6,
        },
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: `Faces of Elation ★ Hat Trick`,
          value: (nihilux?.cons ?? -1) >= 2 ? 0.2 : 0.15,
          when: (f) => f.sparxie_aha,
          to: 'team',
        },
        { flag: StatsObjectKeys.BA_ALT, when: (f) => f.engagement },
        {
          stat: Stats.CRIT_DMG,
          name: `Ascension 6 Passive`,
          value: (_f, _x, { globalMod }) => _.min([globalMod.punchline * 0.08, 0.8]),
          when: (_f, _x, { globalMod }) => a.a6 && globalMod.punchline,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Eidolon 1`,
          value: (_f, _x, { globalMod }) => _.min([globalMod.punchline * 0.015, 0.15]),
          when: (_f, _x, { globalMod }) => c >= 1 && globalMod.punchline,
          to: 'team',
        },
      ],
      post: (base, form, _2, _3, _4, globalCallback) => {
        base.CALLBACK.push(
          effect(
            {
              id: '1501:kit:a2',
              label: 'Elation from ATK',
              source: 'Ascension 2 Passive',
              kind: 'threshold',
              cross: true,
              weight: 999,
            },
            function (x) {
              const atk = x.getAtk()
              if (atk > 2000)
                x.Elation.push({
                  name: `Ascension 2 Passive`,
                  source: 'Self',
                  value: _.min([((atk - 2000) / 100) * 0.05, 0.8]),
                  base: `${_.floor(_.min([atk - 2000, 1600]), 1).toLocaleString()} ÷ 100`,
                  multiplier: 0.05,
                })

              return x
            },
          ),
        )
        globalCallback.push(
          output(
            ordered(99, function (_x, _d, _w, a) {
              a[index].ULT_SCALING = [
                hit(
                  TalentType.ULT,
                  'AoE',
                  [
                    { scaling: percent(talents.ult), multiplier: Stats.ATK },
                    { scaling: 0.6 * a[index].getTotalElation(), multiplier: Stats.ATK },
                  ],
                  20,
                  { sum: true },
                ),
              ]
              if (form.banger) {
                a[index].ULT_SCALING.push(
                  hit(TalentType.ULT, 'Certified Banger DMG', percent(talents.talent, 3), 0, {
                    property: TalentProperty.ELATION,
                    sum: true,
                    punchline: form.banger,
                  }),
                )
              }
              return a
            }),
          ),
        )
      },
    }
  },
)
