import _ from 'lodash'
import { Element, Stats, TalentType } from '@src/domain/constant'
import { defineKit, hitsFor, percent } from '../kit'
import { hanyaText } from './text/Hanya'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1215',
  'Hanya',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  hanyaText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'hanya_talent',
        text: `Burden`,
        short: 'Sanction',
        sub: 'DMG+',
        ...talents.talent,
        show: true,
        default: false,
        duration: 2,
        unique: true,
      },
      {
        type: 'toggle',
        id: 'hanya_ult',
        text: `Hanya's Ult Bonus`,
        short: 'Edict',
        sub: 'SPD+, ATK+',
        ...talents.ult,
        show: true,
        default: false,
        duration: c >= 4 ? 3 : 2,
      },
      {
        type: 'toggle',
        id: 'hanya_a2',
        text: `Burden Trigger ATK Bonus`,
        short: talents.a2.title,
        sub: 'ATK+',
        ...talents.a2,
        show: a.a2,
        default: false,
        duration: 1,
      },
      {
        type: 'toggle',
        id: 'hanya_c2',
        text: `E2 SPD Bonus`,
        short: talents.c2.title,
        sub: 'E2: SPD+',
        ...talents.c2,
        show: c >= 2,
        default: true,
        duration: 1,
      },
    ],
    ally: ['hanya_talent', 'hanya_ult', 'hanya_a2'],
    hits: {
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      SKILL_SCALING: [hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, { sum: true })],
    },
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: 'Burden',
        value: percent(talents.talent) + (c >= 6 ? 0.1 : 0),
        when: (f) => f.hanya_talent,
        to: 'ally',
      },
      {
        stat: Stats.P_ATK,
        name: 'Ultimate',
        value: percent(talents.ult, 1),
        when: (f) => f.hanya_ult,
        to: 'ally',
      },
      {
        stat: Stats.P_ATK,
        name: 'Ascension 1 Passive',
        value: 0.1,
        when: (f) => f.hanya_a2,
        to: 'ally',
      },
      {
        stat: Stats.P_SPD,
        name: 'Eidolon 2',
        value: 0.2,
        when: (f) => f.hanya_c2,
      },
      {
        stat: Stats.SPD,
        name: 'Ultimate',
        value: (_f, _x, _b, owner) => ({
          value: percent(talents.ult) * owner.getSpd(),
          base: owner.getSpd(),
          multiplier: percent(talents.ult),
        }),
        when: (f, x) => f.hanya_ult && !x.SPD_LOCKED,
        to: 'ally',
        at: 'convert',
        id: 'ult',
        label: "Ally's SPD from own SPD",
        kind: 'snapshot',
        // ahead of the SPD thresholds
        weight: -30,
      },
    ],
  }),
)
