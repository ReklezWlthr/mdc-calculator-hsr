import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const claraText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'I Want to Help',
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Clara's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Svarog Watches Over You',
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Clara's ATK to all enemies, and additionally deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Clara's ATK to enemies marked by Svarog with a <b class="text-red">Mark of Counter</b>.
      <br />All <b class="text-red">Marks of Counter</b> will be removed after this Skill is used.`,
      value: [{ base: 60, growth: 6, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Promise, Not Command`,
      content: `After Clara uses Ultimate, DMG dealt to her is reduced by an extra {{0}}%, and she has greatly increased chances of being attacked by enemies for <span class="text-desc">2</span> turn(s).
      <br />In addition, Svarog's <u>Counter</u> is enhanced. When an ally is attacked, Svarog immediately launches a <u>Counter</u>, and its DMG multiplier against the enemy increases by {{1}}%. Enemies adjacent to it take <span class="text-desc">50%</span> of the DMG dealt to the primary target enemy. Enhanced <u>Counter(s)</u> can take effect <span class="text-desc">2</span> time(s).`,
      value: [
        { base: 15, growth: 1, style: 'curved' },
        { base: 96, growth: 6.4, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ENHANCE,
    },
    talent: {
      energy: 5,
      trace: 'Talent',
      title: `Because We're Family`,
      content: `Under the protection of Svarog, DMG taken by Clara when hit by enemy attacks is reduced by <span class="text-desc">10%</span>. Svarog will mark enemies who attack Clara with his <b class="text-red">Mark of Counter</b> and retaliate with a <u>Counter</u>, dealing <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Clara's ATK.`,
      value: [{ base: 80, growth: 8, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ST,
    },
    technique: {
      trace: 'Technique',
      title: 'A Small Price for Victory',
      content: `Immediately attacks the enemy. Upon entering battle, the chance Clara will be attacked by enemies increases for <span class="text-desc">2</span> turn(s).`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Kinship`,
      content: `When attacked, this unit has a <span class="text-desc">35%</span> <u>fixed chance</u> to dispel <span class="text-desc">1</span> debuff placed on them.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Under Protection`,
      content: `Increases the chance to resist Crowd Control debuffs by <span class="text-desc">35%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Revenge`,
      content: `Increases DMG dealt by Svarog's <u>Counter</u> by <span class="text-desc">30%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `A Tall Figure`,
      content: `Using Skill will not remove <b class="text-red">Marks of Counter</b> on the enemy.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `A Tight Embrace`,
      content: `After using the Ultimate, ATK increases by <span class="text-desc">30%</span> for <span class="text-desc">2</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Cold Steel Armor`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Family's Warmth`,
      content: `After Clara is hit, the DMG taken by Clara is reduced by <span class="text-desc">30%</span>. This effect lasts until the start of her next turn.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `A Small Promise`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Long Company`,
      content: `After other allies are attacked, Svarog also has a <span class="text-desc">50%</span> <u>fixed chance</u> to trigger a <u>Counter</u> on the attacker and mark them with a <b class="text-red">Mark of Counter</b>. When using Ultimate, the number of Enhanced <u>Counters</u> increases by <span class="text-desc">1</span>.`,
    },
  }
}
