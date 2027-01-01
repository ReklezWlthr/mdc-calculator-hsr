import { effect, deferRows } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent, heal } from '../kit'
import { fireflyBText } from './text/Firefly_B'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1310',
  'Firefly',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  fireflyBText,
  ({ c, a, level, talents, team, index }) => {
    const { skill } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'complete_combustion',
          unique: true,
          text: `Complete Combustion`,
          short: 'Complete Combustion',
          sub: 'Enhanced attacks, SPD+',
          ...talents.ult,
          show: true,
          default: true,
          sync: true,
        },
        {
          type: 'toggle',
          id: 'ff_implant',
          reapplies: true,
          text: `Fire Weakness Implant`,
          short: talents.skill_alt.title,
          sub: 'Fire Weakness+',
          ...talents.skill_alt,
          show: true,
          default: true,
          debuff: true,
          duration: 2,
        },
        {
          type: 'number',
          id: 'ff_talent',
          text: `Current HP (%)`,
          short: talents.talent.title,
          sub: 'Current HP%: DMG Reduction+',
          ...talents.talent,
          show: true,
          default: 100,
          min: 20,
          max: 100,
          unique: true,
        },
      ],
      teammate: ['ff_implant'],
      hits: (form) => ({
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Single Target', calcScaling(1, 0.1, skill, 'curved'), 20, {
            sum: true,
            hitSplit: [0.4, 0.6],
          }),
        ],
        TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 2, 20, { sum: true, eachWave: true })],
        BASIC_SCALING: form.complete_combustion
          ? [
              hit(TalentType.BA, 'Single Target', percent(talents.normal_alt), 15, {
                sum: true,
                hitSplit: [0.15, 0.15, 0.15, 0.15, 0.4],
              }),
              heal('Healing', [{ scaling: 0.2, multiplier: Stats.HP }]),
            ]
          : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      }),
      buffs: [
        {
          stat: StatsObjectKeys.DMG_REDUCTION,
          name: 'Talent',
          value: (f) => (f.complete_combustion ? 1 : 1 - (f.ff_talent - 20) / 80) * percent(talents.talent),
          when: () => true,
        },
        { flag: StatsObjectKeys.COUNTDOWN, set: 70, when: () => true },
        { flag: StatsObjectKeys.EXTRA_C_TURN, set: 1, when: () => true },
        { implant: Element.FIRE, when: (f, _x, { weakness }) => f.ff_implant && !_.includes(weakness, Element.FIRE) },
      ],
      self: (base, form, { weakness }) => {
        if (form.complete_combustion) {
          base.BA_ALT = true
          base.SKILL_ALT = true
          base[Stats.SPD].push({
            name: 'Ultimate',
            source: 'Self',
            value: flat(talents.ult),
          })
          base.BREAK_EFF.push({
            name: 'Ultimate',
            source: 'Self',
            value: 0.5,
          })
          base.BREAK_VUL.push({
            name: 'Ultimate',
            source: 'Self',
            value: percent(talents.ult, 1),
          })
          base[Stats.E_RES].push({
            name: 'Talent',
            source: 'Self',
            value: percent(talents.talent, 1),
          })
          if (a.a2) {
            base.WEAKNESS_BYPASS.push(0.55)
          }
          if (c >= 1)
            base.SKILL_DEF_PEN.push({
              name: 'Eidolon 1',
              source: 'Self',
              value: 0.15,
            })
          if (c >= 4)
            base[Stats.E_RES].push({
              name: 'Eidolon 4',
              source: 'Self',
              value: 0.5,
            })
          if (c >= 6) {
            base.FIRE_RES_PEN.push({
              name: 'Eidolon 6',
              source: 'Self',
              value: 0.2,
            })
            base.BREAK_EFF.push({
              name: 'Eidolon 6',
              source: 'Self',
              value: 0.5,
            })
          }
        }
      },
      post: (base, form, _2, team) => {
        _.last(team).CALLBACK.push(
          effect(
            {
              id: '1310:kit:combustion',
              label: 'Break Effect from ATK',
              source: 'Ascension 6 Passive',
              kind: 'threshold',
              cross: true,
              weight: 999,
              rows: 98,
            },
            function (b, d, w, all) {
              const x = all[index]
              if (a.a6) {
                const base = _.max([0, x.getAtk() - 1800]) / 10
                const multiplier = 0.008
                x[Stats.BE].push({
                  name: 'Ascension 6 Passive',
                  source: 'Self',
                  value: base * multiplier,
                  base: `(${_.floor(base * 10).toLocaleString()} ÷ 10)`,
                  multiplier,
                })
              }
              deferRows(() => {
                const superBreak = x.getValue(Stats.BE) >= 3.6 ? 0.5 : x.getValue(Stats.BE) >= 2 ? 0.35 : 0
                if (superBreak && form.complete_combustion) {
                  base.SUPER_BREAK = true
                  base.SUPER_BREAK_MULT.push({
                    name: 'Ascension 4 Passive',
                    source: 'Self',
                    value: superBreak,
                  })
                }
                if (form.complete_combustion)
                  x.SKILL_SCALING = [
                    hit(
                      TalentType.SKILL,
                      'Main Target',
                      calcScaling(1, 0.1, skill, 'curved') + _.min([x.getValue(Stats.BE), 3.6]) * 0.2,
                      30,
                      { sum: true, hitSplit: [0.15, 0.15, 0.15, 0.15, 0.4], spendsSp: c < 1 },
                    ),
                    hit(
                      TalentType.SKILL,
                      'Adjacent',
                      percent(talents.skill_alt, 1) + _.min([x.getValue(Stats.BE), 3.6]) * 0.1,
                      15,
                      { hitSplit: [0.15, 0.15, 0.15, 0.15, 0.4] },
                    ),
                    heal('Healing', [{ scaling: 0.25, multiplier: Stats.HP }]),
                  ]
              })

              return b
            },
          ),
        )
      },
    }
  },
)
