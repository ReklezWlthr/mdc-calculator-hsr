import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const lingshaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Votive Incense`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Lingsha's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Smoke and Splendor',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Lingsha's ATK to all enemies. At the same time, restores HP equal to {{1}}% of Lingsha's ATK plus {{2}} for all allies. <b>Fuyuan</b>'s action advances by <span class="text-desc">20%</span>.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: Changes this ability's DMG to Lingsha's {{3}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [
        { base: 40, growth: 4, style: 'curved' },
        { base: 10, growth: 0.5, style: 'heal' },
        { base: 125, growth: 75, style: 'flat' },
        { base: 60, growth: 6, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Dripping Mistscape`,
      content: `Inflicts <b class="text-red">Befog</b> on all enemies. While in <b class="text-red">Befog</b>, Break DMG taken by targets increases by {{0}}%, lasting for <span class="text-desc">2</span> turn(s).
      <br />Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{1}}% of Lingsha's ATK to all enemies. At the same time, restores HP equal to {{2}}% of Lingsha's ATK plus {{3}} for all allies. <b>Fuyuan</b>'s <u>action advances</u> by <span class="text-desc">100%</span>.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: When using Ultimate, increases all allies' Break Effect by {{4}}%, lasting for <span class="text-desc">3</span> turn(s). Changes this ability's DMG to Lingsha's {{5}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [
        { base: 15, growth: 1, style: 'curved' },
        { base: 75, growth: 7.5, style: 'curved' },
        { base: 8, growth: 0.5, style: 'heal' },
        { base: 120, growth: 72, style: 'flat' },
        { base: 24, growth: 1.6, style: 'curved' },
        { base: 100, growth: 10, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Mistdance Manifest`,
      content: `When using Skill, summons <b>Fuyuan</b>, with an initial SPD of <span class="text-desc">90</span> and an initial action count of <span class="text-desc">3</span>.
        <br />When taking action, <b>Fuyuan</b> launches <u>Follow-Up ATK</u>, dealing <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Lingsha's ATK to all enemies. Additionally deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Lingsha's ATK to one random enemy, and this DMG prioritizes targets that have both Toughness greater than <span class="text-desc">0</span> and <b class="text-hsr-fire">Fire</b> Weakness. Dispels <span class="text-desc">1</span> debuff(s) from all allies and restores HP equal to {{1}}% of Lingsha's ATK plus {{2}}.
        <br /><b>Fuyuan</b>'s action count can accumulate up to <span class="text-desc">5</span>. When the action count reaches <span class="text-desc">0</span> or when Lingsha is knocked down, <b>Fuyuan</b> disappears.
        <br />While <b>Fuyuan</b> is on the field, using Skill can increase <b>Fuyuan</b>'s action count by <span class="text-desc">3</span>.
        <br /><b class="text-violet-400">Finality: Contra-Break</b>: Changes this ability's DMG to deal {{3}}% of Lingsha's <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> to all enemies, and additionally deals {{3}}% of Lingsha's <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> to one random enemy.`,
      value: [
        { base: 37.5, growth: 3.75, style: 'curved' },
        { base: 8, growth: 0.5, style: 'heal' },
        { base: 120, growth: 72, style: 'flat' },
        { base: 50, growth: 5, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.AOE,
    },
    talent_alt: {
      trace: 'Talent - Finality',
      title: `Coda Amplification: Censer-Sealed Malady`,
      content: `During <b class="text-finality">Finality Chorus</b>, Lingsha enters the <b class="text-violet-400">Finality: Contra-Break</b> state, and Break DMG dealt by this unit is upgraded to <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Wisps of Aurora',
      content: `After using Technique, immediately summons <b>Fuyuan</b> at the start of the next battle and inflicts <b class="text-red">Befog</b> on all enemies, lasting for <span class="text-desc">2</span> turn(s).`,
      tag: AbilityTag.SUPPORT,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Vermilion Waft`,
      content: `Increases this unit's ATK or Outgoing Healing by an amount equal to <span class="text-desc">25%</span>/<span class="text-desc">10%</span> of Break Effect, up to a maximum increase of <span class="text-desc">50%</span>/<span class="text-desc">20%</span> respectively.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Sylvan Smoke`,
      content: `When using Basic ATK, additionally regenerates <span class="text-desc">10</span> Energy.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: While <b>Fuyuan</b> is on the field, the ally target that launched an attack and the ally target with the lowest HP percentage restore HP equal to <span class="text-desc">4%</span> of Lingsha's ATK plus <span class="text-desc">120</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Ember's Echo`,
      content: `While <b>Fuyuan</b> is on the field, Lingsha's CRIT Rate/CRIT DMG increases by <span class="text-desc">50%</span>/<span class="text-desc">100%</span>. When any ally character takes DMG or consumes HP, if a character in the team has their current HP percentage lower than or equal to <span class="text-desc">60%</span>, <b>Fuyuan</b> will immediately launch the Talent's <u>Follow-Up ATK</u> against enemies. This does not consume <b>Fuyuan</b>'s action count. This effect can trigger again after <span class="text-desc">2</span> turn(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Bloom on Vileward Bouquet`,
      content: `Lingsha's Weakness Break Efficiency increases by <span class="text-desc">50%</span>. When an enemy unit's Weakness is Broken, reduces their DEF by <span class="text-desc">20%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Leisure in Carmine Smokeveil`,
      content: `When using Ultimate, all allies' Break DMG increases by <span class="text-desc">20%</span>, lasting for <span class="text-desc">3</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Shine of Floral Wick`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Redolence from Canopied Banquet`,
      content: `When <b>Fuyuan</b> takes action, restores HP equal to <span class="text-desc">40%</span> of Lingsha's ATK for the ally target whose current HP is the lowest.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Poise Atop Twists and Turns`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Arcadia Under Deep Seclusion`,
      content: `While <b>Fuyuan</b> is on the field, reduces all enemies' All-Type RES by <span class="text-desc">20%</span>. When <b>Fuyuan</b> attacks, additionally deals <span class="text-desc">4</span> instance(s) of DMG, with each instance dealing <b class="text-hsr-fire">Fire DMG</b> equal to <span class="text-desc">50%</span> of Lingsha's ATK and <span class="text-desc">5</span> Toughness Reduction to one random enemy. This prioritizes targets with both Toughness greater than <span class="text-desc">0</span> and <b class="text-hsr-fire">Fire</b> Weakness.`,
    },
  }
}
