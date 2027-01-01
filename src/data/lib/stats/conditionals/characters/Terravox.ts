import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { effect, deferRows } from '@src/domain/stats'
import { teamOptionGenerator } from '@src/core/utils/data_format'
import { defineKit, flat, hitsFor, percent, shield } from '../kit'
import { terravoxText } from './text/Terravox'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1414',
  'Dan Heng • Permansor Terrae',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  terravoxText,
  ({ c, a, level, talents, team, index }) => {
    const { basic } = level

    return {
      content: [
        {
          type: 'element',
          id: 'bondmate',
          unique: true,
          text: `Bondmate`,
          short: 'Bondmate',
          sub: 'Ally: ATK+',
          ...talents.skill,
          show: true,
          default: '1',
          options: teamOptionGenerator(team),
        },
      ],
      teammate: ['bondmate'],
      hits: {
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', calcScaling(0.5, 0.1, basic, 'linear'), 10, {
            sum: true,
            hitSplit: [0.3, 0.7],
          }),
        ],
        SKILL_SCALING: [
          shield('Maximum Shield', [{ scaling: percent(talents.skill), multiplier: Stats.ATK }], {
            flat: flat(talents.skill, 1),
            multiplier: 3,
            sum: true,
          }),
          shield('Cast Shield', [{ scaling: percent(talents.skill), multiplier: Stats.ATK }], {
            flat: flat(talents.skill, 1),
          }),
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true }),
          shield('Cast Shield', [{ scaling: percent(talents.ult, 1), multiplier: Stats.ATK }], {
            flat: flat(talents.ult, 2),
            multiplier: c >= 2 ? 2 : 1,
          }),
        ],
        TALENT_SCALING: [
          // Souldragon acts under the Talent, but the Ultimate's text gives its DMG: `talents.ult` here is intended
          hit(TalentType.NONE, `Souldragon Follow-up ATK`, percent(talents.ult, 3), 0, {
            property: TalentProperty.FUA,
            hitSplit: [0.25, 0.25, 0.25, 0.25],
            summon: true,
            sum: true,
          }),
          shield('Souldragon Shield', [{ scaling: percent(talents.talent), multiplier: Stats.ATK }], {
            flat: flat(talents.talent, 1),
          }),
          ...(a.a6
            ? [
                shield(
                  'Souldragon Shield (A6 Least Shield)',
                  [{ scaling: percent(talents.talent) + 0.05, multiplier: Stats.ATK }],
                  { flat: flat(talents.talent, 1) + 100 },
                ),
              ]
            : []),
        ],
      },
      buffs: [],
      shared: (base, form) => {
        _.forEach(team, (x, i) => {
          if (+form.bondmate - 1 === i && x?.cId === base.ID) {
            base.SUMMON = true
          }
        })
      },
      post: (base, form, _2, _3, allForm, globalCallback) => {
        globalCallback.push(
          effect(
            {
              id: '1414:kit:bondmate',
              label: 'Bondmate ATK from own ATK',
              source: 'Ascension 2 Passive',
              kind: 'snapshot',
              weight: 99,
            },
            function (_b, _d, _w, all) {
              const atk = all[index].getAtk(true)
              const xATK = {
                name: 'Bondmate',
                value: 0.15 * atk,
                base: atk,
                multiplier: 0.15,
              }
              _.forEach(all, (x, i) => {
                if (+form.bondmate - 1 === i && x?.ID) {
                  x.X_ATK.push({ ...xATK, source: index === i ? 'Self' : 'Dan Heng • Permansor Terrae' })
                  deferRows(() => {
                    base.TALENT_SCALING.push(
                      hit(TalentType.NONE, `Souldragon Additional DMG (${x.NAME})`, percent(talents.ult, 3), 0, {
                        element: x.ELEMENT,
                        property: TalentProperty.ADD,
                        ofOriginal: c >= 2 ? 2 : 1,
                        overrideIndex: i,
                        summon: true,
                        sum: true,
                      }),
                    )
                  })
                  deferRows(() => {
                    if (a.a6) {
                      base.TALENT_SCALING.push(
                        hit(TalentType.NONE, `A6 Souldragon Additional DMG (${x.NAME})`, 0.4, 0, {
                          element: x.ELEMENT,
                          property: TalentProperty.ADD,
                          ofOriginal: c >= 2 ? 2 : 1,
                          overrideIndex: i,
                          summon: true,
                          sum: true,
                        }),
                      )
                    }
                  })
                  if (c >= 4) {
                    x.DMG_REDUCTION.push({
                      name: 'Eidolon 4',
                      value: 0.2,
                      source: index === i ? 'Self' : 'Dan Heng • Permansor Terrae',
                    })
                  }
                  if (c >= 1) {
                    x.ALL_TYPE_RES_PEN.push({
                      name: 'Eidolon 1',
                      value: 0.18,
                      source: index === i ? 'Self' : 'Dan Heng • Permansor Terrae',
                    })
                  }
                  if (c >= 6) {
                    x.DEF_PEN.push({
                      name: 'Eidolon 6',
                      value: 0.12,
                      source: index === i ? 'Self' : 'Dan Heng • Permansor Terrae',
                    })
                  }
                  deferRows(() => {
                    if (c >= 6) {
                      x.ULT_SCALING.push(
                        hit(TalentType.NONE, `E6 Additional DMG (${x.NAME})`, 3.3, 0, {
                          element: x.ELEMENT,
                          property: TalentProperty.ADD,
                          overrideIndex: i,
                          summon: true,
                        }),
                      )
                    }
                  })
                }
                if (_.some(allForm, (af) => af?.bondmate) && c >= 6) {
                  const vulnerability = {
                    name: 'Eidolon 6',
                    value: 0.2,
                    source: index === i ? 'Self' : 'Dan Heng • Permansor Terrae',
                  }
                  x.VULNERABILITY.push(vulnerability)
                  x.SUMMON_STATS?.VULNERABILITY.push(vulnerability)
                }
              })
              return all
            },
          ),
        )
      },
    }
  },
)
