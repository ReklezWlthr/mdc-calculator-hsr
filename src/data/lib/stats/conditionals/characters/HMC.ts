import { StatsObjectKeys } from '../../baseConstant'
import _ from 'lodash'
import { Element, Stats, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { defineKit, hitsFor, percent, unconverted } from '../kit'
import { hmcText } from './text/HMC'

const hit = hitsFor(Element.IMAGINARY)

export default defineKit(
  '8005',
  'Trailblazer',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  hmcText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'backup_dancer',
        text: `Backup Dancer`,
        short: 'Backup Dancer',
        sub: 'Break Effect+, Super Break',
        ...talents.ult,
        show: true,
        default: true,
        duration: 3,
        expireTurnStart: true,
      },
      {
        type: 'toggle',
        id: 'hmc_tech',
        text: `Technique Break Effect Bonus`,
        short: talents.technique.title,
        sub: 'Break Effect+',
        ...talents.technique,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'hmc_c2',
        text: `E2 Energy Regen Bonus`,
        short: talents.c2.title,
        sub: 'E2: Energy Regen+',
        ...talents.c2,
        show: c >= 2,
        default: true,
        duration: 3,
      },
    ],
    teammate: ['backup_dancer', 'hmc_tech'],
    hits: {
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'First Hit', percent(talents.skill), a.a4 ? 20 : 10),
        hit(TalentType.SKILL, `Bounce`, percent(talents.skill), 5),
        hit(
          TalentType.SKILL,
          `Max Single Target DMG`,
          [{ scaling: percent(talents.skill), hits: c >= 6 ? 7 : 5, multiplier: Stats.ATK }],
          (a.a4 ? 20 : 10) + (c >= 6 ? 6 : 4) * 5,
          { sum: true },
        ),
      ],
    },
    buffs: [
      {
        stat: Stats.BE,
        name: 'Technique',
        value: 0.3,
        when: (f) => f.hmc_tech,
        to: 'team',
      },
      {
        stat: Stats.ERR,
        name: 'Eidolon 2',
        value: 0.25,
        when: (f) => f.hmc_c2,
      },
      { stat: Stats.BE, name: 'Ultimate', value: percent(talents.ult), when: (f) => f.backup_dancer, to: 'team' },
      { flag: StatsObjectKeys.SUPER_BREAK, when: (f) => f.backup_dancer },
      {
        stat: StatsObjectKeys.SUPER_BREAK_MULT,
        // the Ascension 2 bonus belongs to this instance only, so it is part of its multiplier
        name: a.a2 ? 'Ultimate + Ascension 2' : 'Ultimate',
        value: (_f, _x, { globalMod }) => 1 + (a.a2 ? 0.7 - 0.1 * _.min([globalMod.enemy_count, 5]) : 0),
        when: (f) => f.backup_dancer,
        to: 'team',
      },
      { flag: StatsObjectKeys.SUPER_BREAK, when: (f) => f.backup_dancer, to: 'others' },
      {
        stat: Stats.BE,
        name: 'Eidolon 4',
        value: (_f, _x, _b, owner) => {
          const be = unconverted(owner, Stats.BE)
          return { value: 0.15 * be, converted: 0.15 * be, base: toPercentage(be), multiplier: 0.15 }
        },
        when: () => c >= 4,
        to: 'others',
        at: 'convert',
        id: 'e4',
        label: "Allies' Break Effect from own Break Effect",
        kind: 'aura',
        // before the Break Effect checks that count it
        weight: -19,
      },
    ],
  }),
)
