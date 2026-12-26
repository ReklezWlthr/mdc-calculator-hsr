import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const himekoNovaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Enkindle the First Lodestar',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Himeko • Nova's ATK to one enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      image: 'SkillIcon_1510_Normal.png',
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Upraise the Vanward Cresset`,
      content: `After using Skill, immediately recovers all <u>Assist Skill</u> uses. Himeko • Nova gains <b class="text-hsr-fire">Navigator's Semaphore</b>, lasting for <span class="text-desc">3</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of each of Himeko • Nova's every turn. When Himeko • Nova has <b class="text-hsr-fire">Navigator's Semaphore</b>, DMG dealt by all allies increases by {{0}}%. At the start of every turn, immediately recovers <span class="text-desc">1</span> <u>Assist Skill</u> use.`,
      value: [{ base: 10, growth: 1, style: 'curved' }],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
      image: 'SkillIcon_1510_BP.png',
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'We, Too, Stride the Stars',
      content: `Immediately takes control of <b class="text-orange-500">Starblazer</b>. <b class="text-orange-500">Starblazer</b> can launch <b>Hyperluminal Particle Beam</b> against enemies <span class="text-desc">6</span> times, or consume <b class="text-desc">Source Energy</b> to launch <b>Orbital Annihilation Pulse</b>, dealing <b class="text-hsr-fire">Fire DMG</b> up to {{4}}% of Himeko • Nova's ATK to one designated enemy, and <b class="text-hsr-fire">Fire DMG</b> up to {{5}}% of Himeko • Nova's ATK to other targets.
      <br />When the uses of <b>Hyperluminal Particle Beam</b> are depleted, automatically launches <b>Orbital Annihilation Pulse</b>, followed by Final Hit, dealing <span class="text-desc">3</span> instances of DMG, with each instance dealing <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Himeko • Nova's ATK to one random enemy.
      <br />When <b>Hyperluminal Particle Beam</b> or <b>Orbital Annihilation Pulse</b> deals fatal damage to all enemies on the field, or when enemy HP can no longer be reduced, immediately launches Final Hit.
      <br />
      <br /><b>Hyperluminal Particle Beam</b>
      <br />Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{1}}% of Himeko • Nova's ATK to all enemies and gains <span class="text-desc">1</span> point(s) of <b class="text-desc">Source Energy</b>. A maximum of <span class="text-desc">3</span> <b class="text-desc">Source Energy</b> can be held.
      <br />
      <br /><b>Orbital Annihilation Pulse</b>
      <br />Consumes <span class="text-desc">1</span> point of <b class="text-desc">Source Energy</b> to deal <b class="text-hsr-fire">Fire DMG</b> equal to {{2}}% of Himeko • Nova's ATK to all enemies. When the current <b class="text-desc">Source Energy</b> is more than <span class="text-desc">1</span>, for every <span class="text-desc">1</span> point(s) of <b class="text-desc">Source Energy</b> consumed, additionally deals <span class="text-desc">1</span> instance of <b class="text-hsr-fire">Fire DMG</b> equal to {{3}}% of Himeko • Nova's ATK to one random enemy.`,
      value: [
        { base: 40, growth: 4, style: 'curved' },
        { base: 16, growth: 1.6, style: 'curved' },
        { base: 10, growth: 1, style: 'curved' },
        { base: 15, growth: 1.5, style: 'curved' },
        { base: 381, growth: 38.1, style: 'curved' },
        { base: 126, growth: 12.6, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_1510_Ultra.png',
    },
    talent: {
      trace: 'Exclusive Talent',
      title: `Of Fire and Far Faring`,
      content: `While Himeko • Nova is on the field, immediately deploys the Territory <b>Starblazer Visioscape</b>, summoning a <b class="text-orange-500">Starblazer</b> to the field and granting all ally characters <span class="text-desc">1</span> <u>Assist Skill</u> use. Ally characters can use the <u>Assist Skill</u> to call upon <b class="text-orange-500">Starblazer</b> to attack enemies.
      <br />Using <u>Assist Skill</u> is considered as Himeko • Nova using her Skill. Himeko • Nova gains {{0}}% increased <b>All-Type RES PEN</b> and {{1}}% increased CRIT DMG. When attacking, can ignore Weakness Types to reduce enemy Toughness. When breaking Weakness, triggers the <b class="text-hsr-fire">Fire</b> Weakness Break effect.
      <br />When ally characters other than Himeko • Nova use their <u>Assist Skill</u>, regenerates <span class="text-desc">4</span> Energy for them.
      <br />
      <br /><span class="text-primary-lighter text-xs">Assist Skill</span>
      <br /><b>Trailblaze, By Your Side</b>
      <br />Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{2}}% of Himeko • Nova's ATK to all enemies, and additionally deals <span class="text-desc">3</span> instances of DMG, with each instance dealing <b class="text-hsr-fire">Fire DMG</b> equal to {{3}}% of Himeko • Nova's ATK to one random enemy. When used by Himeko • Nova, deals <b class="text-hsr-fire">Fire DMG</b> equal to {{4}}% of Himeko • Nova's ATK to all enemies, and deals <span class="text-desc">4</span> extra instances of DMG, with each instance dealing <b class="text-hsr-fire">Fire DMG</b> equal to {{5}}% of Himeko • Nova's ATK to one random enemy.
      <br />If the user is a <u>Trailblaze Companions</u> character other than Himeko • Nova, then depending on the user, Himeko • Nova additionally gains <span class="text-desc">1</span> of the <u>Special Effects</u>.
      <br />The extra <u>Assist Skill</u> via all <b>Special Effects</b> can be launched up to <span class="text-desc">2</span> time(s) per battle, and this count is reset after Himeko • Nova uses her Ultimate.`,
      value: [
        { base: 10, growth: 1, style: 'curved' },
        { base: 40, growth: 4, style: 'curved' },
        { base: 80, growth: 8, style: 'curved' },
        { base: 12, growth: 1.2, style: 'curved' },
        { base: 100, growth: 10, style: 'curved' },
        { base: 18, growth: 1.4, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1510_Passive.png',
    },
    summon_skill: {
      trace: 'Assist Skill',
      title: 'Trailblaze, By Your Side',
      content: `<b>Companion Protocol: Verdict</b>
      <br />Enters the <b>Companion Protocol: Verdict</b> state. Increases DMG dealt by Himeko • Nova by {{0}}%, and additionally increases her Ultimate DMG dealt by {{0}}%. After Himeko • Nova's teammates actively use their Ultimate <span class="text-desc">2</span> time(s), Himeko • Nova immediately launches <span class="text-desc">1</span> <u>Assist Skill</u> against enemies at no cost.
      <br /><i class="text-desc">Applicable Characters: Trailblazer, Dan Heng, Sunday</i>
      <br />
      <br /><b>Companion Protocol: Decimation</b>
      <br />Enters the <b>Companion Protocol: Decimation</b> state. Increases all allies' CRIT DMG by {{0}}%, and additionally increases the CRIT DMG dealt by Skill by {{0}}%. For every <span class="text-desc">1</span> enemy target hit by allies, gains <span class="text-desc">1</span> <b>Charge</b>. When <b>Charge</b> reaches <span class="text-desc">9</span> points, consumes all <b>Charge</b>, and Himeko • Nova immediately launches <span class="text-desc">1</span> <u>Assist Skill</u> against enemies at no cost. This instance of <u>Assist Skill</u> cannot grant <b>Charge</b>.
      <br /><i class="text-desc">Applicable Characters: March 7th, Welt, Himeko</i>`,
      value: [{ base: 50, growth: 5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.AOE,
      energy: 18,
      image: 'SkillIcon_1510_AssisSkill01.png',
    },
    technique: {
      trace: 'Technique',
      title: `Starcharter Cruise`,
      content: `When Himeko • Nova is in the team, increases the max Technique Points by <span class="text-desc">3</span>.
      <br />After using Technique, enters the <b>Cruise</b> state for <span class="text-desc">30</span> seconds. Actively using the Technique consumes <span class="text-desc">2</span> Technique Points and immediately attacks all enemies within a certain range. After entering combat, immediately uses Skill <span class="text-desc">1</span> time at the start of each wave.
      <br />If attacking a Normal Enemy, immediately defeats them without entering combat. No Technique Points are consumed if no enemies are hit.`,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1510_Maze.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'The Silver Rail, Hushed in Antiquity',
      content: `When using Ultimate, immediately gains <span class="text-desc">3</span> <b class="text-desc">Source Energy</b>. If the current <b class="text-desc">Source Energy</b> is <span class="text-desc">3</span> or more, when using the <b>Orbital Annihilation Pulse</b> attack, the DMG multiplier of <b>Orbital Annihilation Pulse</b> against random single enemies increases by <span class="text-desc">30%</span>.`,
      image: 'SkillIcon_1510_SkillTree3.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Hark! The Express's Pulse Roars`,
      content: `When a <u>Trailblaze Companions</u> character other than Himeko • Nova actively uses <u>Assist Skill</u>, that character immediately gains <span class="text-desc">1</span> extra turn in which they can insert the use of their Ultimate. The extra turn gained from <u>Assist Skill</u> will not repeatedly trigger this Trace effect.`,
      image: 'SkillIcon_1510_SkillTree2.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Whither, the Last and First Men?',
      content: `When Himeko • Nova launches <u>Assist Skill</u>, it does not consume <u>Assist Skill</u> uses. At the start of the turn, if the <u>Assist Skill</u> uses have reached the current cap, Himeko • Nova additionally regenerates <span class="text-desc">5</span> Energy.`,
      image: 'SkillIcon_1510_SkillTree1.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'That Which We Stride Is the Trailblaze',
      content: `The number of extra <u>Assist Skill</u> uses from Talent additionally increases <span class="text-desc">1</span>. While in the <b>Companion Protocol: Verdict</b> state, reduces the number of Ultimate uses required to launch <u>Assist Skill</u> by <span class="text-desc">1</span>. While in the <b>Companion Protocol: Decimation</b> state, reduces the <b>Charge</b> required to launch <u>Assist Skill</u> by <span class="text-desc">3</span>. When Himeko • Nova launches <u>Assist Skill</u>, the number of extra DMG instances increases by <span class="text-desc">1</span>.`,
      image: 'SkillIcon_1510_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: `The Colors We Never Strike`,
      content: `The cap <u>Assist Skill</u> uses increases to <span class="text-desc">2</span>, and the DMG dealt by Ultimate and <u>Assist Skill</u> increases by <span class="text-desc">130%</span> of their original DMG. During the <b class="text-hsr-fire">Navigator's Semaphore</b> state, at the start of each turn, additionally recovers <span class="text-desc">1</span> use of <u>Assist Skill</u> immediately. When a non-<u>Trailblaze Companions</u> character uses <u>Assist Skill</u>, the Trace <b>Hark! The Express's Pulse Roars</b> now also grants them <span class="text-desc">1</span> extra turn.`,
      image: 'SkillIcon_1510_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'We Who Are Starborn Muse Starward',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
      image: 'SkillIcon_1510_Ultra.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Let No Skyward Hand Stay Unheld`,
      content: `When using <u>Assist Skill</u> via the Talent <b>Of Fire and Far Faring</b>, the <b>All-Type RES PEN</b> boost now applies to all allies. And when Himeko • Nova gains this effect, her <b>All-Type RES PEN</b> additionally increases by <span class="text-desc">10%</span>.`,
      image: 'SkillIcon_1510_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: `To Cross the Cosmos and Beyond`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1510_BP.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Ours Is the Oath to Sail Starward',
      content: `Himeko • Nova's <b class="text-hsr-fire">Fire RES PEN</b> increases by <span class="text-desc">20%</span>. The cap of <b class="text-desc">Source Energy</b> increases to <span class="text-desc">6</span>. When an ally uses or launches <u>Assist Skill</u>, DMG dealt by <u>Assist Skill</u> increases by <span class="text-desc">75%</span>, and Himeko • Nova gains <span class="text-desc">1</span> <b class="text-desc">Source Energy</b>. When launching <b>Hyperluminal Particle Beam</b> during the Ultimate, additionally gains <span class="text-desc">1</span> <b class="text-desc">Source Energy</b>. When launching <b>Orbital Annihilation Pulse</b>, if current <b class="text-desc">Source Energy</b> is <span class="text-desc">6</span> or more, additionally deals <span class="text-desc">1</span> instance of <b class="text-hsr-fire">Fire DMG</b> to all enemies, equal to <span class="text-desc">160%</span> of Himeko • Nova's ATK.`,
      image: 'SkillIcon_1510_Rank6.png',
    },
  }
}
