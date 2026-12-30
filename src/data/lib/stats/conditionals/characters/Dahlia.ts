import _ from 'lodash'
import { findContentById } from '@src/core/utils/finder'
import { teamOptionGenerator, toPercentage } from '@src/core/utils/data_format'
import { IContent, ISuperBreakScaling } from '@src/domain/conditional'
import { DebuffTypes, Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObject, StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent, unconverted } from '../kit'
import { dahliaText } from './text/Dahlia'

const hit = hitsFor(Element.FIRE)

const toughnessRow = (): ISuperBreakScaling => ({
  name: 'Dahlia E1 Bonus Toughness DMG',
  break: 0.25,
  element: Element.FIRE,
  min: 10,
  max: 300,
})

export default defineKit(
  '1321',
  'The Dahlia',
  (c) => ({ basic: c >= 3 ? 1 : 0, skill: c >= 5 ? 2 : 0, ult: c >= 3 ? 2 : 0, talent: c >= 5 ? 2 : 0 }),
  dahliaText,
  ({ c, a, talents, team, index }) => {
    // Dance Partners are characters, never memosprites
    const isPartner = (f: Record<string, any>, x: StatsObject) =>
      !x.SUMMON_ID && +f.dance_partner - 1 === _.findIndex(team, (member) => member?.cId === x.ID)
    // the owner counts as dancing whenever a partner is picked
    const isDancer = (f: Record<string, any>, x: StatsObject) =>
      +f.dance_partner && !x.SUMMON_ID && (x.ID === '1321' || isPartner(f, x))
    // E1 extends Super Break to the whole team
    const hasSuperBreak = (f: Record<string, any>, x: StatsObject) =>
      isDancer(f, x) || (c >= 1 && +f.dance_partner && !x.SUMMON_ID)

    const content: IContent[] = [
      {
        type: 'element',
        id: 'dance_partner',
        text: `Dance Partner`,
        short: 'Dance Partner',
        sub: 'Ally: Super Break DMG',
        ...talents.talent,
        show: true,
        default: '1',
        options: _.filter(teamOptionGenerator(team), (item) => item.value !== (index + 1).toString()),
      },
      {
        type: 'toggle',
        id: 'wilt',
        text: `Wilt`,
        short: 'Wilt',
        sub: 'Enemy DEF−, adds Weakness',
        ...talents.ult,
        show: true,
        default: true,
        debuff: true,
      },
      {
        type: 'toggle',
        id: 'dahlia_zone',
        text: `Dahlia's Zone`,
        short: talents.skill.title,
        sub: 'Super Break, Efficiency+',
        ...talents.skill,
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'dahlia_tech',
        text: `Technique Super Break`,
        short: talents.technique.title,
        sub: 'Super Break DMG',
        ...talents.technique,
        show: true,
        default: true,
      },
      {
        type: 'toggle',
        id: 'dahlia_a2',
        text: `A2 Break Effect Share`,
        short: talents.a2.title,
        sub: 'Allies: Break Effect+',
        ...talents.a2,
        show: a.a2,
        default: true,
      },
      {
        type: 'toggle',
        id: 'dahlia_a6',
        text: `A6 SPD Bonus`,
        short: talents.a6.title,
        sub: 'SPD+',
        ...talents.a6,
        show: a.a6,
        default: true,
      },
      {
        type: 'toggle',
        id: 'dahlia_e4',
        debuff: true,
        text: `E4 Bounce Vulnerability`,
        short: talents.c4.title,
        sub: 'E4: Vulnerability+',
        ...talents.c4,
        show: c >= 4,
        default: true,
      },
      {
        type: 'toggle',
        id: 'dahlia_e1',
        text: `E1 Toughness DMG Bonus`,
        short: talents.c1.title,
        sub: 'E1: Toughness DMG+',
        ...talents.c1,
        show: c >= 1,
        default: 5,
      },
    ]

    return {
      content,
      teammate: ['dahlia_zone', 'wilt', 'dance_partner', 'dahlia_tech', 'dahlia_a2', 'dahlia_e4', 'dahlia_e1'],
      // allies start with the A6 toggle off
      ally: [{ ...findContentById(content, 'dahlia_a6'), default: false }],
      hits: (form, { globalMod }) => ({
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [hit(TalentType.SKILL, 'Blast', percent(talents.skill), 10, { sum: true })],
        ULT_SCALING: [
          hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { multiplier: 1 / globalMod.enemy_count, sum: true }),
        ],
        TALENT_SCALING: +form.dance_partner
          ? [
              hit(TalentType.TALENT, 'Total Single Target DMG', percent(talents.talent, 1), c >= 4 ? 30 : 15, {
                value: [{ scaling: percent(talents.talent, 1), multiplier: Stats.ATK, hits: c >= 4 ? 10 : 5 }],
                property: TalentProperty.FUA,
                sum: true,
              }),
              hit(TalentType.TALENT, 'Bounce', percent(talents.talent, 1), 3, { property: TalentProperty.FUA }),
            ]
          : [],
      }),
      buffs: [
        { flag: StatsObjectKeys.SUPER_BREAK, when: hasSuperBreak, to: 'team' },
        {
          stat: StatsObjectKeys.SUPER_BREAK_MULT,
          name: 'Talent',
          value: (f, x) => percent(talents.talent) + (c >= 1 && isDancer(f, x) ? 0.4 : 0),
          when: hasSuperBreak,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.TALENT_SUPER_BREAK,
          name: 'Talent',
          value: percent(talents.talent, 2),
          when: (f) => +f.dance_partner,
        },
        {
          stat: StatsObjectKeys.DEF_REDUCTION,
          name: 'Wilt',
          value: percent(talents.ult, 1),
          when: (f) => f.wilt,
          to: 'team',
          debuff: DebuffTypes.DEF_RED,
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_RED,
          name: 'Eidolon 2',
          value: 0.18,
          when: () => c >= 2,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        { stat: StatsObjectKeys.BREAK_EFF, name: 'Skill', value: 0.5, when: (f) => f.dahlia_zone, to: 'team' },
        { flag: StatsObjectKeys.DAHLIA_BYPASS, when: (f) => f.dahlia_zone, to: 'team' },
        {
          stat: StatsObjectKeys.TECHNIQUE_SUPER_BREAK,
          name: 'Technique',
          value: 0.6,
          when: (f) => f.dahlia_tech,
          to: 'others',
        },
        { stat: Stats.P_SPD, name: 'Ascension 6 Passive', value: 0.3, when: (f) => f.dahlia_a6, to: 'ally' },
        { stat: Stats.BE, name: 'Eidolon 6', value: 1.5, when: () => c >= 6 },
        {
          stat: Stats.BE,
          name: 'Eidolon 6',
          value: 1.5,
          when: (_f, x) => c >= 6 && x.ID !== '1321' && !x.SUMMON_ID,
          to: 'slot',
          slot: 'dance_partner',
        },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: 'Eidolon 4',
          value: 0.12,
          when: (f) => f.dahlia_e4,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: Stats.BE,
          name: 'Ascension 2 Passive',
          value: (_f, _x, _b, dahlia) => {
            const be = unconverted(dahlia, Stats.BE)
            const converted = 0.24 * be
            return { value: 0.5 + converted, converted, flat: '50%', base: toPercentage(be), multiplier: 0.24 }
          },
          // characters only, not memosprites
          when: (f, x) => f.dahlia_a2 && !x.SUMMON_ID,
          to: 'others',
          // early, so Break Effect thresholds count it
          at: 'convert',
          id: 'a2',
          label: "Allies' Break Effect from own Break Effect",
          kind: 'snapshot',
          weight: -18,
        },
        { implant: Element.FIRE, when: (f) => +f.dance_partner && f.wilt },
        { implant: (_f, x) => x.ELEMENT, when: (f, x) => f.wilt && isPartner(f, x), to: 'others' },
      ],
      // toughness damage rows that depend on the Dance Partner
      self: (base, form) => {
        if (!+form.dance_partner) return
        if (form.dahlia_e1) base.SUPER_BREAK_SCALING.push(toughnessRow())
      },
      shared: (base, form) => {
        if (!isPartner(form, base)) return
        if (form.dahlia_e1) base.SUPER_BREAK_SCALING.push(toughnessRow())
      },
    }
  },
)
