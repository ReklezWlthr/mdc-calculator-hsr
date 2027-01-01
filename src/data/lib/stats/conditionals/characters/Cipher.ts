import { effect, output, THRESHOLD_WEIGHT } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { cipherText } from './text/Cipher'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1406',
  'Cipher',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  cipherText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'cipher_patron',
        text: `Target is the Patron`,
        short: 'Patron',
        sub: 'Follow-up ATK and full tally',
        ...talents.talent,
        show: true,
        default: true,
        debuff: true,
      },
      {
        type: 'number',
        id: 'recorded_dmg',
        text: `Patron's Recorded DMG`,
        short: 'Recorded DMG',
        sub: 'Recorded DMG: True DMG',
        ...talents.talent,
        show: true,
        default: 100000,
        min: 0,
        debuff: true,
      },
      {
        type: 'number',
        id: 'ult_hit',
        text: `Ult True DMG Split`,
        short: 'True DMG Targets',
        sub: 'True DMG split targets',
        ...talents.ult,
        show: true,
        default: 3,
        min: 1,
        max: 3,
        unique: true,
      },
      {
        type: 'toggle',
        id: 'cipher_skill_weaken',
        text: `Skill Weaken`,
        short: 'Weaken',
        sub: 'Enemy Weakened',
        ...talents.skill,
        show: true,
        default: true,
        debuff: true,
        chance: { base: 1.2, fixed: false },
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'cipher_skill_atk',
        text: `Skill ATK Bonus`,
        short: talents.skill.title,
        sub: 'ATK+',
        ...talents.skill,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'cipher_c2',
        text: `E2 Vulnerability`,
        short: talents.c2.title,
        sub: 'E2: Vulnerability+',
        ...talents.c2,
        show: c >= 2,
        default: true,
        debuff: true,
        duration: 2,
        chance: { base: 1.2, fixed: false },
      },
      {
        type: 'toggle',
        id: 'cipher_c1',
        text: `E1 ATK Bonus`,
        short: talents.c1.title,
        sub: 'E1: ATK+',
        ...talents.c1,
        show: c >= 1,
        default: true,
        duration: 2,
      },
    ],
    teammate: ['cipher_patron', 'cipher_skill_weaken', 'cipher_c2'],
    hits: (form) => {
      const mainMulti = 0.75 / form.ult_hit
      return {
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Main Target', percent(talents.skill, 2), 20, {
            sum: true,
            chance: { base: 1.2, fixed: false },
            hitSplit: [0.1, 0.1, 0.1, 0.1, 0.1, 0.5],
          }),
          hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 3), 10, {
            chance: { base: 1.2, fixed: false },
            hitSplit: [0.1, 0.1, 0.1, 0.1, 0.1, 0.5],
          }),
        ],
        ULT_SCALING: [
          hit(
            TalentType.ULT,
            'Main Target',
            [
              { scaling: percent(talents.ult), multiplier: Stats.ATK },
              { scaling: percent(talents.ult, 1), multiplier: Stats.ATK },
            ],
            30,
            { sum: true, hitSplit: [0.75, 0.25] },
          ),
          hit(TalentType.ULT, 'Adjacent', percent(talents.ult, 1), 20, { sum: false }),
          ...(form.recorded_dmg
            ? [
                hit(TalentType.NONE, 'Main Target - True DMG', [], 0, {
                  flat: form.recorded_dmg,
                  multiplier: 0.25 + mainMulti,
                  element: Element.NONE,
                  property: TalentProperty.TRUE,
                  sum: true,
                  trueRaw: true,
                }),
              ]
            : []),
          ...(form.recorded_dmg && form.ult_hit > 1
            ? [
                hit(TalentType.NONE, 'Adjacent - True DMG', [], 0, {
                  flat: form.recorded_dmg,
                  multiplier: 0.75 / form.ult_hit,
                  element: Element.NONE,
                  property: TalentProperty.TRUE,
                  sum: false,
                  trueRaw: true,
                }),
              ]
            : []),
        ],
        // her follow-up attack only ever goes at the Patron
        TALENT_SCALING:
          form.cipher_patron === false
            ? []
            : [
                hit(TalentType.TALENT, 'Single Target', percent(talents.talent), 20, {
                  property: TalentProperty.FUA,
                  sum: true,
                  bonus: c >= 6 ? 3.5 : 0,
                  cd: a.a6 ? 1 : 0,
                  hitSplit: [0.2, 0.1, 0.1, 0.6],
                }),
              ],
        TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 1, 0, { sum: true })],
      }
    },
    buffs: [
      {
        stat: StatsObjectKeys.WEAKEN,
        name: 'Skill',
        value: percent(talents.skill),
        when: (f) => f.cipher_skill_weaken,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.P_ATK,
        name: 'Skill',
        value: percent(talents.skill, 1),
        when: (f) => f.cipher_skill_atk,
      },
      {
        stat: StatsObjectKeys.VULNERABILITY,
        name: 'Ascension 6 Passive',
        value: 0.4,
        when: () => a.a6,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.VULNERABILITY,
        name: 'Eidolon 2',
        value: 0.3,
        when: (f) => f.cipher_c2,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.P_ATK,
        name: 'Eidolon 2',
        value: 0.8,
        when: (f) => f.cipher_c1,
      },
    ],
    post: (base, form, _2, team) => {
      if (a.a2) {
        const meta = {
          id: '1406:kit:a2',
          label: 'CRIT Rate from SPD',
          source: 'Ascension 2 Passive',
          kind: 'threshold' as const,
        }
        base.CALLBACK.push(
          effect({ ...meta, weight: THRESHOLD_WEIGHT }, (x) => {
            const spd = x.getSpd()
            if (spd >= 140)
              x[Stats.CRIT_RATE].push({
                name: 'Ascension 2 Passive',
                source: 'Cipher',
                value: spd >= 170 ? 0.5 : 0.25,
              })
            return x
          }),
        )
      }
      if (form.cipher_patron !== false && c >= 4) {
        _.forEach(team, (f, i) => {
          if (f) {
            f.CALLBACK.push(
              output((x) => {
                _.forEach(
                  [x.BASIC_SCALING, x.SKILL_SCALING, x.ULT_SCALING, x.TALENT_SCALING, x.MEMO_SKILL_SCALING],
                  (s) => {
                    const add = hit(TalentType.NONE, `Cipher E4's Additional DMG`, 0.5, 0, {
                      property: TalentProperty.ADD,
                      overrideIndex: index,
                      sum: true,
                    })
                    if (
                      _.some(s, (ss) =>
                        _.includes([TalentProperty.NORMAL, TalentProperty.FUA, TalentProperty.ELATION], ss.property),
                      )
                    ) {
                      s.push(add)
                    }
                    if (_.some(s, (ss) => ss.property === TalentProperty.SERVANT)) {
                      s.push({
                        ...add,
                        name: add.name + ` (${x.SUMMON_STATS?.NAME})`,
                      })
                    }
                  },
                )
                return x
              }),
            )
          }
        })
      }
    },
  }),
)
