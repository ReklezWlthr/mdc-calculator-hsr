import _ from 'lodash'
import { Element, Stats, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { saberText } from './text/Saber'

const hit = hitsFor(Element.WIND)

export default defineKit(
  '1014',
  'Saber',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  saberText,
  ({ c, a, talents, team }) => {
    const gilgamesh = _.find(team, (x) => x?.cId === '1509')
    const gilTalentLevel = gilgamesh ? gilgamesh.talents.talent + (gilgamesh.cons >= 5 ? 2 : 0) : 1
    return {
      content: [
        {
          type: 'toggle',
          id: 'saber_eba',
          text: `Enhanced Basic Attack`,
          short: 'Release, the Golden Scepter',
          sub: 'Enhanced Basic ATK',
          ...talents.ult,
          show: true,
          default: true,
          sync: true,
        },
        {
          type: 'number',
          id: 'core_resonance',
          unique: true,
          text: `Core Resonance`,
          short: 'Core Resonance',
          sub: 'Stacks: Skill multiplier+',
          ...talents.skill,
          show: true,
          default: 2,
          min: 0,
        },
        {
          type: 'toggle',
          id: 'saber_talent',
          text: `Talent DMG Bonus`,
          short: talents.talent.title,
          sub: 'DMG+',
          ...talents.talent,
          show: true,
          default: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'saber_tech',
          text: `Technique ATK Bonus`,
          short: talents.technique.title,
          sub: 'ATK+',
          ...talents.technique,
          show: true,
          default: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'saber_a6',
          text: `A6 CRIT DMG Bonus`,
          short: 'CRIT DMG Boost',
          sub: 'CDMG+',
          ...talents.a6,
          show: a.a6,
          default: true,
          duration: 2,
        },
        {
          type: 'number',
          id: 'saber_a6_2',
          text: `A6 CRIT DMG Stacks`,
          short: talents.a6.title,
          sub: 'Stacks: CDMG+',
          ...talents.a6,
          show: a.a6,
          default: 2,
          min: 0,
          max: 8,
        },
        {
          type: 'number',
          id: 'saber_c2',
          text: `E2 DEF Ignore`,
          short: talents.c2.title,
          sub: 'E2, Stacks: DEF PEN+',
          ...talents.c2,
          show: c >= 2,
          default: 2,
          min: 0,
          max: 15,
        },
        {
          type: 'number',
          id: 'saber_c4',
          text: `E4 Wind RES PEN`,
          short: talents.c4.title,
          sub: 'E4, Stacks: Wind RES PEN+',
          ...talents.c4,
          show: c >= 4,
          default: 0,
          min: 0,
          max: 3,
        },
        {
          type: 'toggle',
          id: 'gil_saber_buff',
          text: `Gilgamesh's Ult Multiplier Buff`,
          short: `"I Grant You Permission To Strike"`,
          sub: 'Next Ult DMG+',
          content: `Saber regenerates a fixed <span class="text-desc">120</span> Energy, and the next time she uses Ultimate, the DMG dealt becomes {{0}}% of the original DMG.`,
          title: `"I Grant You Permission To Strike"`,
          show: !!gilgamesh,
          default: true,
          trace: 'Joint Interaction',
          value: [{ base: 120, growth: 8, style: 'curved' }],
          level: gilTalentLevel,
        },
      ],
      hits: (form) => ({
        SKILL_SCALING: [
          hit(
            TalentType.SKILL,
            'Main Target',
            percent(talents.skill) + (percent(talents.skill, 2) + (c >= 2 ? 0.07 : 0)) * (form.core_resonance || 0),
            20,
            { sum: true, hitSplit: [0.1, 0.1, 0.1, 0.7] },
          ),
          hit(
            TalentType.SKILL,
            'Adjacent',
            percent(talents.skill, 1) + (percent(talents.skill, 2) + (c >= 2 ? 0.07 : 0)) * (form.core_resonance || 0),
            20,
          ),
        ],
        ULT_SCALING: [
          hit(
            TalentType.ULT,
            'Total Single Target DMG',
            [
              { scaling: percent(talents.ult), multiplier: Stats.ATK },
              { scaling: percent(talents.ult, 1), hits: 10, multiplier: Stats.ATK },
            ],
            60,
            { sum: true },
          ),
          hit(TalentType.ULT, 'AoE', percent(talents.ult), 40),
          hit(TalentType.ULT, 'DMG Per Bounce', percent(talents.ult, 1), 2),
        ],
        BASIC_SCALING: form.saber_eba
          ? [
              hit(TalentType.BA, 'AoE', percent(talents.normal_alt), 20, { sum: true, hitSplit: [0.5, 0.5] }),
              hit(
                TalentType.BA,
                '2-Target DMG',
                [
                  { scaling: percent(talents.normal_alt), multiplier: Stats.ATK },
                  { scaling: percent(talents.normal_alt), multiplier: Stats.ATK },
                ],
                20,
                { hitSplit: [0.25, 0.25, 0.5] },
              ),
              hit(
                TalentType.BA,
                '1-Target DMG',
                [
                  { scaling: percent(talents.normal_alt), multiplier: Stats.ATK },
                  { scaling: percent(talents.normal_alt, 1), multiplier: Stats.ATK },
                ],
                20,
                { hitSplit: [0.75 / 3.7, 0.75 / 3.7, 1.1 / 1.85] },
              ),
            ]
          : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      }),
      buffs: [
        {
          stat: Stats.ALL_DMG,
          name: `Talent`,
          value: percent(talents.talent),
          when: (f) => f.saber_talent,
        },
        {
          stat: Stats.P_ATK,
          name: `Technique`,
          value: 0.35,
          when: (f) => f.saber_tech,
        },
        {
          stat: Stats.CRIT_RATE,
          name: `Ascension 2 Passive`,
          value: 0.2,
          when: () => a.a2,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Ascension 6 Passive`,
          value: 0.5,
          when: (f) => f.saber_a6,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Ascension 6 Passive`,
          value: (f) => 0.04 * f.saber_a6_2,
          when: (f) => f.saber_a6_2,
        },
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: `Eidolon 2`,
          value: (f) => 0.01 * f.saber_c2,
          when: (f) => f.saber_c2,
        },
        {
          stat: StatsObjectKeys.ULT_DMG,
          name: `Eidolon 1`,
          value: 0.6,
          when: () => c >= 1,
        },
        {
          stat: StatsObjectKeys.WIND_RES_PEN,
          name: `Eidolon 4`,
          value: (f) => 0.08 + (f.saber_c4 || 0) * 0.04,
          when: () => c >= 4,
        },
        {
          stat: StatsObjectKeys.ULT_RES_PEN,
          name: `Eidolon 6`,
          value: 0.2,
          when: () => c >= 6,
        },
        { flag: StatsObjectKeys.BA_ALT, when: (f) => f.saber_eba },
      ],
    }
  },
)
