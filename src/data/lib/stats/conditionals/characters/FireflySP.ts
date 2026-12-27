import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { IScaling } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, percent, hitsFor } from '../kit'
import { fireflySPText } from './text/FireflySP'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1601',
  'Firefly • Afterflare',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
    finality: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  fireflySPText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'dreamward',
        text: `Dreamward`,
        ...talents.finality,
        show: true,
        default: true,
        debuff: true,
      },
      {
        type: 'toggle',
        id: 'ffsp_protect',
        text: `Enemy Weakness Protected`,
        ...talents.a4,
        show: a.a4,
        default: false,
      },
    ],
    teammate: ['dreamward', 'ffsp_protect'],
    hits: (_f, { globalMod }) => ({
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', [], 10, {
          multiplier: percent(talents.normal),
          property: TalentProperty.BREAK,
          sum: true,
          contra: true,
        }),
      ],
      TECHNIQUE_SCALING: [
        hit(TalentType.ULT, 'AoE', [], 5, { multiplier: 0.2, property: TalentProperty.BREAK, contra: true, sum: true }),
      ],
      ULT_SUPER_BREAK_SCALING: [
        ...(c >= 2
          ? [
              {
                name: 'Firefly E2 Bonus Toughness DMG',
                break: 0.2,
                element: Element.FIRE,
                min: 10,
                max: 300,
              },
            ]
          : []),
      ],
      SKILL_SCALING: globalMod.finality
        ? [
            hit(TalentType.SKILL, 'Total Single Target DMG', [], 45, {
              multiplier: percent(talents.skill_alt) * 6,
              contraToughness: 45 / 6,
              property: TalentProperty.BREAK,
              contra: true,
              sum: true,
            }),
            hit(TalentType.SKILL, 'AoE', [], 20, {
              multiplier: percent(talents.skill_alt),
              property: TalentProperty.BREAK,
              contra: true,
            }),
            hit(TalentType.SKILL, 'DMG per Bounce', [], 5, {
              multiplier: percent(talents.skill_alt),
              property: TalentProperty.BREAK,
              contra: true,
            }),
          ]
        : [
            hit(TalentType.SKILL, 'Total Single Target DMG', [], 45, {
              multiplier: percent(talents.skill) * 6,
              contraToughness: 45 / 6,
              property: TalentProperty.BREAK,
              contra: true,
              sum: true,
            }),
            hit(TalentType.SKILL, 'AoE', [], 20, {
              multiplier: percent(talents.skill),
              property: TalentProperty.BREAK,
              contra: true,
            }),
            hit(TalentType.SKILL, 'DMG per Bounce', [], 5, {
              multiplier: percent(talents.skill),
              property: TalentProperty.BREAK,
              contra: true,
            }),
          ],
      ULT_SCALING: globalMod.finality
        ? [
            hit(TalentType.ULT, 'Total Single Target DMG', [], 60, {
              multiplier: percent(talents.ult, 1) + percent(talents.ult) * 6,
              // one hit of 30 on all enemies, then six of 5
              contraToughness:
                (percent(talents.ult, 1) * 30 + percent(talents.ult) * 6 * 5) /
                (percent(talents.ult, 1) + percent(talents.ult) * 6),
              property: TalentProperty.BREAK,
              contra: true,
              sum: true,
            }),
            hit(TalentType.ULT, 'AoE', [], 30, {
              multiplier: percent(talents.ult, 1),
              property: TalentProperty.BREAK,
              contra: true,
            }),
            hit(TalentType.ULT, 'DMG per Bounce', [], 5, {
              multiplier: percent(talents.ult),
              property: TalentProperty.BREAK,
              contra: true,
            }),
          ]
        : [],
    }),
    buffs: [
      {
        stat: StatsObjectKeys.SPD_REDUCTION,
        name: 'Finality Skill',
        value: 0.2,
        when: (f, _x, { globalMod }) => f.dreamward && globalMod.finality && globalMod.finality_leader === '1601',
        to: 'team',
        debuff: DebuffTypes.SPD_RED,
      },
      {
        stat: StatsObjectKeys.BASE_CONTRA_BREAK,
        name: 'Talent',
        value: 0.15,
        when: () => true,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.CONTRA_BREAK_MULT,
        name: 'Ascension 4 Passive',
        value: 1.5,
        when: (f, x) => f.ffsp_protect && !x.SUMMON_ID,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.NATURAL_C_BREAK_MULT,
        name: 'Eidolon 1',
        value: 0.5,
        when: () => c >= 1,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.DMG_REDUCTION,
        name: 'Eidolon 4',
        value: 0.1,
        when: () => c >= 4,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
        name: 'Eidolon 4',
        value: 0.1,
        when: () => c >= 4,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.CONTRA_AMP,
        name: 'Eidolon 6',
        value: 0.25,
        when: () => c >= 6,
      },
      { flag: StatsObjectKeys.COUNTDOWN, set: 70, when: () => true },
      { flag: StatsObjectKeys.TALENT_ALT, when: () => true },
      { flag: StatsObjectKeys.SKILL_ALT, set: (_f, _x, { globalMod }) => globalMod.finality, when: () => true },
      {
        stat: Stats.SPD,
        name: 'Talent',
        value: flat(talents.talent),
        when: (_f, _x, { globalMod }) => globalMod.finality,
      },
      {
        stat: Stats.CRIT_RATE,
        name: 'Talent',
        value: percent(talents.talent, 1),
        when: (_f, _x, { globalMod }) => globalMod.finality,
      },
      {
        stat: Stats.BE,
        name: 'Finality Skill',
        value: percent(talents.summon_skill),
        when: (_f, _x, { globalMod }) => globalMod.finality && globalMod.finality_leader === '1601',
        to: 'team',
      },
      { flag: StatsObjectKeys.CONTRA_BREAK_OVERRIDE, when: (_f, _x, { globalMod }) => globalMod.finality },
      { flag: StatsObjectKeys.CONTRA_BREAK_STATE, when: (_f, _x, { globalMod }) => globalMod.finality },
      {
        flag: StatsObjectKeys.CONTRA_MODE,
        set: 'break',
        when: (_f, _x, { globalMod }) => globalMod.finality,
        to: 'others',
      },
      {
        flag: StatsObjectKeys.CONTRA_BREAK_OVERRIDE,
        when: (_f, _x, { globalMod }) => globalMod.finality,
        to: 'others',
      },
    ],
    shared: (base, _1, _2, { globalMod }, own) => {
      if (base.ID === '8011' && globalMod.finality) {
        const ffIndex = _.findIndex(team, (item) => item?.cId === own.ID)
        const tbIndex = _.findIndex(team, (item) => item?.cId === base.ID)

        const joint: IScaling[] = [
          hit(TalentType.TALENT, 'Firefly Joint AoE DMG', [], 20, {
            multiplier: percent(talents.talent_alt),
            property: TalentProperty.BREAK,
            overrideIndex: ffIndex,
            sum: true,
            contra: true,
            isFua: true,
          }),
          hit(TalentType.TALENT, 'Trailblazer Joint AoE DMG', [], 20, {
            multiplier: percent(talents.talent_alt, 1),
            element: Element.WIND,
            property: TalentProperty.BREAK,
            overrideIndex: tbIndex,
            sum: true,
            contra: true,
            isFua: true,
          }),
        ]
        // base.TALENT_SCALING.push(...joint)
        own.TALENT_SCALING.push(...joint)
      }
    },
    post: (base) => {
      if (c >= 6) {
        _.forEach(
          [
            base.BASIC_SCALING,
            base.SKILL_SCALING,
            base.ULT_SCALING,
            base.TALENT_SCALING,
            base.TECHNIQUE_SCALING,
            base.MEMO_SKILL_SCALING,
            base.MEMO_TALENT_SCALING,
          ],
          (s) => {
            _.forEach(s, (ss) => {
              if (
                ss.contra &&
                ss.property === TalentProperty.BREAK &&
                (ss.overrideIndex === index || !ss.overrideIndex)
              ) {
                s.push({
                  ...ss,
                  name: `${ss.name} - Firefly E6`,
                  multiplier: (ss.multiplier || 1) * 0.2,
                  property: TalentProperty.TRUE,
                  break: ss.break,
                  wasBreak: true,
                })
              }
            })
          },
        )
        _.forEach(base.ULT_SUPER_BREAK_SCALING, (ss) => {
          if (ss.property !== TalentProperty.TRUE) {
            base.ULT_SUPER_BREAK_SCALING.push({
              ...ss,
              name: `${ss.name} - Firefly E6`,
              multiplier: (ss.multiplier ?? 1) * 0.2,
              property: TalentProperty.TRUE,
            })
          }
        })
      }
    },
  }),
)
