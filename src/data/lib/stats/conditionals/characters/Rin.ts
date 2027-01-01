import { splitParts } from '@src/core/utils/split_parts'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { IScaling } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { rinText } from './text/Rin'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1508',
  'Rin Tohsaka',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  rinText,
  ({ c, a, level, talents, team }) => {
    const { skill } = level

    return {
      content: [
        {
          type: 'number',
          id: 'rin_gem',
          unique: true,
          text: `Gem Energy`,
          short: 'Gem Energy',
          sub: 'Amount: Skill hits+',
          ...talents.skill_alt,
          show: true,
          default: 30,
          min: 0,
        },
        {
          type: 'number',
          id: 'rin_sp',
          text: `Current Skill Point`,
          short: 'Skill Points',
          sub: 'Current SP: Skill hits+',
          ...talents.skill_alt,
          show: true,
          default: 3,
          min: 0,
        },
        {
          type: 'toggle',
          id: 'rin_ult',
          text: `Ult Vulnerability`,
          short: talents.ult.title,
          sub: 'Vulnerability+',
          ...talents.ult,
          show: true,
          default: true,
          duration: 3,
          debuff: true,
        },
        {
          type: 'toggle',
          id: 'rin_talent',
          text: `Talent CRIT DMG`,
          short: talents.talent.title,
          sub: 'CDMG+',
          ...splitParts(talents.talent)[0],
          show: c < 4,
          default: true,
          duration: 2,
        },
        {
          type: 'number',
          id: 'rin_talent',
          text: `Talent CRIT DMG`,
          short: talents.talent.title,
          sub: 'Stacks: CDMG+',
          ...splitParts(talents.talent)[0],
          show: c >= 4,
          default: 2,
          min: 0,
          max: 2,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'rin_a4',
          text: `A4 SPD Bonus`,
          short: talents.a4.title,
          sub: 'SPD+',
          ...talents.a4,
          show: a.a4,
          default: true,
          duration: 3,
        },
      ],
      teammate: ['rin_ult'],
      ally: [
        {
          type: 'toggle',
          id: 'rin_talent_ally',
          text: `Rin's Talent CRIT DMG`,
          short: talents.talent.title,
          sub: 'Ally: CDMG+',
          ...splitParts(talents.talent)[0],
          show: true,
          default: true,
          duration: 2,
        },
      ],
      hits: (form) => {
        const totalHits = _.min([_.floor((form.rin_gem + _.max([form.rin_sp - 2, 0]) * 2) / 3), 33])
        return {
          SKILL_SCALING:
            form.rin_gem >= 15 || form.rin_sp >= 7
              ? [
                  hit(
                    TalentType.SKILL,
                    'Total Single Target DMG',
                    [{ scaling: percent(talents.skill_alt), hits: totalHits + 1, multiplier: Stats.ATK }],
                    20 + 2 * totalHits,
                    { sum: true, spendsSp: form.rin_sp > 2 },
                  ),
                  hit(TalentType.SKILL, 'AoE', percent(talents.skill_alt), 20, { hitSplit: [0.25, 0.25, 0.25, 0.25] }),
                  hit(TalentType.SKILL, 'Bounce', percent(talents.skill_alt), 2),
                ]
              : [hit(TalentType.SKILL, 'Single Target', calcScaling(0.9, 0.09, skill, 'curved'), 20, { sum: true })],

          BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
          ULT_SCALING: [
            hit(TalentType.ULT, 'Main', percent(talents.ult), 30, { sum: true }),
            hit(TalentType.ULT, 'Others', percent(talents.ult, 1), 20),
          ],
        }
      },
      buffs: [
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Ultimate`,
          value: percent(talents.ult, 2),
          when: (f) => f.rin_ult,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Talent`,
          value: (f) => percent(talents.talent) * f.rin_talent,
          when: (f) => f.rin_talent,
        },
        {
          stat: Stats.P_ATK,
          name: `Ascension 2 Passive`,
          value: 1.5,
          when: () => a.a2,
        },
        {
          stat: StatsObjectKeys.QUANTUM_RES_PEN,
          name: `Ascension 2 Passive`,
          value: 0.15,
          when: () => a.a2,
        },
        {
          stat: Stats.P_SPD,
          name: `Ascension 4 Passive`,
          value: 0.2,
          when: (f) => f.rin_a4,
        },
        {
          stat: StatsObjectKeys.SKILL_DMG,
          name: `Eidolon 2`,
          value: 0.3,
          when: () => c >= 2,
        },
        {
          stat: StatsObjectKeys.SKILL_MULT,
          original: true,
          name: `Eisolon 2`,
          value: 0.3,
          when: () => c >= 2,
          to: 'team',
        },
        {
          stat: Stats.P_SPD,
          name: `Eidolon 4`,
          value: 0.1,
          when: (f) => f.rin_c4,
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Eidolon 6`,
          value: 0.2,
          when: () => c >= 6,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Talent`,
          value: percent(talents.talent),
          when: (f) => f.rin_talent_ally,
          to: 'ally',
        },
        { flag: StatsObjectKeys.SKILL_ALT, set: (f) => f.rin_gem >= 15 || f.rin_sp >= 7, when: () => true },
      ],
      shared: (base, _1, aForm, _3, own) => {
        if (base.ID === '1015') {
          const rinIndex = _.findIndex(team, (item) => item?.cId === own.ID)
          const archerIndex = _.findIndex(team, (item) => item?.cId === base.ID)

          const joint: IScaling[] = [
            hit(TalentType.TALENT, 'Rin Joint AoE DMG', percent(talents.talent, 1), 20, {
              property: TalentProperty.FUA,
              joint: 'Rin',
              overrideIndex: rinIndex,
              hitSplit: [0.2, 0.2, 0.2, 0.2, 0.2],
            }),
            hit(TalentType.TALENT, 'Archer Joint AoE DMG', percent(talents.talent, 1), 20, {
              property: TalentProperty.FUA,
              joint: 'Rin',
              overrideIndex: archerIndex,
              hitSplit: [0.25, 0.25, 0.25, 0.25],
            }),
          ]
          base.TALENT_SCALING.push(...joint)
          own.TALENT_SCALING.push(..._.map(joint, (j) => ({ ...j, joint: 'Archer', sum: true })))

          if (a.a2) {
            base[Stats.P_ATK].push({
              name: `Ascension 2 Passive`,
              source: 'Rin Tohsaka',
              value: 1.5,
            })
            base.QUANTUM_RES_PEN.push({
              name: `Ascension 2 Passive`,
              source: 'Rin Tohsaka',
              value: 0.15,
            })
          }
        }
      },
    }
  },
)
