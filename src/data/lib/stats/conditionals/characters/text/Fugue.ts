import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const fugueText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Radiant Streak`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of the Fugue's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 20,
      trace: 'Enhanced Basic ATK',
      title: `Fiery Caress`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of the Fugue's ATK to one designated enemy and <b class="text-hsr-fire">Fire DMG</b> equal to {{1}}% of Fugue's ATK to adjacent targets.`,
      value: [
        { base: 50, growth: 10, style: 'linear' },
        { base: 25, growth: 5, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Virtue Beckons Bliss`,
      content: `Grants one designated ally <b class="text-red">Foxian Prayer</b>. Enters the <b class="text-hsr-fire">Torrid Scorch</b> state, lasting for <span class="text-desc">3</span> turn(s). The duration reduces by <span class="text-desc">1</span> at the start of Fugue's every turn. <b class="text-red">Foxian Prayer</b> only takes effect on the most recent target of Fugue's Skill.
      <br />The ally target with <b class="text-red">Foxian Prayer</b> increases their Break Effect by {{0}}% and can also reduce Toughness even when attacking enemies that don't have the corresponding Weakness Type, with the effect equivalent to <span class="text-desc">50%</span> of the original Toughness Reduction value. This cannot stack with other Toughness Reduction effects that also ignore Weakness Type.
      <br />While in the <b class="text-hsr-fire">Torrid Scorch</b> state, Fugue enhances her Basic ATK. Every time an ally target with <b class="text-red">Foxian Prayer</b> attacks, Fugue has a <span class="text-desc">100%</span> <u>base chance</u> to reduce the attacked enemy target's DEF by {{1}}%, lasting for <span class="text-desc">2</span> turn(s).`,
      value: [
        { base: 15, growth: 1.5, style: 'curved' },
        { base: 8, growth: 1, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Solar Splendor Shines Upon All`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Fugue's ATK to all enemies. This attack ignores Weakness Type to reduce all enemies' Toughness. And when breaking Weakness, triggers the <b class="text-hsr-fire">Fire</b> Weakness Break effect.`,
      value: [{ base: 100, growth: 10, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Fortune Follows Where Virtue Spreads`,
      content: `While Fugue is on the field, enemy targets will get additionally afflicted with <b class="text-violet-300">Cloudflame Luster</b>, equal to <span class="text-desc">40%</span> of their Max Toughness. When the initial Toughness is reduced to <span class="text-desc">0</span>, <b class="text-violet-300">Cloudflame Luster</b> can be further reduced. When <b class="text-violet-300">Cloudflame Luster</b> is reduced to <span class="text-desc">0</span>, the enemy will receive Weakness Break DMG again.
      <br />While Fugue is on the field and after allies attack Weakness Broken enemy targets, converts the Toughness Reduction of this attack into <span class="text-desc">1</span> instance of {{0}}% Super Break DMG.`,
      value: [{ base: 50, growth: 5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.AOE,
    },
    technique: {
      trace: 'Technique',
      title: `Percipient Shine`,
      content: `After using Technique, inflicts Daze on enemies within a certain area, lasting for <span class="text-desc">10</span> second(s). While Dazed, enemies will not actively attack ally targets.
      <br />After entering battle via actively attacking Dazed enemies, Fugue's <u>Action Advances</u> by <span class="text-desc">40%</span>, with a <span class="text-desc">100%</span> <u>base chance</u> to inflict each enemy target with the same DEF Reduction state as that applied by Fugue's Skill, lasting for <span class="text-desc">2</span> turn(s).`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Verdantia Renaissance`,
      content: `After ally targets break weakness, additionally delays the action of the enemy target by <span class="text-desc">15%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Sylvan Enigma`,
      content: `Increases this unit's Break Effect by <span class="text-desc">30%</span>. After using Skill for the first time, immediately recovers <span class="text-desc">1</span> Skill Point(s).`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Phecda Primordia`,
      content: `When an enemy target's Weakness gets broken, increases teammates' (i.e., excluding this unit) Break Effect by <span class="text-desc">6%</span>. If Fugue's Break Effect is <span class="text-desc">220%</span> or higher, the Break Effect increase is boosted by an additional <span class="text-desc">12%</span>, lasting for <span class="text-desc">2</span> turn(s). This effect can stack up to <span class="text-desc">2</span> time(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Earthbound I Was, Cloudward I Be`,
      content: `Ally target with <b class="text-red">Foxian Prayer</b> increases their Weakness Break Efficiency by <span class="text-desc">50%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Beatitude Dawns for the Worthy`,
      content: `When an enemy target's Weakness gets broken, Fugue regenerates <span class="text-desc">3</span> Energy. After using Ultimate, advances the action of all allies by <span class="text-desc">24%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Verity Weaves Thoughts to Blade`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Bereft of Form, Which Name to Bear`,
      content: `Ally target with <b class="text-red">Foxian Prayer</b> increases their Break DMG dealt by <span class="text-desc">20%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Colored Cloud Rains Fortune`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Clairvoyance of Boom and Doom`,
      content: `Fugue's Weakness Break Efficiency increases by <span class="text-desc">50%</span>. While Fugue is in the <b class="text-hsr-fire">Torrid Scorch</b> state, <b class="text-red">Foxian Prayer</b> takes effect for all allies.`,
    },
  }
}
