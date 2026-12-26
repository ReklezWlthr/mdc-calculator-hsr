import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const mBladeText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'A Broken Blade Still Slays',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Mortenax Blade's Max HP to one designated enemy, and causes the target to enter the Taunt state for <span class="text-desc">1</span> turn.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      image: 'SkillIcon_1507_Normal.png',
    },
    normal_alt: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'A Tempered Blade Severs Souls',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Mortenax Blade's Max HP to one designated enemy, and causes the target to enter the Taunt state for <span class="text-desc">1</span> turn.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      image: 'SkillIcon_1507_Normal02.png',
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `A Rain of Blades Seals Fate`,
      content: `Consumes HP equal to <span class="text-desc">10%</span> of Mortenax Blade's Max HP and deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Mortenax Blade's Max HP to all enemies, and additionally deals <span class="text-desc">4</span> instance(s) of DMG, with each instance dealing <b class="text-hsr-fire">Fire DMG</b> equal to {{1}}% of Mortenax Blade's Max HP to one random enemy.
      <br />If the current HP is insufficient, Mortenax Blade's current HP will be reduced to <span class="text-desc">1</span> when he uses Skill.
      <br />While not in the <b class="text-orange-400">Infinite Fury</b> state or when the current HP is <span class="text-desc">1</span> or lower, Mortenax Blade cannot use his Skill.
      <br />Using Skill does not consume Skill Points.`,
      value: [
        { base: 36, growth: 3.6, style: 'curved' },
        { base: 12, growth: 1.2, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
      image: 'SkillIcon_1507_BP.png',
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Fornax Ex Corpore',
      content: `Inflicts <b class="text-red">Balefire Bind</b> on all enemies. Enemy targets in the <b class="text-red">Balefire Bind</b> state have their DEF reduced by {{0}}% and the DMG they receive increases by {{1}}%, lasting for <span class="text-desc">2</span> turn(s). Then, consumes HP equal to <span class="text-desc">20%</span> of Mortenax Blade's Max HP to deploy a Zone. While the Zone is active, Mortenax Blade enters the <b class="text-orange-400">Infinite Fury</b> state.
      <br />During the <b class="text-orange-400">Infinite Fury</b> state, increases CRIT Rate by <span class="text-desc">20%</span>, increases CRIT DMG by {{2}}%, enhances Basic ATK, unlocks Skill, and gains a new Ultimate <b>Tenax Per Ignem</b>. When receiving a killing blow, this unit will not be knocked down, but will dispel the Zone, exit the <b class="text-orange-400">Infinite Fury</b> state, and restore HP equal to <span class="text-desc">50%</span> of this unit's Max HP.
      <br />When gaining the <b class="text-orange-400">Infinite Fury</b> state, a corresponding countdown appears on the Action Order. The countdown has a fixed SPD of <span class="text-desc">70</span>. At the start of the countdown's turn, dispels the Zone and exits the <b class="text-orange-400">Infinite Fury</b> state.
      <br />If the current HP is insufficient, Mortenax Blade's current HP will be reduced to <span class="text-desc">1</span> when he uses this ability.`,
      value: [
        { base: 20, growth: 1, style: 'curved' },
        { base: 30, growth: 2, style: 'curved' },
        { base: 30, growth: 3, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1507_Ultra.png',
    },
    ult_alt: {
      energy: 5,
      trace: 'Enhanced Ultimate',
      title: 'Tenax Per Ignem',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Mortenax Blade's Max HP to all enemies.`,
      value: [{ base: 210, growth: 14, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_1507_Ultra02.png',
    },
    talent: {
      trace: 'Talent',
      title: `All Karma Comes Due`,
      content: `While the Zone is active, after each attack an ally target uses on an enemy, inflicts the <b class="text-red">Balefire Bind</b> state on the corresponding enemy target and grants <span class="text-desc">1</span> <b>Charge</b> to Mortenax Blade. When <b>Charge</b> reaches <span class="text-desc">9</span> points and the current HP is more than <span class="text-desc">1</span>, consumes <span class="text-desc">9</span> <b>Charge</b>, regenerates {{0}} Energy, and enables Mortenax Blade to use Skill <span class="text-desc">1</span> extra time. This extra Skill use is considered as a <u>Follow-Up ATK</u>.`,
      value: [{ base: 15, growth: 1, style: 'curved' }],
      level: talent,
      tag: AbilityTag.IMPAIR,
      image: 'SkillIcon_1507_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: `Blade's Reach Spares None`,
      content: `Immediately attacks all enemies within a certain range. After entering combat, inflicts the Taunt state on all enemies for <span class="text-desc">1</span> turn and decreases DMG taken by this unit by <span class="text-desc">90%</span> for <span class="text-desc">2</span> turn(s).`,
      tag: AbilityTag.IMPAIR,
      image: 'SkillIcon_1507_Maze.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Heart, Refined ad Infinitum',
      content: `While the Zone is active, ally targets deal <span class="text-desc">50%</span> increased DMG. If there are other Nihility characters aside from Mortenax Blade in the team, Ultimate DMG dealt by ally targets increases by <span class="text-desc">75%</span>. Otherwise, DMG dealt by Mortenax Blade additionally increases by <span class="text-desc">75%</span>.`,
      image: 'SkillIcon_1507_SkillTree3.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Soul, Tempered ad Mortem',
      content: `While the Zone is active, increases the chance of being attacked by enemies, decreases DMG taken by this unit by <span class="text-desc">50%</span>, and increases Incoming Healing by <span class="text-desc">50%</span>. After being attacked, inflicts the <b class="text-red">Balefire Bind</b> state on the corresponding target, and enables Mortenax Blade to gain <span class="text-desc">1</span> <b>Charge</b>.`,
      image: 'SkillIcon_1507_SkillTree2.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Bone, Hardened ad Nauseam',
      content: `Mortenax Blade can accumulate up to <span class="text-desc">80</span> overflow Energy. After using Ultimate, clears it and regenerates a corresponding amount of Energy. When the battle starts or when the Zone is dispelled, if Energy is below <span class="text-desc">75%</span>, it is immediately regenerated to <span class="text-desc">75%</span>. When Energy is regenerated to its maximum, dispels all debuffs from this unit.`,
      image: 'SkillIcon_1507_SkillTree1.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Ere My Death, I Stood Unmade',
      content: `While the Zone is active, decreases all enemies' <b>All-Type RES</b> by <span class="text-desc">20%</span>. After using the extra Skill from Talent, the <b class="text-orange-400">Infinite Fury</b> countdown has its action delayed by <span class="text-desc">15%</span>.`,
      image: 'SkillIcon_1507_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Ash Was My Heart, Yet the Flame Stayed`,
      content: `When an ally character uses Ultimate to deal DMG, it is considered as having launched <u>Follow-Up ATK</u>. And the <u>Follow-Up ATK</u> DMG dealt by ally targets increases by <span class="text-desc">75%</span>. The upper limit of Mortenax Blade's <b>Charge</b> decreases to <span class="text-desc">7</span>.`,
      image: 'SkillIcon_1507_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Across the Shore, Wrath Laid Bare',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1507_Ultra.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Odium I've Smitten, Thence Came the Blade`,
      content: `<b>Heart, Refined ad Infinitum</b> additionally increases ally targets' DMG dealt by <span class="text-desc">50%</span>.`,
      image: 'SkillIcon_1507_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: `I Severed My Woes, Knowing Death Begets Life`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
      image: 'SkillIcon_1507_BP.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'If Immortality Could Die, I Swore THEM Slain',
      content: `As the Zone persists, when Mortenax Blade takes DMG or consumes HP, he gains <span class="text-desc">1</span> <b>Charge</b>. This effect can trigger again after any target's turn ends. The DMG multiplier of <b>Tenax Per Ignem</b> increases to <span class="text-desc">150%</span> of its original value.`,
      image: 'SkillIcon_1507_Rank6.png',
    },
  }
}
