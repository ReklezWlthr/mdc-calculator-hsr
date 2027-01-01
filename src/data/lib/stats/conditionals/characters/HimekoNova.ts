import { Element, Stats, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { himekoNovaText } from './text/HimekoNova'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1510',
  'Himeko • Nova',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  himekoNovaText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'nova_skill',
        text: `Navigator's Semaphore`,
        short: "Navigator's Semaphore",
        sub: 'DMG+',
        ...talents.skill,
        show: true,
        default: true,
        duration: 3,
        expireTurnStart: true,
      },
      {
        type: 'element',
        id: 'companion_protocol',
        text: `Companion Protocol`,
        short: talents.summon_skill.title,
        sub: 'Self DMG+ or Team CDMG+',
        ...talents.summon_skill,
        show: true,
        default: 'verdict',
        options: [
          { name: 'None', value: 'none' },
          { name: 'Verdict', value: 'verdict' },
          { name: 'Decimation', value: 'decimation' },
        ],
      },
      {
        type: 'toggle',
        id: 'nova_assist',
        text: `E4 Assist Skill RES PEN`,
        short: talents.c4.title,
        sub: 'E4: RES PEN+',
        ...talents.c4,
        show: c >= 4,
        default: true,
      },
      {
        type: 'toggle',
        id: 'nova_e6',
        text: `E6 Extra AoE Hit`,
        short: talents.c6.title,
        sub: 'E6: extra AoE hit',
        ...talents.c6,
        show: c >= 6,
        default: true,
      },
    ],
    teammate: ['nova_skill', 'companion_protocol', 'nova_assist'],
    hits: (form) => ({
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      ASSIST_SCALING: [
        hit(
          TalentType.SKILL,
          'Himeko - Total Single Target DMG',
          [
            { scaling: percent(talents.summon_skill, 3), multiplier: Stats.ATK },
            { scaling: percent(talents.summon_skill, 4), hits: c >= 1 ? 5 : 4, multiplier: Stats.ATK },
          ],
          30,
          { sum: true, assist: true },
        ),
        hit(TalentType.SKILL, 'Himeko - AoE', percent(talents.summon_skill, 3), 10, { assist: true }),
        hit(TalentType.SKILL, 'Himeko - DMG per Bounce', percent(talents.summon_skill, 4), 5, { assist: true }),
        hit(
          TalentType.SKILL,
          'Ally - Total Single Target DMG',
          [
            { scaling: percent(talents.summon_skill, 1), multiplier: Stats.ATK },
            { scaling: percent(talents.summon_skill, 2), hits: 3, multiplier: Stats.ATK },
          ],
          25,
          { assist: true },
        ),
        hit(TalentType.SKILL, 'Ally - AoE', percent(talents.summon_skill, 1), 10, { assist: true }),
        hit(TalentType.SKILL, 'Ally - DMG per Bounce', percent(talents.summon_skill, 2), 5, { assist: true }),
      ],
      ULT_SCALING: [
        hit(
          TalentType.ULT,
          `Max Main DMG (6 Beams + 3 Pulses + ${c >= 6 ? 18 : 9} Enhanced Bounces + 3 Final Hits)`,
          [
            // Beam
            { scaling: percent(talents.ult, 1), hits: 6, multiplier: Stats.ATK },
            // Orbital AoE
            { scaling: percent(talents.ult, 2), hits: 3, multiplier: Stats.ATK },
            // Orbital Bounce
            {
              // Ascension 6 gives the 3 Source Energy its own bonus asks for, as the Ultimate is used
              scaling: percent(talents.ult, 3) + (a.a6 ? 0.3 : 0),
              hits: c >= 6 ? 18 : 9,
              multiplier: Stats.ATK,
            },
            // Final Hit
            { scaling: percent(talents.ult), hits: 3, multiplier: Stats.ATK },
          ],
          48,
          { sum: true },
        ),
        hit(
          TalentType.ULT,
          'Max Other DMG (6 Beams + 3 Pulses)',
          [
            // Beam
            { scaling: percent(talents.ult, 1), hits: 6, multiplier: Stats.ATK },
            // Orbital AoE
            { scaling: percent(talents.ult, 2), hits: 3, multiplier: Stats.ATK },
          ],
          18,
        ),
        hit(TalentType.ULT, 'Hyperluminal Particle Beam', percent(talents.ult, 1), 2, {
          hitSplit: [0.25, 0.25, 0.25, 0.25],
        }),
        hit(TalentType.ULT, 'Orbital Annihilation Pulse', percent(talents.ult, 2), 2),
        hit(TalentType.ULT, 'Final Hit (Each)', percent(talents.ult), 4),
        hit(TalentType.ULT, 'Source Energy Bounce', percent(talents.ult, 3), 2),
        ...(a.a6 ? [hit(TalentType.ULT, 'A6 Enhanced Source Energy Bounce', percent(talents.ult, 3) + 0.3, 2)] : []),
        ...(form.nova_e6
          ? [
              hit(TalentType.ULT, 'Max E6 Source Energy AoE', [{ scaling: 1.6, hits: 3, multiplier: Stats.ATK }], 0, {
                sum: true,
              }),
              hit(TalentType.ULT, 'E6 Source Energy AoE', 1.6, 0, { sum: true }),
            ]
          : []),
      ],
    }),
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: `Navigator's Semaphore`,
        value: percent(talents.skill),
        when: (f) => f.nova_skill,
        to: 'team',
      },
      {
        stat: Stats.ALL_DMG,
        name: `Companion Protocol: Verdict`,
        value: percent(talents.summon_skill),
        when: (f) => f.companion_protocol === 'verdict',
      },
      {
        stat: StatsObjectKeys.ULT_DMG,
        name: `Companion Protocol: Verdict`,
        value: percent(talents.summon_skill),
        when: (f) => f.companion_protocol === 'verdict',
      },
      {
        stat: Stats.CRIT_DMG,
        name: `Companion Protocol: Decimation`,
        value: percent(talents.summon_skill),
        when: (f) => f.companion_protocol === 'decimation',
        to: 'team',
      },
      {
        stat: StatsObjectKeys.SKILL_CD,
        name: `Companion Protocol: Decimation`,
        value: percent(talents.summon_skill),
        when: (f) => f.companion_protocol === 'decimation',
        to: 'team',
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
        name: 'Talent',
        value: (f) => percent(talents.talent) + (c >= 4 && f.nova_assist ? 0.1 : 0),
        when: () => true,
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'Talent',
        value: percent(talents.talent, 1),
        when: () => true,
      },
      {
        stat: StatsObjectKeys.FIRE_RES_PEN,
        name: 'Eidolon 6',
        value: 0.2,
        when: () => c >= 6,
      },
      {
        stat: StatsObjectKeys.ASSIST_DMG,
        name: 'Eidolon 6',
        value: 0.75,
        when: () => c >= 6,
      },
      {
        stat: StatsObjectKeys.ULT_MULT,
        original: true,
        name: 'Eidolon 2',
        value: 0.3,
        when: () => c >= 2,
      },
      {
        stat: StatsObjectKeys.ASSIST_MULT,
        original: true,
        name: 'Eidolon 2',
        value: 0.3,
        when: () => c >= 2,
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
        name: 'Talent',
        value: percent(talents.talent),
        when: (f) => f.nova_assist && c >= 4,
        to: 'others',
      },
    ],
  }),
)
