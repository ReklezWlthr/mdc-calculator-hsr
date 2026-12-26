import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent, heal, hitsFor } from '../kit'
import { phainonText } from './text/Phainon'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1408',
  'Phainon',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  phainonText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'phainon_transform',
        text: `Transformation - Khaslana`,
        ...talents.ult,
        show: true,
        default: true,
        sync: true,
      },
      {
        type: 'number',
        id: 'soulrending_blaze',
        text: `Soulscorch`,
        ...talents.skill_alt,
        show: true,
        default: c >= 4 ? 5 : 1,
        min: 0,
      },
      {
        type: 'number',
        id: 'scourge',
        text: `Scourge`,
        ...talents.summon_skill,
        show: true,
        default: 4,
        min: 0,
        max: 4,
      },
      {
        type: 'toggle',
        id: 'phainon_talent',
        text: `Talent CRIT DMG Bonus`,
        ...talents.talent,
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'phainon_talent_spd',
        text: `Talent SPD Bonus`,
        ...talents.summon_talent,
        show: true,
        default: false,
        duration: 1,
      },
      {
        type: 'toggle',
        id: 'phainon_a4',
        text: `A4 DMG Bonus`,
        ...talents.a4,
        show: a.a4,
        default: true,
        duration: 4,
      },
      {
        type: 'number',
        id: 'phainon_a6',
        text: `A6 ATK Bonus`,
        ...talents.a6,
        show: a.a6,
        default: 1,
        min: 1,
        max: 2,
      },
      {
        type: 'toggle',
        id: 'phainon_e1',
        text: `E1 CRIT DMG`,
        ...talents.c1,
        show: c >= 1,
        default: true,
        duration: 3,
      },
      {
        type: 'number',
        id: 'phainon_e1_spd',
        text: `E1 SPD Ratio Bonus`,
        ...talents.c1,
        show: c >= 1,
        default: 0,
        min: 0,
        max: 12,
      },
    ],
    teammate: ['phainon_talent_spd'],
    hits: (form, { globalMod }) => ({
      MEMO_TALENT_SCALING: [
        heal('On-Attack Healing', [{ scaling: 0.2, multiplier: Stats.HP }]),
        heal('Revive Healing', [{ scaling: 0.25, multiplier: Stats.HP }]),
      ],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 2, 0, { sum: true })],
      BASIC_SCALING: form.phainon_transform
        ? [
            hit(TalentType.BA, 'Main Target', percent(talents.normal_alt), 30, { sum: true, hitSplit: [0.3, 0.7] }),
            hit(TalentType.BA, 'Adjacent', percent(talents.normal_alt, 1), 20, { hitSplit: [0.3, 0.7] }),
          ]
        : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      SKILL_SCALING: form.phainon_transform
        ? [
            hit(
              TalentType.SKILL,
              'Total Single Target DMG',
              [
                { scaling: percent(talents.skill_alt), multiplier: Stats.ATK },
                { scaling: percent(talents.skill_alt, 1), hits: 4, multiplier: Stats.ATK },
              ],
              45,
              { multiplier: 1 + (form.soulrending_blaze || 0) * 0.2, sum: true },
            ),
            hit(TalentType.SKILL, 'AoE', percent(talents.skill_alt), 5, {
              multiplier: 1 + (form.soulrending_blaze || 0) * 0.2,
            }),
            hit(TalentType.SKILL, 'DMG per Bounce', percent(talents.skill_alt, 1), 10, {
              multiplier: 1 + (form.soulrending_blaze || 0) * 0.2,
            }),
          ]
        : [
            hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, { sum: true }),
            hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10),
          ],
      MEMO_SKILL_SCALING:
        form.phainon_transform && form.scourge
          ? [
              hit(
                TalentType.SKILL,
                'Max Single Target DMG',
                [
                  {
                    scaling: percent(talents.summon_skill, 1),
                    hits: 4 * form.scourge,
                    multiplier: Stats.ATK,
                  },
                  ...(form.scourge >= 4
                    ? [
                        {
                          scaling: form.scourge >= 4 ? percent(talents.summon_skill, 2) : 0,
                          multiplier: Stats.ATK,
                        },
                      ]
                    : []),
                ],
                (10 / 3) * 4 * form.scourge + 20,
                { sum: true },
              ),
              hit(TalentType.SKILL, 'AoE (Distributed)', percent(talents.summon_skill, 2), 20, {
                multiplier: 1 / globalMod.enemy_count,
              }),
              hit(TalentType.SKILL, 'DMG per Bounce', percent(talents.summon_skill, 1), 10 / 3),
            ]
          : [],
      ULT_SCALING: [
        hit(TalentType.ULT, 'AoE (Distributed)', percent(talents.ult), 20, {
          multiplier: 1 / globalMod.enemy_count,
          sum: true,
        }),
      ],
    }),
    buffs: [
      {
        stat: Stats.P_ATK,
        name: `Talent`,
        value: percent(talents.summon_talent),
        when: (f) => f.phainon_transform,
      },
      {
        stat: Stats.P_HP,
        name: `Talent`,
        value: percent(talents.summon_talent, 1),
        when: (f) => f.phainon_transform,
      },
      {
        stat: StatsObjectKeys.PHYSICAL_RES_PEN,
        name: `Talent`,
        value: 0.2,
        when: (f) => f.phainon_transform && c >= 2,
      },
      {
        stat: Stats.CRIT_DMG,
        name: `Talent`,
        value: percent(talents.talent),
        when: (f) => f.phainon_talent,
      },
      {
        stat: Stats.P_SPD,
        name: `Talent`,
        value: 0.15,
        when: (f) => f.phainon_talent_spd,
        to: 'team',
      },
      {
        stat: Stats.ALL_DMG,
        name: `Ascension 4 Passive`,
        value: 0.45,
        when: (f) => f.phainon_a4,
      },
      {
        stat: Stats.P_ATK,
        name: `Ascension 6 Passive`,
        value: (f) => 0.5 * f.phainon_a6,
        when: (f) => f.phainon_a6,
      },
      {
        stat: Stats.CRIT_DMG,
        name: `Eidolon 1`,
        value: 0.5,
        when: (f) => f.phainon_e1,
      },
      { flag: StatsObjectKeys.BA_ALT, when: (f) => f.phainon_transform },
      { flag: StatsObjectKeys.SKILL_ALT, when: (f) => f.phainon_transform },
    ],
    post: (base, form) => {
      if (c >= 6) {
        _.forEach([base.MEMO_SKILL_SCALING], (s) => {
          _.forEach(s, (ss) => {
            if (!_.includes([TalentProperty.HEAL, TalentProperty.SHIELD, TalentProperty.TRUE], ss.property)) {
              s.push({
                ...ss,
                name: `${ss.name} - Phainon E6`,
                multiplier: (ss.multiplier || 1) * 0.36,
                property: TalentProperty.TRUE,
                break: ss.break,
                wasBreak: ss.property === TalentProperty.BREAK,
              })
            }
          })
        })
      }
      if (form.phainon_transform) {
        base.BASE_SPD = base.BASE_SPD * ((c >= 1 ? 0.66 : 0.6) + (form.phainon_e1_spd || 0) * 0.015)
        base[Stats.SPD] = []
        base[Stats.P_SPD] = []
        base.SPD_LOCKED = true
      }
    },
  }),
)
