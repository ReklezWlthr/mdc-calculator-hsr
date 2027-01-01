import _ from 'lodash'
import { StatsObject } from '../../baseConstant'
import { Element, Stats, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { effect } from '@src/domain/stats'
import { toPercentage } from '@src/core/utils/data_format'
import { defineKit, FINAL_WEIGHT, hitsFor, percent } from '../kit'
import { sparkleText } from './text/Sparkle'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1306',
  'Sparkle',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  sparkleText,
  ({ c, a, talents, team, index }) => {
    const multiplier = percent(talents.skill) + (c >= 6 ? 0.3 : 0)
    return {
      content: [
        {
          type: 'toggle',
          id: 'sparkle_skill',
          text: `Dreamdiver CRIT DMG`,
          short: talents.skill.title,
          sub: a.a6 ? 'CDMG+, RES PEN+' : 'CDMG+',
          ...talents.skill,
          show: true,
          default: false,
          duration: a.a4 ? 2 : 1,
        },
        {
          type: 'number',
          id: 'red_herring',
          reapplies: true,
          debuff: true,
          text: `Figment Stacks`,
          short: 'Figment',
          sub: c >= 2 ? 'Stacks: Vul+, E2: DEF PEN+' : 'Stacks: Vulnerability+',
          ...talents.talent,
          show: true,
          default: 3,
          min: 0,
          max: 3,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'cipher',
          text: `Cipher Effect`,
          short: 'Cipher',
          sub: c >= 1 ? 'Figment+, E1: ATK+' : 'Figment+',
          ...talents.ult,
          show: true,
          default: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'sparkle_c1',
          text: `E1 SPD Bonus`,
          short: talents.c1.title,
          sub: 'E1: SPD+',
          ...talents.c1,
          show: c >= 1,
          default: true,
          duration: 2,
        },
      ],
      teammate: ['red_herring', 'cipher'],
      ally: ['sparkle_skill'],
      hits: {
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { energy: a.a2 ? 30 : 20, sum: true }),
        ],
      },
      buffs: [
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Talent`,
          value: (f) => f.red_herring * (percent(talents.talent) + (f.cipher ? percent(talents.ult) : 0)),
          when: (f) => f.red_herring,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: `Eidolon 2`,
          value: (f) => 0.1 * f.red_herring,
          when: (f) => f.red_herring && c >= 2,
          to: 'team',
        },
        {
          stat: Stats.P_ATK,
          name: `Eidolon 1`,
          value: 0.4,
          when: (f) => f.cipher && c >= 1,
          to: 'team',
        },
        {
          stat: Stats.P_SPD,
          name: `Eidolon 1`,
          value: 0.15,
          when: (f) => f.sparkle_c1,
        },
        {
          stat: Stats.P_ATK,
          name: `Ascension 6 Passive`,
          value: 0.45,
          when: () => a.a6,
          to: 'team',
        },
        { add: StatsObjectKeys.MAX_SP, amount: c >= 4 ? 3 : 2, when: () => true, to: 'team' },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Ascension 6 Passive`,
          value: 0.1,
          when: (f) => f.sparkle_skill && (c < 6 || !f.cipher) && a.a6,
          at: 'post',
        },
      ],
      shared: (base, form, aForm) => {
        if (aForm.sparkle_skill && (c < 6 || !form.cipher) && !base.SUMMON_ID) {
          base.CALLBACK.push((x, d, w, all) => {
            if (a.a6) {
              base.ALL_TYPE_RES_PEN.push({
                name: `Ascension 6 Passive`,
                source: 'Sparkle',
                value: 0.1,
              })
            }
            return x
          })
        }
      },
      post: (base, form, _2, team, allForm, globalCallback) => {
        // the A6 RES PEN that comes with the Skill spreads the same way
        if (
          c >= 6 &&
          form.cipher &&
          a.a6 &&
          _.some(allForm, (item) => item.sparkle_skill || item.memo?.sparkle_skill)
        ) {
          const resPen = { name: `Ascension 6 Passive`, source: 'Sparkle', value: 0.1 }
          for (const y of team) {
            y.ALL_TYPE_RES_PEN.push(resPen)
          }
        }
        // Skill CRIT DMG comes after every other bonus, so it counts all of Sparkle's own
        globalCallback.push(
          effect(
            {
              id: '1306:kit:skill',
              reads: ['cipher'],
              label: 'Ally CRIT DMG from own CRIT DMG',
              source: 'Skill',
              kind: 'snapshot',
              weight: FINAL_WEIGHT,
            },
            (_x, _d, _w, all) => {
              const flat = percent(talents.skill, 1)
              const critDmg = all[index].getValue(Stats.CRIT_DMG)
              // the percent part is same-type and stays apart; the flat part is an ordinary CRIT DMG buff
              const give = (unit: StatsObject, source: string) => {
                unit.X_CRIT_DMG.push({
                  name: `Skill`,
                  source,
                  value: multiplier * critDmg,
                  multiplier,
                  base: toPercentage(critDmg),
                })
                unit[Stats.CRIT_DMG].push({ name: `Skill`, source, value: flat })
              }
              // E6 with Cipher gives it to the whole team, memosprites included, once anyone has the Skill
              const teamWide = c >= 6 && form.cipher
              _.forEach(all, (unit, i) => {
                if (teamWide) {
                  if (_.some(allForm, (item) => item.sparkle_skill || item.memo?.sparkle_skill)) {
                    give(unit, 'Sparkle')
                    if (unit.SUMMON_STATS) give(unit.SUMMON_STATS as StatsObject, 'Sparkle')
                  }
                  return
                }
                if (i === index) {
                  if (form.sparkle_skill) give(unit, 'Self')
                  return
                }
                if (allForm[i]?.sparkle_skill) give(unit, 'Sparkle')
                if (allForm[i]?.memo?.sparkle_skill && unit.SUMMON_STATS)
                  give(unit.SUMMON_STATS as StatsObject, 'Sparkle')
              })
              return all
            },
          ),
        )
      },
    }
  },
)
