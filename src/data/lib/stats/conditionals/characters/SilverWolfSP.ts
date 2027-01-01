import { afterAllRows } from '../../trueDmg'
import { addDebuff } from '@src/core/utils/finder'
import _ from 'lodash'
import { AbilityTag, Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { Banger } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { effect } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { silverWolfSPText } from './text/SilverWolfSP'

const hit = hitsFor(Element.IMAGINARY)

const LOOT_BOX = 'Top Loot Box AoE'
const LOOT_SWORD = 'Big Flipping Sword True DMG'

export default defineKit(
  '1506',
  'Silver Wolf LV.999',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
    elation: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  silverWolfSPText,
  ({ c, a, level, talents, team, index }) => {
    const { basic, ult } = level
    const nihilux = _.find(team, (x) => x?.cId === '1511')
    if (nihilux) {
      talents.innate = {
        trace: `Innate Trace`,
        title: `Faces of Elation ★ Holographic Mirage`,
        content: `When <i class="text-red">the Path of Elation ascends</i>, <b class="text-violet-300">Hidden MMR</b> can overflow up to {{0}} after reaching its upper limit. Increases CRIT DMG by <span class="text-desc">40%</span>. For every <span class="text-desc">1</span> point of <b class="text-indigo-300">Party Trick</b> gained, simultaneously grants <b class="text-violet-300">Hidden MMR</b> equal to {{1}}% of that amount.`,
        value: [
          { base: 360, growth: 639, style: 'linear' },
          { base: 20, growth: 20, style: 'linear' },
        ],
        tag: AbilityTag.ENHANCE,
        level: (nihilux?.cons ?? -1) >= 2 ? 2 : 1,
        image: 'SkillIcon_1506_Aha.png',
      }
    }
    return {
      content: [
        Banger,
        {
          type: 'toggle',
          id: 'invincible_player',
          unique: true,
          text: `Godmode Player`,
          short: 'Godmode Player',
          sub: c >= 1 ? 'Enhanced Basic, E1: Vul+' : 'Enhanced Basic ATK',
          ...talents.ult,
          show: true,
          default: true,
          sync: true,
        },
        {
          type: 'number',
          id: 'swsp_sword',
          text: `Big Flipping Swords`,
          short: 'Big Flipping Swords',
          sub: 'Swords per Enhanced Basic ATK',
          ...talents.ult,
          show: true,
          default: 0,
          min: 0,
          max: 3,
        },
        {
          type: 'number',
          id: 'hidden_ranking',
          text: `Hidden MMR`,
          short: 'Hidden MMR',
          sub: 'Stacks: CR+, CDMG+',
          ...talents.talent,
          show: true,
          default: 60,
          min: 0,
          max: nihilux ? ((nihilux?.cons ?? -1) >= 2 ? 999 : 360) : 300,
        },
        {
          type: 'toggle',
          id: 'swsp_e6',
          reapplies: c >= 6,
          text: `Absolute Weakness`,
          short: 'Absolute Weakness',
          sub: 'All Weaknesses, RES−',
          ...talents.c6,
          show: c >= 6,
          default: true,
          debuff: true,
        },
        {
          type: 'toggle',
          id: 'swsp_e6_merry',
          text: `E6 Enhanced BA Merrymake`,
          short: talents.c6.title,
          sub: 'E6: Merrymake+',
          ...talents.c6,
          show: c >= 6,
          default: true,
        },
        {
          type: 'toggle',
          id: 'swsp_aha',
          text: `Faces of Elation ★ Holographic Mirage`,
          short: 'Faces of Elation',
          sub: 'CDMG+',
          ...talents.innate,
          show: !!nihilux,
          default: true,
        },
      ],
      teammate: ['swsp_e6'],
      hits: (form, { globalMod }) => {
        const add = {
          name: 'Talent Elation DMG',
          value: [{ scaling: percent(talents.talent), multiplier: Stats.ELATION }],
          element: Element.IMAGINARY,
          property: TalentProperty.ELATION,
          type: TalentType.BA,
          sum: true,
          punchline: form.banger,
        }
        /**
         * Top Loot Box, and the swords it rolls. Without a number of swords the row is every box's,
         * and counts only when ticked.
         */
        const lootBox = (triggers: number, swords?: number) => {
          const boxes = (hits: number) => [
            { scaling: calcScaling(0.45, 0.045, ult, 'curved'), multiplier: Stats.ELATION, hits },
          ]
          const box = {
            value: boxes(triggers),
            element: Element.IMAGINARY,
            punchline: form.banger,
            merrymake: form.swsp_e6_merry ? 0.5 : 0,
          }
          const times = triggers > 1 ? ` (×${triggers})` : ''
          return [
            {
              ...box,
              name: LOOT_BOX + times,
              multiplier: 1 / globalMod.enemy_count,
              property: TalentProperty.ELATION,
              type: TalentType.NONE,
              sum: true,
            },
            ...(swords === 0
              ? []
              : [
                  {
                    ...box,
                    name: LOOT_SWORD,
                    value: boxes(swords ?? triggers),
                    multiplier: 0.2 / globalMod.enemy_count,
                    property: TalentProperty.TRUE,
                    type: TalentType.SKILL,
                    sum: !!swords,
                    hitSplit: [0.2, 0.2, 0.2, 0.2, 0.2],
                  },
                ]),
          ]
        }
        return {
          SKILL_SCALING: [
            hit(TalentType.SKILL, 'AoE', percent(talents.skill), 10, { sum: true }),
            ...(form.banger ? [{ ...add, type: TalentType.SKILL }] : []),
          ],
          BASIC_SCALING: [
            ...(form.invincible_player
              ? [
                  {
                    name: 'Total Bounce DMG',
                    value: [
                      {
                        scaling: calcScaling(0.012, 0.0024, basic, 'linear'),
                        multiplier: form.banger ? Stats.ELATION : Stats.ATK,
                        hits: 100,
                      },
                    ],
                    ofOriginal: 1 + _.min([_.floor(form.hidden_ranking / 60), 2]) * 0.15,
                    element: Element.IMAGINARY,
                    property: form.banger ? TalentProperty.ELATION : TalentProperty.NORMAL,
                    type: TalentType.BA,
                    break: 10,
                    sum: true,
                    punchline: form.banger,
                    merrymake: form.swsp_e6_merry ? 0.5 : 0,
                  },
                  {
                    name: 'DMG per Bounce',
                    value: [
                      {
                        scaling: calcScaling(0.012, 0.0024, basic, 'linear'),
                        multiplier: form.banger ? Stats.ELATION : Stats.ATK,
                      },
                    ],
                    ofOriginal: 1 + _.min([_.floor(form.hidden_ranking / 60), 2]) * 0.15,
                    element: Element.IMAGINARY,
                    property: form.banger ? TalentProperty.ELATION : TalentProperty.NORMAL,
                    type: TalentType.BA,
                    break: 0.1,
                    punchline: form.banger,
                    merrymake: form.swsp_e6_merry ? 0.5 : 0,
                  },
                  {
                    name: 'Final Hit AoE',
                    value: [
                      {
                        scaling: calcScaling(0.5, 0.1, basic, 'linear'),
                        multiplier: form.banger ? Stats.ELATION : Stats.ATK,
                      },
                    ],
                    multiplier: 1 / globalMod.enemy_count,
                    ofOriginal: 1 + _.min([_.floor(form.hidden_ranking / 60), 2]) * 0.15,
                    element: Element.IMAGINARY,
                    property: form.banger ? TalentProperty.ELATION : TalentProperty.NORMAL,
                    type: TalentType.BA,
                    break: 10 / globalMod.enemy_count,
                    sum: true,
                    punchline: form.banger,
                    merrymake: form.swsp_e6_merry ? 0.4 : 0,
                  },
                ]
              : [
                  {
                    name: 'Single Target',
                    value: [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
                    element: Element.IMAGINARY,
                    property: TalentProperty.NORMAL,
                    type: TalentType.BA,
                    break: 10,
                    sum: true,
                  },
                ]),
            ...(form.banger ? [{ ...add, merrymake: form.swsp_e6_merry ? 0.5 : 0 }] : []),
            // three in each Enhanced Basic ATK
            ...(form.invincible_player ? lootBox(3, _.clamp(form.swsp_sword || 0, 0, 3)) : []),
          ],
          // the Ultimate only enters Godmode: its Top Loot Box comes from the Enhanced Basic ATK and from Skill Points
          TALENT_SCALING: form.invincible_player && form.banger ? lootBox(1) : [],
          ULT_SCALING: [],
          // outside Godmode the Elation Skill only gains Hidden MMR
          MEMO_SKILL_SCALING: form.invincible_player
            ? [
                {
                  name: 'Total Single Target DMG',
                  value: [{ scaling: percent(talents.summon_skill), hits: 6, multiplier: Stats.ELATION }],
                  element: Element.IMAGINARY,
                  property: TalentProperty.ELATION,
                  type: TalentType.ELATION,
                  break: 60,
                  sum: true,
                  punchlineBonus: c >= 4 ? globalMod.punchline * 5 : 0,
                },
                {
                  name: 'DMG per Bounce',
                  value: [{ scaling: percent(talents.summon_skill), multiplier: Stats.ELATION }],
                  element: Element.IMAGINARY,
                  property: TalentProperty.ELATION,
                  type: TalentType.ELATION,
                  break: 10,
                  punchlineBonus: c >= 4 ? globalMod.punchline * 5 : 0,
                },
              ]
            : [],
          TECHNIQUE_SCALING: [
            {
              name: 'Funky Munch Bean',
              eachWave: true,
              value: [{ scaling: calcScaling(0.45, 0.045, ult, 'curved'), multiplier: Stats.ELATION }],
              multiplier: 1 / globalMod.enemy_count,
              element: Element.IMAGINARY,
              property: TalentProperty.ELATION,
              type: TalentType.NONE,
              break: 10,
              sum: true,
              punchline: 99,
            },
          ],
        }
      },
      buffs: [
        {
          stat: Stats.CRIT_DMG,
          name: `Faces of Elation ★ Holographic Mirage`,
          value: 0.4,
          when: (f) => f.swsp_aha,
        },
        {
          stat: StatsObjectKeys.ADD_DEBUFF,
          name: `Absolute Weakness`,
          when: (f) => f.swsp_e6,
          to: 'others',
        },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Eidolon 1`,
          value: 0.2,
          when: (f) => f.invincible_player && c >= 1,
          to: 'team',
        },
      ],
      self: (base, form, { debuffs, weakness, globalMod }) => {
        if (form.invincible_player) {
          base.BA_ALT = true
          addDebuff(debuffs, DebuffTypes.OTHER)
        }
        if (form.swsp_e6) {
          weakness.push(
            ..._.filter<Element>(
              _.filter(Element, (item) => item !== Element.NONE),
              (item) => !_.includes(weakness, item),
            ),
          )
          base.ADD_DEBUFF.push({
            name: `Absolute Weakness`,
            source: 'Self',
          })
          addDebuff(debuffs, DebuffTypes.ABSOLUTE)
        }
      },
      post: (base, form, _2, _3, _4, globalCallback) => {
        // the sword is a share of the whole loot box, not of the part each enemy takes
        afterAllRows(globalCallback, (all) => {
          // a box from a Skill Point can trigger Great Boon, which the boxes inside an Enhanced Basic ATK cannot.
          // Nothing else that rides on attacks lands there.
          all[index].TALENT_SCALING = _.filter(all[index].TALENT_SCALING, (row) =>
            _.includes([LOOT_BOX, LOOT_SWORD, 'Great Boon DMG'], row.name),
          )
          _.forEach([all[index].BASIC_SCALING, all[index].TALENT_SCALING], (list) => {
            const box = _.find(list, (row: { name: string }) => _.startsWith(row.name, LOOT_BOX))
            const sword = _.findIndex(list, (row: { name: string }) => _.startsWith(row.name, LOOT_SWORD))
            if (box && sword >= 0)
              list[sword] = {
                ...list[sword],
                trueOf: { hit: { ...box, multiplier: 1, value: list[sword].value }, share: 0.2 },
              }
          })
        })
        globalCallback.push(
          effect(
            {
              id: '1506:kit:a2',
              label: 'Elation from SPD',
              source: 'Ascension 2 Passive',
              kind: 'threshold',
              weight: 999,
            },
            function (_x, _d, _w, all) {
              const spd = all[index].getSpd()
              if (spd >= 160 && a.a2) {
                all[index][Stats.ELATION].push({
                  name: `Ascension 2 Passive`,
                  source: 'Self',
                  value: 0.5 + _.min([spd - 160, 100]) * 0.02,
                  base: _.floor(_.min([spd - 160, 100]), 1).toLocaleString(),
                  multiplier: 0.02,
                  flat: `50%`,
                })
              }

              return all
            },
          ),
        )
        base.CALLBACK.push(
          effect(
            {
              id: '1506:kit:talent',
              label: 'CRIT Rate and CRIT DMG from CRIT Rate',
              source: 'Talent',
              kind: 'aura',
              weight: 99,
            },
            function (x) {
              if (form.invincible_player) {
                const cr = _.min([x.getValue(Stats.CRIT_RATE), 1])
                const stacksForCr = _.ceil((1 - cr) / percent(talents.talent, 1))
                x[Stats.CRIT_RATE].push({
                  name: `Talent`,
                  source: 'Self',
                  value: _.min([form.hidden_ranking, stacksForCr]) * percent(talents.talent, 1),
                  base: _.min([form.hidden_ranking, stacksForCr]),
                  multiplier: percent(talents.talent, 1),
                })
                if (form.hidden_ranking > stacksForCr) {
                  x[Stats.CRIT_DMG].push({
                    name: `Talent`,
                    source: 'Self',
                    value: (form.hidden_ranking - stacksForCr) * percent(talents.talent, 2),
                    base: form.hidden_ranking - stacksForCr,
                    multiplier: percent(talents.talent, 2),
                  })
                }
              }

              return x
            },
          ),
        )
      },
    }
  },
)
