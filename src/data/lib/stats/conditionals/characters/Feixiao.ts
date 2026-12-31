import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { feixiaoText } from './text/Feixiao'

const hit = hitsFor(Element.WIND)

export default defineKit(
  '1220',
  'Feixiao',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  feixiaoText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'feixiao_talent',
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
        id: 'feixiao_a6',
        text: `A6 ATK Bonus`,
        short: talents.a6.title,
        sub: 'ATK+',
        ...talents.a6,
        show: a.a6,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'feixiao_c4',
        text: `E4 SPD Bonus`,
        short: talents.c4.title,
        sub: 'E4: SPD+',
        ...talents.c4,
        show: c >= 4,
        default: true,
        duration: 2,
      },
    ],
    hits: (_f, { broken }) => {
      const hitScaling = (buff: boolean) => percent(talents.ult, 2) + (buff ? percent(talents.ult, 3) : 0)
      return {
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.2, 0.2, 0.6] }),
        ],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, {
            sum: true,
            hitSplit: [0.34, 0.33, 0.33],
          }),
        ],
        TALENT_SCALING: [
          hit(
            c >= 6 ? TalentType.ULT : TalentType.TALENT,
            'Single Target',
            percent(talents.talent) + (c >= 6 ? 1.4 : 0),
            c >= 4 ? 10 : 5,
            { property: TalentProperty.FUA, sum: true },
          ),
        ],
        TECHNIQUE_SCALING: [
          hit(TalentType.TECH, 'Min AoE', 2, 0, { overrideCr: 1, sum: true, eachWave: true }),
          hit(TalentType.TECH, 'Max AoE', 10, 0, { overrideCr: 1, eachWave: true }),
        ],
        ULT_SCALING: [
          hit(
            TalentType.ULT,
            'Max Single Target DMG',
            c >= 1
              ? [
                  ..._.map(Array(6), (_v, i) => ({
                    scaling: hitScaling(true) * (1 + i / 10),
                    multiplier: Stats.ATK,
                  })),
                  { scaling: percent(talents.ult, 1) * 1.5, multiplier: Stats.ATK },
                ]
              : [{ scaling: percent(talents.ult), multiplier: Stats.ATK }],
            30,
            { property: a.a4 ? TalentProperty.FUA : TalentProperty.NORMAL, sum: true },
          ),
          hit(TalentType.ULT, 'Boltsunder Blitz DMG', hitScaling(broken), 5, {
            property: a.a4 ? TalentProperty.FUA : TalentProperty.NORMAL,
            hitSplit: [0.1, 0.9],
          }),
          hit(TalentType.ULT, 'Waraxe Skyward DMG', hitScaling(!broken), 5, {
            property: a.a4 ? TalentProperty.FUA : TalentProperty.NORMAL,
            hitSplit: [0.1, 0.9],
          }),
          hit(TalentType.ULT, 'Final Hit DMG', percent(talents.ult, 1), 0, {
            property: a.a4 ? TalentProperty.FUA : TalentProperty.NORMAL,
            ofOriginal: c >= 1 ? 1.5 : 1,
          }),
        ],
      }
    },
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: 'Talent',
        value: percent(talents.talent, 1),
        when: (f) => f.feixiao_talent,
      },
      {
        stat: StatsObjectKeys.FUA_CD,
        name: 'Ascension 4 Passive',
        value: 0.36,
        when: () => a.a4,
      },
      {
        stat: Stats.P_ATK,
        name: 'Ascension 6 Passive',
        value: 0.48,
        when: (f) => f.feixiao_a6,
      },
      {
        stat: Stats.P_SPD,
        name: 'Eidolon 4',
        value: 0.08,
        when: (f) => f.feixiao_c4,
      },
      {
        stat: StatsObjectKeys.ULT_RES_PEN,
        name: 'Eidolon 6',
        value: 0.2,
        when: () => c >= 6,
      },
    ],
  }),
)
