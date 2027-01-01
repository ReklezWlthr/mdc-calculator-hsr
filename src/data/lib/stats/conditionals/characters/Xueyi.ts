import { effect, output } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { xueyiText } from './text/Xueyi'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1214',
  'Xueyi',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  xueyiText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'number',
        id: 'xueyi_ult',
        text: `Ult Toughness DMG Dealt`,
        short: 'Ult Toughness Dealt',
        sub: 'Toughness dealt: Ult DMG+',
        ...talents.ult,
        show: true,
        default: 40,
        min: 0,
        max: 40,
        unique: true,
      },
      {
        type: 'toggle',
        id: 'xueyi_a4',
        text: `Target Toughness >= 50%`,
        short: talents.a4.title,
        sub: 'Toughness ≥50%: Ult DMG+',
        ...talents.a4,
        show: a.a4,
        default: true,
      },
      {
        type: 'toggle',
        id: 'xueyi_c4',
        text: `E4 Break Effect Bonus`,
        short: 'Break Effect Boost',
        sub: 'E4: Break Effect+',
        ...talents.c4,
        show: c >= 4,
        default: true,
        duration: 2,
      },
    ],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.4, 0.6] }),
      ],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, { sum: true }),
        hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10),
      ],
      ULT_SCALING: [hit(TalentType.ULT, 'Single Target', percent(talents.ult), 40, { sum: true })],
      TALENT_SCALING: [
        hit(TalentType.TALENT, 'Bounce', percent(talents.talent), 5, { property: TalentProperty.FUA }),
        {
          name: 'Max Single Target DMG',
          value: [{ scaling: percent(talents.talent), multiplier: Stats.ATK, hits: 3 }],
          element: Element.QUANTUM,
          property: TalentProperty.FUA,
          type: TalentType.TALENT,
          break: 15,
          sum: true,
        },
        ...(c >= 2
          ? [
              {
                name: 'Healing',
                value: [{ scaling: 0.5, multiplier: Stats.HP }],
                element: TalentProperty.HEAL,
                property: TalentProperty.HEAL,
                type: TalentType.NONE,
              },
            ]
          : []),
      ],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.8, 20, { sum: true })],
    },
    buffs: [
      {
        stat: StatsObjectKeys.ULT_DMG,
        name: 'Ultimate',
        value: (f) => percent(talents.ult, 1) * (f.xueyi_ult / 40),
        when: (f) => f.xueyi_ult,
      },
      {
        stat: StatsObjectKeys.ULT_DMG,
        name: 'Ascension 4 Passive',
        value: 0.1,
        when: (f) => f.xueyi_a4,
      },
      {
        stat: StatsObjectKeys.TALENT_DMG,
        name: 'Eidolon 1',
        value: 0.4,
        when: () => c >= 1,
      },
      {
        stat: Stats.BE,
        name: 'Eidolon 4',
        value: 0.4,
        when: (f) => f.xueyi_c4,
      },
    ],
    post: (base) => {
      if (a.a2)
        base.CALLBACK.push(
          output(
            effect({ id: '1214:kit:a2', label: 'Xueyi: DMG from Break Effect', kind: 'threshold' }, (x) => {
              x[Stats.ALL_DMG].push({
                name: 'Ascension 2 Passive',
                source: 'Self',
                value: _.min([x.getValue(Stats.BE), 2.4]),
              })
              return x
            }),
          ),
        )
    },
  }),
)
