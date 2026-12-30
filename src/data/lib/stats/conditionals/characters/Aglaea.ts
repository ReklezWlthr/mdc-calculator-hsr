import { effect, output } from '@src/domain/stats'
import _ from 'lodash'
import { StatsObjectKeys } from '../../baseConstant'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { defineKit, flat, hitsFor, percent } from '../kit'
import { aglaeaText } from './text/Aglaea'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1402',
  'Aglaea',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
    memo_skill: c >= 5 ? 1 : 0,
    memo_talent: c >= 3 ? 1 : 0,
  }),
  aglaeaText,
  ({ c, a, level, talents }) => {
    const { basic } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'supreme_stance',
          text: `Supreme Stance`,
          short: 'Supreme Stance',
          sub: 'Enhanced Basic ATK, SPD+',
          ...talents.ult,
          show: true,
          default: true,
          sync: true,
        },
        {
          type: 'number',
          id: 'aglea_summon_spd',
          text: `Seam Stitch SPD Stacks`,
          short: talents.summon_talent.title,
          sub: 'Stacks: SPD+',
          ...talents.summon_talent,
          show: true,
          default: 0,
          min: 0,
          max: c >= 4 ? 7 : 6,
        },
        {
          type: 'toggle',
          id: 'aglea_c1',
          text: `E1 Seam Stitch Vulnerability`,
          short: talents.c1.title,
          sub: 'E1: Vulnerability+',
          ...talents.c1,
          show: c >= 1,
          default: true,
          debuff: true,
        },
        {
          type: 'number',
          id: 'aglea_c2',
          text: `E2 DEF PEN`,
          short: talents.c2.title,
          sub: 'E2, Stacks: DEF PEN+',
          ...talents.c2,
          show: c >= 2,
          default: 1,
          min: 0,
          max: 3,
        },
      ],
      teammate: ['aglea_c2'],
      summon: (x) => ({
        ...x,
        BASE_ATK: x.BASE_ATK,
        BASE_DEF: x.BASE_DEF,
        BASE_SPD: 0.35 * x.getSpd(),
        ELEMENT: Element.NONE,
        BASE_HP: x.BASE_HP * percent(talents.talent),
        [Stats.HP]: [
          { value: flat(talents.talent, 1), name: 'Talent', source: 'Self' },
          ..._.map(x[Stats.HP], (item) => ({
            ...item,
            value: item.value * percent(talents.talent),
          })),
        ],
        [Stats.P_HP]: x[Stats.P_HP],
        [Stats.P_SPD]: [],
        [Stats.SPD]: [],
        SUMMON_ID: '1402',
        NAME: 'Garmentmaker',
        MAX_ENERGY: 0,
      }),
      hits: (form) => ({
        SKILL_SCALING: [],
        MEMO_SKILL_SCALING: [
          hit(TalentType.SERVANT, 'Main Target', percent(talents.summon_skill), 20, {
            property: TalentProperty.SERVANT,
            sum: true,
            hitSplit: [0.3, 0.3, 0.1, 0.1, 0.2],
          }),
          hit(TalentType.SERVANT, 'Adjacent', percent(talents.summon_skill, 1), 10, {
            property: TalentProperty.SERVANT,
            hitSplit: [0.25, 0.25, 0.5],
          }),
        ],
        ULT_SCALING: [],
        TALENT_SCALING: [
          hit(TalentType.NONE, 'Seam Stitch Additional DMG', percent(talents.talent, 2), 0, {
            property: TalentProperty.ADD,
            sum: true,
          }),
        ],
        TECHNIQUE_SCALING: [hit(TalentType.TECH, 'Single Target', 1, 20, { sum: true })],
        BASIC_SCALING: form.supreme_stance
          ? [
              hit(TalentType.BA, 'Main Target - Aglea', calcScaling(1, 0.2, basic, 'linear'), 10, {
                joint: 'Garmentmaker',
                sum: true,
                hitSplit: [0.25, 0.25, 0.25, 0.25],
              }),
              hit(TalentType.BA, 'Adjacent - Aglea', percent(talents.normal_alt, 1), 5, {
                joint: 'Garmentmaker',
                hitSplit: [0.25, 0.25, 0.25, 0.25],
              }),
              hit(TalentType.SERVANT, 'Main Target - Garmentmaker', calcScaling(1, 0.2, basic, 'linear'), 10, {
                property: TalentProperty.SERVANT,
                joint: 'Garmentmaker',
                sum: true,
              }),
              hit(TalentType.SERVANT, 'Adjacent - Garmentmaker', percent(talents.normal_alt, 1), 5, {
                property: TalentProperty.SERVANT,
                joint: 'Garmentmaker',
              }),
            ]
          : [
              hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
                sum: true,
                hitSplit: [0.2, 0.2, 0.6],
              }),
            ],
      }),
      buffs: [
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: `Eidolon 2`,
          value: (f) => 0.14 * f.aglea_c2,
          when: (f) => f.aglea_c2,
          memo: true,
        },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Eidolon 1`,
          value: 0.15,
          when: (f) => f.aglea_c1,
          to: 'team',
          memo: true,
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.LIGHTNING_RES_PEN,
          name: `Eidolon 6`,
          value: 0.2,
          when: (f) => f.supreme_stance && c >= 6,
          memo: true,
        },
        { flag: StatsObjectKeys.BA_ALT, when: (f) => f.supreme_stance },
        { flag: StatsObjectKeys.COUNTDOWN, set: 100, when: () => true },
      ],
      self: (base, form) => {
        if (form.aglea_summon_spd) {
          base.SUMMON_STATS[Stats.SPD].push({
            name: `Memosprite Talent`,
            source: 'Self',
            value: flat(talents.summon_talent) * form.aglea_summon_spd,
          })
          if (form.supreme_stance) {
            base[Stats.P_SPD].push({
              name: `Ultimate`,
              source: 'Self',
              value: 0.15 * form.aglea_summon_spd,
            })
          }
        }
      },
      post: (base, form) => {
        if (form.supreme_stance && a.a2)
          base.CALLBACK.push(
            effect(
              {
                id: '1402:kit:supreme_stance',
                label: 'ATK from SPD',
                source: 'Ascension 2 Passive',
                kind: 'aura',
              },
              function (x) {
                if (x.SUMMON_STATS) {
                  const summonSpd = x.SUMMON_STATS.getSpd()
                  x[Stats.ATK].push({
                    name: `Ascension 2 Passive`,
                    source: 'Self',
                    value: 7.2 * x.getSpd() + summonSpd * 3.6,
                    base: x.getSpd(),
                    multiplier: 7.2,
                    flat: `(${_.floor(summonSpd, 1).toLocaleString()} \u{00d7} ${toPercentage(3.6)})`,
                  })
                  x.SUMMON_STATS[Stats.ATK].push({
                    name: `Ascension 2 Passive`,
                    source: 'Aglaea',
                    value: 7.2 * x.getSpd() + summonSpd * 3.6,
                    base: x.getSpd(),
                    multiplier: 7.2,
                    flat: `(${_.floor(summonSpd, 1).toLocaleString()} \u{00d7} ${toPercentage(3.6)})`,
                  })
                }

                return x
              },
            ),
          )
        if (form.supreme_stance && c >= 6)
          base.CALLBACK.push(
            output(function (x) {
              if (x.SUMMON_STATS) {
                const spd = _.max([x.getSpd(), x.SUMMON_STATS?.getSpd()])
                const bonus = spd > 320 ? 0.6 : spd > 240 ? 0.3 : spd > 160 ? 0.1 : 0
                x.BASIC_SCALING = _.map(x.BASIC_SCALING, (item) => ({ ...item, bonus }))
              }
              return x
            }),
          )
      },
    }
  },
)
