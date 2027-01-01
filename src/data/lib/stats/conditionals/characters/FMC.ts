import _ from 'lodash'
import { StatsObject } from '../../baseConstant'
import { Element, Stats, TalentProperty, TalentType, GlobalModifiers } from '@src/domain/constant'
import { teamOptionGenerator } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent, hitsFor } from '../kit'
import { fmcText } from './text/FMC'

const hit = hitsFor(Element.WIND)

export default defineKit(
  '8011',
  'Trailblazer',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
    finality: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  fmcText,
  ({ c, a, level, talents, team, index }) => {
    // Break mode needs the picked Harbinger to be a Break character. Update this when more appear.
    const finalityMode = (form: Record<string, any>, globalMod?: GlobalModifiers) => {
      if (!globalMod?.finality) return null
      const pick = +form.doomsday_harbinger - 1
      return pick !== index && team[pick]?.cId === '1601' ? 'break' : 'time'
    }

    const { ult } = level

    return {
      content: [
        {
          type: 'element',
          id: 'doomsday_harbinger',
          text: `Doomsday Harbinger`,
          short: 'Doomsday Harbinger',
          sub: 'Ally: CR+, Finality buff',
          ...talents.skill,
          show: true,
          default: '1',
          options: teamOptionGenerator(team),
        },
        {
          type: 'toggle',
          id: 'fmc_ult',
          text: `E1 C-Time Vulnerability`,
          short: 'Contra-Time Vulnerability',
          sub: 'E1: Contra-Time Vul+',
          ...talents.c1,
          show: c >= 1,
          default: true,
          debuff: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'fmc_c4',
          text: `E4 C-Time Boost`,
          short: 'Contra-Time DMG Boost',
          sub: 'E4: Contra-Time DMG+',
          ...talents.c4,
          show: c >= 4,
          default: true,
          duration: 3,
        },
      ],
      teammate: ['doomsday_harbinger', 'fmc_ult'],
      hits: (form, { globalMod }) => {
        const finality_mode = finalityMode(form, globalMod)
        const basicRows =
          finality_mode === 'break'
            ? [
                hit(TalentType.BA, 'Single Target', [], 10, {
                  multiplier: percent(talents.normal, 1),
                  property: TalentProperty.BREAK,
                  sum: true,
                  contra: true,
                }),
              ]
            : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, contra: true })]
        const ultRows =
          finality_mode === 'break'
            ? [
                hit(TalentType.ULT, 'Single Target', [], 20, {
                  multiplier: calcScaling(1.2, 0.08, ult, 'curved'),
                  property: TalentProperty.BREAK,
                  sum: true,
                  contra: true,
                }),
              ]
            : [
                hit(TalentType.ULT, 'Single Target', calcScaling(1.2, 0.08, ult, 'curved'), 20, {
                  sum: true,
                  contra: true,
                }),
              ]
        const talentRows =
          finality_mode === 'break'
            ? [
                hit(TalentType.TALENT, 'AoE', [], 20, {
                  multiplier: percent(talents.talent),
                  property: TalentProperty.BREAK,
                  sum: true,
                  contra: true,
                  breakEffect: a.a2 ? 1 : 0,
                }),
                hit(TalentType.TALENT, 'Extra Weakness DMG', [], 5, {
                  multiplier: percent(talents.talent, 2),
                  property: TalentProperty.BREAK,
                  sum: true,
                  contra: true,
                  breakEffect: a.a2 ? 1 : 0,
                }),
              ]
            : [
                hit(TalentType.TALENT, 'AoE', percent(talents.talent, 1), 20, { sum: true, contra: true }),
                hit(TalentType.TALENT, 'Extra Weakness DMG', percent(talents.talent, 2), 5, {
                  sum: true,
                  contra: true,
                }),
              ]
        return { BASIC_SCALING: basicRows, ULT_SCALING: ultRows, TALENT_SCALING: talentRows }
      },
      buffs: [
        {
          flag: StatsObjectKeys.CONTRA_MODE,
          set: (f, _x, { globalMod }) => finalityMode(f, globalMod),
          when: (_f, _x, { globalMod }) => globalMod.finality,
        },
        {
          flag: StatsObjectKeys.CONTRA_BREAK_OVERRIDE,
          when: (f, _x, { globalMod }) => finalityMode(f, globalMod) === 'break',
        },
        {
          flag: StatsObjectKeys.CONTRA_BREAK_STATE,
          when: (f, _x, { globalMod }) => finalityMode(f, globalMod) === 'break',
        },
        {
          flag: StatsObjectKeys.CONTRA_TIME_OVERRIDE,
          when: (f, _x, { globalMod }) => finalityMode(f, globalMod) === 'time',
        },
        {
          stat: StatsObjectKeys.TALENT_DMG,
          name: `Ascension 2 Passive`,
          value: 1,
          when: (f, _x, { globalMod }) => a.a2 && finalityMode(f, globalMod) === 'time',
        },
        {
          stat: Stats.CRIT_RATE,
          name: `Skill`,
          value: percent(talents.skill),
          when: (f, x) => !x.SUMMON_ID && +f.doomsday_harbinger - 1 >= 0,
          to: 'slot',
          slot: 'doomsday_harbinger',
        },
        {
          stat: Stats.BE,
          name: `Skill`,
          value: percent(talents.skill, 1),
          when: (f, x, { globalMod }) => !x.SUMMON_ID && finalityMode(f, globalMod) === 'break',
          to: 'slot',
          slot: 'doomsday_harbinger',
        },
        {
          stat: Stats.ALL_DMG,
          name: `Skill`,
          value: percent(talents.skill, 1),
          when: (f, x, { globalMod }) =>
            !x.SUMMON_ID && +f.doomsday_harbinger - 1 >= 0 && finalityMode(f, globalMod) !== 'break',
          to: 'slot',
          slot: 'doomsday_harbinger',
        },
        // the Trailblazer gets it whoever is picked, and so does the pick
        {
          stat: Stats.P_SPD,
          name: `Finality Skill`,
          value: 0.1,
          when: (f, _x, { globalMod }) =>
            globalMod.finality && globalMod.finality_leader === '8011' && +f.doomsday_harbinger - 1 >= 0,
        },
        {
          stat: Stats.P_SPD,
          name: `Finality Skill`,
          value: 0.1,
          when: (f, x, { globalMod }) =>
            !x.SUMMON_ID &&
            globalMod.finality &&
            globalMod.finality_leader === '8011' &&
            +f.doomsday_harbinger - 1 >= 0 &&
            x.ID !== '8011',
          to: 'slot',
          slot: 'doomsday_harbinger',
        },
        // weakness counts are read at post, after every slot has implanted its own
        {
          stat: StatsObjectKeys.TALENT_CD,
          name: `Eidolon 6`,
          value: 1,
          when: (_f, _x, { globalMod, weakness }) => globalMod.finality && c >= 6 && _.size(weakness) >= 3,
          at: 'post',
        },
        {
          stat: StatsObjectKeys.CONTRA_TIME_VUL,
          name: `Finality Skill`,
          value: (_f, _x, { weakness }) => {
            const count = _.size(weakness)
            if (count >= 7) return percent(talents.summon_skill, 2)
            if (count >= 5) return percent(talents.summon_skill, 1)
            return count >= 3 ? percent(talents.summon_skill) : 0
          },
          when: (_f, _x, { globalMod }) => globalMod.finality && globalMod.finality_leader === '8011',
          to: 'team',
          at: 'post',
        },
        {
          stat: StatsObjectKeys.BASE_CONTRA_TIME,
          name: 'Talent',
          value: 0.15,
          when: () => true,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.CONTRA_TIME_VUL,
          name: 'Eidolon 1',
          value: 0.1,
          when: (f) => f.fmc_ult,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.CONTRA_TIME_BOOST,
          name: 'Eidolon 4',
          value: 0.15,
          when: (f) => f.fmc_c4,
        },
        { flag: StatsObjectKeys.COUNTDOWN, set: 80, when: () => true },
        { debuff: DebuffTypes.OTHER, when: (_f, _x, { globalMod }) => globalMod.finality },
        {
          stat: Stats.CRIT_RATE,
          name: 'Eidolon 2',
          value: 0.2,
          when: (_f, _x, { globalMod }) => globalMod.finality && c >= 2,
        },
        {
          stat: Stats.CRIT_DMG,
          name: 'Eidolon 2',
          value: 0.5,
          when: (_f, _x, { globalMod }) => globalMod.finality && c >= 2,
        },
      ],
    }
  },
)
