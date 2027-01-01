import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { rappaText } from './text/Rappa'

const hit = hitsFor(Element.IMAGINARY)

export default defineKit(
  '1317',
  'Rappa',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  rappaText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'sealform',
        text: `Sealform`,
        short: 'Sealform',
        sub: 'Enhanced Basic ATK',
        ...talents.ult,
        show: true,
        default: true,
        sync: true,
      },
      {
        type: 'number',
        id: 'rappa_charge',
        text: `Charge`,
        short: 'Charge',
        sub: 'Stacks: Talent Break DMG+',
        ...talents.talent,
        show: true,
        default: 15,
        max: c >= 6 ? 25 : 20,
        min: 0,
      },
      {
        type: 'number',
        id: 'rappa_talent',
        text: `Talent Charge Gained`,
        short: talents.talent.title,
        sub: 'Charge gained: Break Effect+',
        ...talents.talent,
        show: true,
        default: 15,
        max: 15,
        min: 0,
      },
      {
        type: 'toggle',
        id: 'rappa_a6',
        text: `A6 Break Vulnerability`,
        short: talents.a6.title,
        sub: 'Break Vulnerability+',
        ...talents.a6,
        show: a.a6,
        default: true,
        debuff: true,
        duration: 2,
      },
    ],
    hits: (form, { globalMod }) => ({
      SKILL_SCALING: [hit(TalentType.SKILL, 'AoE', percent(talents.skill), 10, { hitSplit: [0.5, 0.5], sum: true })],
      TECHNIQUE_SCALING: [
        hit(TalentType.TECH, 'Max Single Target DMG', [], 0, {
          multiplier: 5.6,
          property: TalentProperty.BREAK,
          sum: true,
        }),
        hit(TalentType.TECH, 'Main Target', [], 0, { multiplier: 2, property: TalentProperty.BREAK }),
        hit(TalentType.TECH, 'Adjacent', [], 0, { multiplier: 1.8, property: TalentProperty.BREAK }),
      ],
      BASIC_SCALING: [
        ...(form.sealform
          ? globalMod.finality
            ? [
                hit(TalentType.BA, 'Max Single Target DMG', [], 25 + (c >= 2 ? 10 : 0), {
                  multiplier: percent(talents.normal_alt, 4) * 3,
                  contraToughness: (25 + (c >= 2 ? 10 : 0)) / 3,
                  property: TalentProperty.BREAK,
                  sum: true,
                  weaknessBypass: 0.5,
                  cd: 0.36,
                  contra: true,
                }),
                hit(TalentType.BA, 'Blast Main Target', [], 10 + (c >= 2 ? 5 : 0), {
                  multiplier: percent(talents.normal_alt, 4),
                  property: TalentProperty.BREAK,
                  weaknessBypass: 0.5,
                  cd: 0.36,
                  contra: true,
                }),
                hit(TalentType.BA, 'Blast Adjacent', [], 5, {
                  multiplier: percent(talents.normal_alt, 5),
                  property: TalentProperty.BREAK,
                  weaknessBypass: 0.5,
                  cd: 0.36,
                  contra: true,
                }),
                hit(TalentType.BA, 'Final AoE', [], 5, {
                  multiplier: percent(talents.normal_alt, 4),
                  property: TalentProperty.BREAK,
                  weaknessBypass: 0.5,
                  cd: 0.36,
                  contra: true,
                }),
              ]
            : [
                hit(
                  TalentType.BA,
                  'Max Single Target DMG',
                  [{ scaling: percent(talents.normal_alt), hits: 3, multiplier: Stats.ATK }],
                  25 + (c >= 2 ? 10 : 0),
                  { sum: true, weaknessBypass: 0.5 },
                ),
                hit(TalentType.BA, 'Blast Main Target', percent(talents.normal_alt), 10 + (c >= 2 ? 5 : 0), {
                  weaknessBypass: 0.5,
                }),
                hit(TalentType.BA, 'Blast Adjacent', percent(talents.normal_alt, 1), 5, { weaknessBypass: 0.5 }),
                hit(TalentType.BA, 'Final AoE', percent(talents.normal_alt), 5, { weaknessBypass: 0.5 }),
              ]
          : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { hitSplit: [0.5, 0.5], sum: true })]),
        ...(form.sealform
          ? [
              hit(TalentType.TALENT, 'Talent Break DMG', [], 2 + form.rappa_charge, {
                multiplier: percent(talents.talent) + form.rappa_charge * percent(talents.talent),
                property: TalentProperty.BREAK,
                sum: true,
                weaknessBypass: 1,
              }),
            ]
          : []),
      ],
    }),
    buffs: [
      {
        stat: Stats.BE,
        name: 'Talent',
        value: (f) => percent(talents.talent, 1) * f.rappa_talent,
        when: (f) => f.rappa_talent,
      },
      {
        stat: StatsObjectKeys.CONTRA_BREAK_BOOST,
        name: 'Talent',
        value: (f) => percent(talents.talent, 2) * f.rappa_talent,
        when: (f) => f.rappa_talent,
      },
      {
        stat: Stats.BE,
        name: 'Ultimate',
        value: percent(talents.ult),
        when: (f) => f.sealform,
      },
      {
        stat: StatsObjectKeys.BREAK_EFF,
        name: 'Ultimate',
        value: 0.5,
        when: (f) => f.sealform,
      },
      {
        stat: Stats.CRIT_RATE,
        name: 'Ascension 4 Passive',
        value: 0.5,
        when: (f) => f.sealform && a.a4,
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'Ascension 4 Passive',
        value: 0.6,
        when: (f) => f.sealform && a.a4,
      },
      { stat: Stats.P_SPD, name: 'Eidolon 4', value: 0.12, when: (f) => f.sealform && c >= 4, to: 'team' },
      {
        stat: StatsObjectKeys.DEF_PEN,
        name: 'Eidolon 1',
        value: 0.2,
        when: (f) => f.sealform && c >= 1,
      },
      {
        stat: StatsObjectKeys.BREAK_VUL,
        name: 'Ascension 6 Passive',
        value: 0.1,
        when: (f) => f.rappa_a6,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      { flag: StatsObjectKeys.BA_ALT, when: (f) => f.sealform },
      { flag: StatsObjectKeys.CONTRA_MODE, set: 'break', when: (_f, _x, { globalMod }) => globalMod.finality },
      { flag: StatsObjectKeys.CONTRA_BREAK_OVERRIDE, when: (_f, _x, { globalMod }) => globalMod.finality },
      { flag: StatsObjectKeys.CONTRA_BREAK_STATE, when: (_f, _x, { globalMod }) => globalMod.finality },
      { flag: StatsObjectKeys.SUPER_BREAK, when: (f) => a.a4 && f.sealform },
      {
        stat: StatsObjectKeys.BASIC_SUPER_BREAK,
        name: 'Ascension 6 Passive',
        value: 0.6,
        when: (f) => a.a4 && f.sealform,
      },
    ],
  }),
)
