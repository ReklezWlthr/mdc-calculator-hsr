import { effect } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { jingliuBText } from './text/Jingliu_B'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '1212',
  'Jingliu',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  jingliuBText,
  ({ c, a, talents, team }) => ({
    content: [
      {
        type: 'toggle',
        id: 'spectral_transmigration',
        text: `Spectral Transmigration`,
        short: 'Spectral Transmigration',
        sub: 'Enhanced Skill, CR+',
        ...talents.talent,
        show: true,
        default: true,
        sync: true,
      },
      {
        type: 'toggle',
        id: 'jingliu_c1',
        text: `E1 Enhanced Skill Single Target Hit`,
        short: talents.c1.title,
        sub: 'E1, 1 target: extra hit',
        ...talents.c1,
        show: c >= 1,
        default: true,
        unique: true,
        duration: 1,
      },
      {
        type: 'toggle',
        id: 'jingliu_c1_crit',
        text: `E1 CRIT Bonus`,
        short: talents.c1.title,
        sub: 'E1: CDMG+',
        ...talents.c1,
        show: c >= 1,
        default: true,
        duration: 1,
      },
      {
        type: 'toggle',
        id: 'jingliu_c2',
        text: `E2 Post-Ult Enhanced Skill DMG`,
        short: talents.c2.title,
        sub: 'E2: Enhanced Skill DMG+',
        ...talents.c2,
        show: c >= 2,
        default: true,
      },
    ],
    hits: (form) => ({
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.3, 0.7] }),
      ],
      ULT_SCALING: [
        hit(TalentType.ULT, 'Main Target', percent(talents.ult), 20, { sum: true }),
        hit(TalentType.ULT, 'Adjacent', percent(talents.ult, 1), 20),
        ...(form.jingliu_c1 ? [hit(TalentType.ULT, 'E1 Additional DMG', 1, 0, { sum: true })] : []),
      ],
      TECHNIQUE_SCALING: [
        hit(TalentType.NONE, 'Frozen DMG', 0.8, 0, {
          property: TalentProperty.FROZEN,
          chance: { base: 1, fixed: false },
        }),
      ],
      SKILL_SCALING: [
        ...(form.spectral_transmigration
          ? [
              hit(TalentType.SKILL, 'Main Target', percent(talents.skill_alt), 20, {
                sum: true,
                  spendsSp: false,
                hitSplit: [0.1, 0.1, 0.1, 0.2, 0.5],
              }),
              hit(TalentType.SKILL, 'Adjacent', percent(talents.skill_alt, 1), 10, {
                hitSplit: [0.1, 0.1, 0.1, 0.2, 0.5],
              }),
            ]
          : [hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, { sum: true })]),
        ...(form.jingliu_c1 && form.spectral_transmigration
          ? [hit(TalentType.SKILL, 'E1 Additional DMG', 1, 0, { sum: true, hitSplit: [0.1, 0.1, 0.1, 0.2, 0.5] })]
          : []),
      ],
    }),
    buffs: [
      {
        stat: StatsObjectKeys.ULT_CD,
        name: 'Eidolon 1',
        value: 0.24,
        when: (f) => f.jingliu_c1_crit,
      },
      {
        stat: StatsObjectKeys.SKILL_CD,
        name: 'Eidolon 1',
        value: 0.24,
        when: (f) => f.jingliu_c1_crit && f.spectral_transmigration,
      },
      {
        stat: StatsObjectKeys.SKILL_DMG,
        name: 'Eidolon 2',
        value: 0.8,
        when: (f) => f.jingliu_c2 && f.spectral_transmigration,
      },
      { flag: StatsObjectKeys.SKILL_ALT, when: (f) => f.spectral_transmigration },
      { stat: Stats.CRIT_RATE, name: 'Talent', value: percent(talents.talent), when: (f) => f.spectral_transmigration },
      { stat: Stats.E_RES, name: 'Ascension 2 Passive', value: 0.35, when: (f) => f.spectral_transmigration && a.a2 },
      {
        stat: StatsObjectKeys.ULT_DMG,
        name: 'Ascension 6 Passive',
        value: 0.2,
        when: (f) => f.spectral_transmigration && a.a6,
      },
      { stat: Stats.CRIT_DMG, name: 'Eidolon 6', value: 0.5, when: (f) => f.spectral_transmigration && c >= 6 },
    ],
    post: (base, form) => {
      if (form.spectral_transmigration) {
        base.CALLBACK.push(
          effect(
            { id: '1212:kit:talent', label: 'ATK from team Max HP', source: 'Talent', kind: 'snapshot', weight: -1 },
            (x, d, w, all) => {
              const totalHp = _.sumBy(_.reject(all, { ID: x.ID }), (item) => item.getHP()) * 0.04
              const raw = (5.4 + (c >= 4 ? 0.9 : 0)) * totalHp
              const cap = (percent(talents.talent, 1) + (c >= 4 ? 0.3 : 0)) * x.BASE_ATK
              const atk = _.min([raw, cap])
              x[Stats.ATK].push({
                name: 'Talent',
                source: 'Self',
                value: atk,
                max: raw >= cap || undefined,
              })

              return x
            },
          ),
        )
      }
    },
  }),
)
