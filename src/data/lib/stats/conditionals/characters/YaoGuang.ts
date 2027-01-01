import _ from 'lodash'
import { AbilityTag, Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { Banger } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { effect, deferRows } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { yaoGuangText } from './text/YaoGuang'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1502',
  'Yao Guang',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
    elation: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  yaoGuangText,
  ({ c, a, level, talents, team, index }) => {
    const { elation } = level
    const nihilux = _.find(team, (x) => x?.cId === '1511')
    if (nihilux) {
      talents.innate = {
        trace: `Innate Trace`,
        title: `Faces of Elation ★ Mind Reading`,
        content: `When <i class="text-red">the Path of Elation ascends</i>, the DMG multiplier of the <b class="text-desc">Great Boon</b> effect increases by an amount equal to {{0}}% of its original value. After using Ultimate, Yao Guang regenerates a fixed amount of <span class="text-desc">{{1}}</span> Energy and gains <span class="text-desc">10</span> <b class="text-orange-600">Bliss</b>.`,
        value: [
          { base: 20, growth: 20, style: 'linear' },
          { base: 12, growth: 18, style: 'linear' },
        ],
        tag: AbilityTag.ENHANCE,
        level: (nihilux?.cons ?? -1) >= 2 ? 2 : 1,
        image: 'SkillIcon_1502_Aha.png',
      }
    }
    return {
      content: [
        { ...Banger, duration: a.a6 ? 3 : 2 },
        {
          type: 'toggle',
          id: 'yao_skill',
          text: `Yao Guang's Zone`,
          short: talents.skill.title,
          sub: 'Allies: Elation+',
          ...talents.skill,
          show: true,
          default: true,
          duration: 3,
          expireTurnStart: true,
        },
        {
          type: 'toggle',
          id: 'yao_ult',
          text: `Ultimate All-Type RES PEN`,
          short: talents.ult.title,
          sub: 'All-Type RES PEN+',
          ...talents.ult,
          show: true,
          default: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'woe_whisper',
          text: `Woe's Whisper`,
          short: "Woe's Whisper",
          sub: 'Vulnerability+',
          ...talents.summon_skill,
          show: true,
          default: true,
          debuff: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'yao_e4',
          text: `E4 Elation Skill Multiplier`,
          short: talents.c4.title,
          sub: 'E4: Elation Skill DMG+',
          ...talents.c4,
          show: c >= 4,
          default: false,
        },
      ],
      teammate: ['yao_skill', 'yao_ult', 'woe_whisper', 'yao_e4'],
      hits: {
        BASIC_SCALING: [
          hit(TalentType.BA, 'Main', percent(talents.normal), 10, { sum: true, hitSplit: [0.25, 0.25, 0.25, 0.25] }),
          hit(TalentType.BA, 'Adjacent', percent(talents.normal, 1), 5, { hitSplit: [0.25, 0.25, 0.25, 0.25] }),
        ],
        MEMO_SKILL_SCALING: [
          hit(
            TalentType.ELATION,
            'Max Single Target DMG',
            [
              { scaling: percent(talents.summon_skill), multiplier: Stats.ELATION },
              {
                scaling: percent(talents.summon_skill, 1),
                multiplier: Stats.ELATION,
                hits: 5,
              },
            ],
            70,
            { multiplier: c >= 6 ? 2 : 1, property: TalentProperty.ELATION, sum: true },
          ),
          hit(TalentType.ELATION, 'AoE', [{ scaling: percent(talents.summon_skill), multiplier: Stats.ELATION }], 20, {
            multiplier: c >= 6 ? 2 : 1,
            property: TalentProperty.ELATION,
          }),
          hit(
            TalentType.ELATION,
            'DMG per Bounce',
            [{ scaling: percent(talents.summon_skill, 1), multiplier: Stats.ELATION }],
            10,
            { multiplier: c >= 6 ? 2 : 1, property: TalentProperty.ELATION },
          ),
        ],
      },
      buffs: [
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Ultimate`,
          value: percent(talents.ult),
          when: (f) => f.yao_ult,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Woe's Whisper`,
          value: 0.16,
          when: (f) => f.woe_whisper,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Ascension 4 Pasive`,
          value: 0.6,
          when: () => a.a4,
        },
        {
          stat: StatsObjectKeys.ELATION_DEF_PEN,
          name: `Eidolon 1`,
          value: 0.2,
          when: () => c >= 1,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.ELATION_SKILL_MULT,
          original: true,
          name: `Eidolon 4`,
          value: 0.5,
          when: (f, x) => f.yao_e4 && !x.SUMMON_ID,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.ELATION_MERRYMAKE,
          name: `Eidolon 6`,
          value: 0.25,
          when: () => c >= 6,
          to: 'team',
        },
      ],
      post: (base, form, _2, _3, _4, globalCallback) => {
        // fixed grants run with the set-up callbacks, so that stat checks see them
        globalCallback.push(function (_x, _d, _w, a) {
          _.forEach(a, (unit, i: number) => {
            if (form.yao_skill) {
              if (c >= 2) {
                _.forEach(_.compact([unit, unit.SUMMON_STATS as any]), (item) => {
                  item[Stats.P_SPD].push({
                    name: `Eidolon 2`,
                    source: i === index ? 'Self' : 'Yao Guang',
                    value: 0.12,
                  })
                  item[Stats.ELATION].push({
                    name: `Eidolon 2`,
                    source: i === index ? 'Self' : 'Yao Guang',
                    value: 0.16,
                  })
                })
              }
            }
          })
          return a
        })
        globalCallback.push(
          effect(
            {
              id: '1502:kit:elation',
              label: 'Elation from SPD, team Elation from own Elation',
              source: 'Ascension 2 Passive, Skill',
              kind: 'aura',
              weight: 99,
              rows: 1,
            },
            function (_x, _d, _w, a) {
              const spd = a[index].getSpd()

              if (spd >= 120) {
                a[index][Stats.ELATION].push({
                  name: `Ascension 2 Passive`,
                  source: 'Self',
                  value: 0.3 + _.min([spd - 120, 200]) * 0.01,
                  base: _.floor(_.min([spd - 120, 200]), 1).toLocaleString(),
                  multiplier: 0.01,
                  flat: `30%`,
                })
              }

              _.forEach(a, (item, i) => {
                if (form.yao_skill) {
                  const elation = a[index].getValue(Stats.ELATION)

                  const buff = {
                    name: `Skill`,
                    source: i === index ? 'Self' : 'Yao Guang',
                    value: elation * percent(talents.skill),
                    base: toPercentage(elation),
                    multiplier: percent(talents.skill),
                  }
                  item.X_ELATION.push(buff)
                  item.SUMMON_STATS?.X_ELATION.push(buff)
                }
              })
              deferRows(() => {
                _.forEach(a, (item) => {
                  if (form.banger) {
                    _.forEach(
                      [
                        item.BASIC_SCALING,
                        item.SKILL_SCALING,
                        item.ULT_SCALING,
                        item.TALENT_SCALING,
                        item.MEMO_SKILL_SCALING,
                        item.MEMO_TALENT_SCALING,
                      ],
                      (s, ix) => {
                        const add = hit(
                          TalentType.NONE,
                          'Great Boon DMG',
                          [{ scaling: percent(talents.talent), multiplier: Stats.ELATION }],
                          0,
                          {
                            multiplier: nihilux ? ((nihilux?.cons ?? -1) >= 2 ? 1.4 : 1.2) : 1,
                            element: item.ELEMENT,
                            property: TalentProperty.ELATION,
                            sum: true,
                            elation: a[index].getTotalElation(),
                            punchline: form.banger,
                          },
                        )
                        if (
                          _.some(s, (item) =>
                            _.includes(
                              [TalentProperty.NORMAL, TalentProperty.FUA, TalentProperty.ELATION],
                              item.property,
                            ),
                          )
                        ) {
                          // it triggers once more when the attack spends a Skill Point: a Skill does unless its kit says otherwise
                          const spends = _.find(s, (row) => row.spendsSp !== undefined)?.spendsSp ?? ix === 1
                          s.push(
                            spends
                              ? { ...add, name: add.name + ' (×2)', value: [{ ...add.value[0], hits: 2 }] }
                              : add,
                          )
                        }
                        if (_.some(s, (item) => item.property === TalentProperty.SERVANT)) {
                          s.push({
                            ...add,
                            name: add.name + ` (${item.SUMMON_STATS?.NAME})`,
                            // the memosprite is the attacker here, so the hit takes its stats
                            type: item.SUMMON_STATS ? TalentType.SERVANT : add.type,
                          })
                        }
                      },
                    )
                  }
                })
              })

              return a
            },
          ),
        )
      },
    }
  },
)
