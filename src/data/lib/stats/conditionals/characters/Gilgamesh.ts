import { splitParts } from '@src/core/utils/split_parts'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { IScaling } from '@src/domain/conditional'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { gilgameshText } from './text/Gilgamesh'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1509',
  'Gilgamesh',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  gilgameshText,
  ({ c, a, talents, team }) => ({
    content: [
      {
        type: 'toggle',
        id: 'kings_acknowledgement',
        text: `King's Acknowledgement`,
        short: "King's Acknowledgement",
        sub: c >= 1 ? 'DEF PEN+, E1: ATK+' : 'DEF PEN+',
        ...talents.skill,
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'kings_burden',
        text: `King's Burden`,
        short: "King's Burden",
        sub: 'Ult DMG+',
        ...splitParts(talents.talent)[0],
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'number',
        id: 'interest_spd',
        text: `Interest SPD Stacks`,
        short: 'Interest',
        sub: 'Stacks: SPD+',
        ...splitParts(talents.talent)[0],
        show: true,
        default: 5,
        min: 0,
      },
      {
        type: 'number',
        id: 'gil_a4',
        text: `A4 CRIT DMG Stacks`,
        short: talents.a4.title,
        sub: 'Stacks: CDMG+',
        ...talents.a4,
        show: a.a4,
        default: 3,
        min: 0,
        max: 6,
      },
      {
        type: 'number',
        id: 'golden_rule',
        text: `Golden Rule`,
        short: 'Golden Rule',
        sub: 'E6, Stacks: Ult CDMG+',
        ...talents.c6,
        show: c >= 6,
        default: 3,
        min: 0,
        max: 3,
      },
    ],
    teammate: ['gil_saber_buff'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.3, 0.3, 0.4] }),
      ],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'Main', percent(talents.skill, 1) + (c >= 2 ? 1 : 0), 20, {
          sum: true,
          spendsSp: false,
          hitSplit: [0.1, 0.1, 0.2, 0.2, 0.4],
        }),
        hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 2) + (c >= 2 ? 0.5 : 0), 10, {
          hitSplit: [0.1, 0.1, 0.2, 0.2, 0.4],
        }),
      ],
      ULT_SCALING: [
        hit(
          TalentType.ULT,
          'Total Single Target DMG',
          [
            { scaling: percent(talents.ult), multiplier: Stats.ATK },
            { scaling: percent(talents.ult, 1) + (c >= 6 ? 0.8 : 0), hits: 10, multiplier: Stats.ATK },
          ],
          60,
          { sum: true },
        ),
        hit(TalentType.ULT, 'AoE', percent(talents.ult), 40),
        hit(TalentType.ULT, 'Bounce', percent(talents.ult, 1) + (c >= 6 ? 0.8 : 0), 2),
      ],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 2, 0, { sum: true })],
    },
    buffs: [
      {
        stat: StatsObjectKeys.DEF_PEN,
        name: `King's Acknowledgement`,
        value: percent(talents.skill),
        when: (f) => f.kings_acknowledgement,
      },
      {
        stat: Stats.P_ATK,
        name: `Eidolon 1`,
        value: 0.6,
        when: (f) => f.kings_acknowledgement && c >= 1,
      },
      {
        stat: StatsObjectKeys.ULT_DMG,
        name: `King's Burden`,
        value: percent(talents.talent),
        when: (f) => f.kings_burden,
      },
      {
        stat: Stats.CRIT_DMG,
        name: `Ascension 4 Passive`,
        value: (f) => 0.25 * f.gil_a4,
        when: (f) => f.gil_a4,
      },
      {
        stat: Stats.ERR,
        name: `Eidolon 4`,
        value: 0.2,
        when: () => c >= 4,
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
        name: `Eidolon 6`,
        value: 0.2,
        when: () => c >= 6,
      },
      {
        stat: Stats.P_SPD,
        name: `Interest`,
        value: (f) => 0.1 * f.interest_spd,
        when: (f) => f.interest_spd,
      },
      {
        stat: StatsObjectKeys.ULT_CD,
        name: `Golden Rule`,
        value: (f) => 1 * f.golden_rule,
        when: (f) => f.golden_rule,
      },
      {
        stat: StatsObjectKeys.DEF_PEN,
        name: `King's Acknowledgement`,
        value: percent(talents.skill),
        when: (f) => f.kings_acknowledgement && c >= 1,
        to: 'others',
      },
      {
        stat: Stats.P_ATK,
        name: `Ascension 6 Passive`,
        value: (_f, x) => 0.2 + _.min([0.01 * _.max([x.MAX_ENERGY - 140, 0]), 1]),
        when: () => a.a6,
        to: 'team',
      },
      {
        stat: Stats.CRIT_DMG,
        name: `Ascension 6 Passive`,
        value: (_f, x) => 0.2 + _.min([0.01 * _.max([x.MAX_ENERGY - 140, 0]), 1]),
        when: () => a.a6,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
        name: `Eidolon 6`,
        value: 0.2,
        when: (_f, x) => c >= 6 && !x.SUMMON_ID,
        to: 'others',
      },
    ],
    shared: (base, _1, aForm, _3, own) => {
      if (base.ID === '1014') {
        const gilIndex = _.findIndex(team, (item) => item?.cId === own.ID)
        const saberIndex = _.findIndex(team, (item) => item?.cId === base.ID)

        const joint: IScaling[] = [
          hit(TalentType.TALENT, 'Gilgamesh Joint AoE DMG', percent(talents.talent, 1), 20, {
            property: TalentProperty.FUA,
            joint: 'Gilgamesh',
            overrideIndex: gilIndex,
            sum: true,
            hitSplit: [0.18, 0.18, 0.18, 0.46],
          }),
          hit(TalentType.TALENT, 'Saber Joint AoE DMG', percent(talents.talent, 2), 20, {
            element: Element.WIND,
            property: TalentProperty.FUA,
            joint: 'Gilgamesh',
            overrideIndex: saberIndex,
            sum: true,
          }),
        ]
        base.TALENT_SCALING.push(...joint)
        own.TALENT_SCALING.push(..._.map(joint, (j) => ({ ...j, joint: 'Saber' })))

        if (aForm.gil_saber_buff) {
          base.ULT_SCALING = _.map(base.ULT_SCALING, (s) =>
            s.property === TalentProperty.NORMAL && s.type === TalentType.ULT
              ? {
                  ...s,
                  ofOriginal: percent(talents.talent, 3),
                }
              : s,
          )
        }
      }
    },
  }),
)
