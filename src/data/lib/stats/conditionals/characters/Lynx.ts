import { StatsObjectKeys } from '../../baseConstant'
import _ from 'lodash'
import { Element, PathType, Stats, TalentType } from '@src/domain/constant'
import { defineKit, flat, percent, hitsFor, heal } from '../kit'
import { lynxText } from './text/Lynx'

const hit = hitsFor(Element.QUANTUM, Stats.HP)

export default defineKit(
  '1110',
  'Lynx',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  lynxText,
  ({ c, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'survival_response',
        text: `Survival Response`,
        short: 'Survival Response',
        sub: 'Max HP+, Aggro+',
        ...talents.skill,
        show: true,
        default: false,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'lynx_c1',
        text: `Target Ally HP <= 50%`,
        short: talents.c1.title,
        sub: 'E1, Ally HP ≤50%: Healing+',
        ...talents.c1,
        show: c >= 1,
        default: true,
      },
    ],
    ally: ['survival_response'],
    hits: {
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      SKILL_SCALING: [
        heal('Healing', [{ scaling: percent(talents.skill, 2), multiplier: Stats.HP }], {
          flat: flat(talents.skill, 3),
          sum: true,
        }),
      ],
      ULT_SCALING: [
        heal('Healing', [{ scaling: percent(talents.ult), multiplier: Stats.HP }], {
          flat: flat(talents.ult, 1),
          sum: true,
        }),
      ],
      TALENT_SCALING: [
        heal('Healing Over Time', [{ scaling: percent(talents.talent), multiplier: Stats.HP }], {
          flat: flat(talents.talent, 1),
          sum: true,
        }),
        heal('Survival Response Healing Over Time', [{ scaling: percent(talents.talent, 2), multiplier: Stats.HP }], {
          flat: flat(talents.talent, 3),
        }),
      ],
    },
    buffs: [
      {
        stat: Stats.HEAL,
        name: 'Eidolon 1',
        value: 0.2,
        when: (f) => f.lynx_c1,
      },
      {
        stat: StatsObjectKeys.AGGRO,
        name: 'Skill',
        value: 5,
        when: (f, x) => f.survival_response && _.includes([PathType.DESTRUCTION, PathType.PRESERVATION], x.PATH),
        to: 'ally',
      },
      {
        stat: StatsObjectKeys.X_HP,
        name: 'Skill',
        value: (_f, _x, _b, owner) => {
          const multiplier = percent(talents.skill) + (c >= 6 ? 0.06 : 0)
          return { value: multiplier * owner.getHP(true), base: owner.getHP(true), multiplier }
        },
        when: (f) => f.survival_response,
        to: 'ally',
        at: 'convert',
        id: 'skill',
        label: c >= 4 ? 'Ally Max HP and ATK from own Max HP' : 'Ally Max HP from own Max HP',
        source: c >= 4 ? 'Skill, Eidolon 4' : 'Skill',
        kind: 'snapshot',
        weight: -20,
      },
      {
        stat: Stats.HP,
        name: 'Skill',
        value: () => ({ value: flat(talents.skill, 1), flat: flat(talents.skill, 1) }),
        when: (f) => f.survival_response,
        to: 'ally',
        // after the X_HP above, so it stays out of that amount
        at: 'convert',
        id: 'skill',
        kind: 'snapshot',
        weight: -20,
      },
      {
        stat: Stats.ATK,
        name: 'Eidolon 4',
        // HP into ATK, so it counts all of Lynx's Max HP, including Lynx's own Skill and Fu Xuan's
        value: (_f, _x, _b, owner) => ({ value: 0.03 * owner.getHP(), base: owner.getHP(), multiplier: 0.03 }),
        when: (f) => f.survival_response && c >= 4,
        to: 'ally',
        at: 'convert',
        id: 'skill',
        kind: 'snapshot',
        weight: -20,
      },
      {
        stat: Stats.E_RES,
        name: 'Eidolon 6',
        value: 0.3,
        when: (f) => f.survival_response && c >= 6,
        to: 'ally',
        at: 'post',
      },
    ],
  }),
)
