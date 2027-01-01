import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { jingYuanText } from './text/JingYuan'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1204',
  'Jing Yuan',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  jingYuanText,
  ({ c, a, level, talents, exToggled }) => {
    const { ult, talent } = level

    return {
      content: [
        {
          type: 'number',
          id: 'jingyuan_talent',
          text: `Lightning-Lord's Hits Per Action`,
          short: 'Lightning-Lord Hits',
          sub: 'Hits Per Action',
          ...talents.talent,
          show: true,
          default: 3,
          min: 3,
          max: exToggled ? 30 : 10,
          unique: true,
        },
        {
          type: 'toggle',
          id: 'jingyuan_a6',
          text: `A6 CRIT Rate Bonus`,
          short: 'CRIT Rate Boost',
          sub: 'CR+',
          ...talents.a6,
          show: a.a6,
          default: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'jingyuan_c2',
          text: `E2 Self DMG Bonus`,
          short: 'Dharma Corpora',
          sub: 'E2: Basic, Skill, Ult DMG+',
          ...talents.c2,
          show: c >= 2,
          default: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'jingyuan_ex',
          text: `Affinitive Eidolon Bonus DMG`,
          short: talents.ex.title,
          sub: 'Affinitive Eidolon: DMG+',
          ...talents.ex,
          show: exToggled,
          default: true,
        },
      ],
      hits: (form) => {
        const vul =
          c >= 6
            ? _.reduce(Array(form.jingyuan_talent || 3), (acc, _c, i) => acc + _.min([i + 1, 3]) * 0.12, 0) /
              (form.jingyuan_talent || 3)
            : 0
        return {
          BASIC_SCALING: [
            hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.45, 0.55] }),
          ],
          SKILL_SCALING: [
            hit(TalentType.SKILL, 'AoE', percent(talents.skill), 10, { sum: true, hitSplit: [0.4, 0.3, 0.3] }),
          ],
          ULT_SCALING: [hit(TalentType.ULT, 'AoE', calcScaling(1.2, 0.08, ult, 'curved'), 20, { sum: true })],
          TALENT_SCALING: [
            hit(TalentType.TALENT, 'Bounce Main Per Hit', calcScaling(0.33, 0.033, talent, 'curved'), 5, {
              property: TalentProperty.FUA,
              cd: form.jingyuan_talent >= 6 && a.a2 ? 0.25 : 0,
              vul,
              summon: true,
            }),
            hit(TalentType.TALENT, 'Bounce Adjacent Per Hit', calcScaling(0.33, 0.033, talent, 'curved'), 0, {
              multiplier: c >= 1 ? 0.5 : 0.25,
              property: TalentProperty.FUA,
              cd: form.jingyuan_talent >= 6 && a.a2 ? 0.25 : 0,
              vul,
              summon: true,
            }),
            hit(
              TalentType.TALENT,
              'Total Single Target',
              [
                {
                  scaling: calcScaling(0.33, 0.033, talent, 'curved'),
                  hits: form.jingyuan_talent || 3,
                  multiplier: Stats.ATK,
                },
              ],
              5 * form.jingyuan_talent,
              {
                property: TalentProperty.FUA,
                cd: form.jingyuan_talent >= 6 && a.a2 ? 0.25 : 0,
                vul,
                sum: true,
                summon: true,
                hitSplit: Array(form.jingyuan_talent || 3).fill(1 / (form.jingyuan_talent || 3)),
              },
            ),
            hit(
              TalentType.TALENT,
              'Total Adjacent',
              [
                {
                  scaling: calcScaling(0.33, 0.033, talent, 'curved'),
                  hits: form.jingyuan_talent || 3,
                  multiplier: Stats.ATK,
                },
              ],
              0,
              {
                multiplier: c >= 1 ? 0.5 : 0.25,
                property: TalentProperty.FUA,
                cd: form.jingyuan_talent >= 6 && a.a2 ? 0.25 : 0,
                vul,
                summon: true,
                hitSplit: Array(form.jingyuan_talent || 3).fill(1 / (form.jingyuan_talent || 3)),
              },
            ),
          ],
        }
      },
      buffs: [
        {
          stat: Stats.ALL_DMG,
          name: 'Affinitive Eidolon',
          value: 2.4,
          when: (f) => f.jingyuan_ex,
        },
        {
          stat: Stats.CRIT_RATE,
          name: 'Ascension 6 Passive',
          value: 0.1,
          when: (f) => f.jingyuan_a6,
        },
        {
          stat: StatsObjectKeys.BASIC_DMG,
          name: 'Eidolon 2',
          value: 0.2,
          when: (f) => f.jingyuan_c2,
        },
        {
          stat: StatsObjectKeys.SKILL_DMG,
          name: 'Eidolon 2',
          value: 0.2,
          when: (f) => f.jingyuan_c2,
        },
        {
          stat: StatsObjectKeys.ULT_DMG,
          name: 'Eidolon 2',
          value: 0.2,
          when: (f) => f.jingyuan_c2,
        },
      ],
    }
  },
)
