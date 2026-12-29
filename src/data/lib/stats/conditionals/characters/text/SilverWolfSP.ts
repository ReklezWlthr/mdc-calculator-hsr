import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { Banger, ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'

export const silverWolfSPText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, elation } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'One Punch!',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Silver Wolf LV.999's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      energy: 0,
      image: 'SkillIcon_1506_Normal.png',
    },
    normal_alt: {
      trace: 'Enhanced Basic ATK',
      title: 'Bonus Stage: αWolf Instant',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to a total of {{0}}% of Silver Wolf LV.999's ATK, split evenly into <span class="text-desc">100</span> hits that bounce onto random single enemies. After every set number of bounces, the bouncing pauses and the <b>Top Loot Box</b> triggers <span class="text-desc">1</span> time. Can trigger up to <span class="text-desc">3</span> time(s) in total.
      <br />When dealing fatal damage to all enemies on the field, this ability ends. After attackable enemy targets appear, gains <span class="text-desc">1</span> extra turn and uses this ability again based on the remaining number of bounces and <b>Top Loot Box</b> triggers. The first time this effect triggers in each turn, extends the duration of all buffs on this unit by <span class="text-desc">1</span> turn.
      <br />After all of the above DMG is dealt, launches a Final Hit that deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{1}}% of Silver Wolf LV.999's ATK, split evenly among all enemies.
      <br />Enhanced Basic ATK cannot recover Skill Points. For every <span class="text-desc">60</span> points of <b class="text-violet-300">Hidden MMR</b> held, increases DMG dealt during Enhanced Basic ATK by <span class="text-desc">15%</span> of the original DMG, stacking up to <span class="text-desc">2</span> time(s).`,
      value: [
        { base: 120, growth: 24, style: 'linear' },
        { base: 50, growth: 10, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BOUNCE,
      sp: 0,
      energy: 0,
      image: 'SkillIcon_1506_Normal.png',
    },
    skill: {
      trace: 'Skill',
      title: `Trigger Happy`,
      content: `Gains <span class="text-desc">5</span> <b class="text-orange-400">Punchline</b> point(s) and deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Silver Wolf LV.999's ATK to all enemies.`,
      value: [{ base: 80, growth: 8, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
      image: 'SkillIcon_1506_BP.png',
    },
    summon_skill: {
      participantId: 999,
      trace: 'Elation Skill',
      title: 'Honkai-DMG Demo',
      content: `<span class="text-xs opacity-75 text-gray">Elation Skill</span>
      <br /><b>Pro-Gamer Move</b>
      <br />Gains <span class="text-desc">15</span> <b class="text-violet-300">Hidden MMR</b> point(s).
      <br />
      <br /><span class="text-xs opacity-75 text-gray">Enhanced Elation Skill</span>
      <br /><b>Honkai-DMG Demo</b>
      <br />Deals <span class="text-desc">6</span> instances of DMG, with each instance dealing {{0}}% <b class="text-hsr-imaginary">Imaginary</b> <b class="elation">Elation DMG</b> one random enemy. Then, resets the <u>fixed chance</u> to trigger <b>Top Loot Box</b> to its initial value.`,
      value: [{ base: 45, growth: 4.5, style: 'curved' }],
      level: elation,
      tag: AbilityTag.BOUNCE,
      energy: 0,
      image: 'SkillIcon_1506_Elation.png',
      parts: [
        { title: 'Pro-Gamer Move', tag: AbilityTag.ENHANCE },
        {
          title: 'Honkai-DMG Demo',
          tag: AbilityTag.BOUNCE,
          trace: 'Enhanced Elation Skill',
          image: 'SkillIcon_1506_Elation02.png',
        },
      ],
    },
    ult: {
      trace: 'Ultimate',
      title: `God Mode: ON!`,
      content: `Enters the <b class="text-red">Godmode Player</b> state, and advances action by <span class="text-desc">100%</span>.
      <br />Deploys a Zone while in the <b class="text-red">Godmode Player</b> state. While Silver Wolf LV.999 holds <b class="text-blue">Certified Banger</b>, for every <span class="text-desc">1</span> Skill Point consumed by an ally target within the Zone, there is a chance to trigger <span class="text-desc">1</span> instance of Silver Wolf LV.999's <b>Top Loot Box</b>: Deals {{0}}% <b class="text-hsr-imaginary">Imaginary</b> <b class="elation">Elation DMG</b> that is distributed evenly among all enemies, and randomly triggers <span class="text-desc">1</span> of the following effects:
      <br /><b class="text-true">Big Flipping Sword</b>: Additionally deals <b class="text-true">True DMG</b> equal to <span class="text-desc">20%</span> of the total DMG dealt this time to the enemy target with the highest HP.
      <br /><b class="text-sky-300">Kaboom Eggsplosion</b>: Recovers <span class="text-desc">2</span> Skill Point(s).
      <br /><b class="text-orange-300">Funky Munch Bean</b>: Gains <span class="text-desc">3</span> <b class="text-orange-400">Punchline</b> point(s).
      <br />The initial <u>fixed chance</u> to trigger the effect is <span class="text-desc">100%</span>. After a successfully trigger, the <u>fixed chance</u> for the next trigger is reduced to <span class="text-desc">20%</span> of the current chance. If the target is defeated before it triggers, it will instead trigger on a newly entering enemy target.`,
      value: [{ base: 45, growth: 4.5, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
      energy: 0,
      image: 'SkillIcon_1506_Ultra.png',
    },
    talent: {
      trace: `Talent`,
      title: `I Carry, We Win`,
      content: `After <b class="text-violet-300">Hidden MMR</b> reaches <span class="text-desc">60</span>, can activate Ultimate. And after reaching its maximum limit, it can overflow by an additional <span class="text-desc">240</span> point(s).
      <br />When gaining <b class="text-orange-400">Punchline</b>, Silver Wolf LV.999 also gains an equal amount of <b class="text-violet-300">Hidden MMR</b>. Each point of <b class="text-violet-300">Hidden MMR</b> increases CRIT Rate by {{1}}%. Once CRIT Rate reaches <span class="text-desc">100%</span>, each additional point of <b class="text-violet-300">Hidden MMR</b> instead increases CRIT DMG by {{2}}%.
      <br />While in the <b class="text-red">Godmode Player</b> state, Silver Wolf LV.999 becomes immune to Crowd Control debuffs, cannot use Ultimate, and gains Enhanced Basic ATK and Enhanced Elation Skill. After fully using Enhanced Basic ATK usage <span class="text-desc">3</span> time(s), she exits the <b class="text-red">Godmode Player</b> state. When exiting the <b class="text-red">Godmode Player</b> state, clears <b class="text-violet-300">Hidden MMR</b>.
      <br />While holding <b class="text-blue">Certified Banger</b>, using Basic ATK or Skill deals {{0}}% <b class="text-hsr-imaginary">Imaginary</b> <b class="elation">Elation DMG</b> to the attacked enemy targets. And the Enhanced Basic ATK's ability DMG changes to <b class="elation">Elation DMG</b> at the same multiplier.`,
      value: [
        { base: 20, growth: 2, style: 'curved' },
        { base: 0.2, growth: 0.02, style: 'curved' },
        { base: 0.4, growth: 0.04, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1506_Passive.png',
    },
    unique_talent: {
      trace: 'Exclusive Talent',
      title: `McAwolfee 999`,
      content: `After obtaining Silver Wolf LV.999 or when Silver Wolf LV.999 is in the current team, gain the following effect: In Combat, when an enemy target inflicts a Crowd Control debuff on an ally, all allies gain <b class="text-desc">Firewall</b> for <span class="text-desc">1</span> turn. While in the <b class="text-desc">Firewall</b> state, ally targets are immune to Crowd Control debuffs inflicted by enemy targets. This effect can trigger at most <span class="text-desc">1</span> time per wave.`,
      value: [],
      level: talent,
      tag: AbilityTag.SUPPORT,
      image: 'SkillIcon_1506_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: 'This? Absolute Meta!',
      content: `Summons <b class="text-orange-300">Funky Munch Bean</b>. Use again to dismiss. Using Technique does not consume Technique Points. When Technique Points reach <span class="text-desc">0</span>, the summon is dismissed and Technique cannot be used.
      <br /><b class="text-orange-300">Funky Munch Bean</b> causes Normal Enemies within a certain range to enter a Terrified state. It will also automatically search for and attack Normal Enemies, consuming <span class="text-desc">1</span> Technique Point to instantly defeat them without entering combat.
      <br />While <b class="text-orange-300">Funky Munch Bean</b> is present, after entering combat, <span class="text-desc">1</span> instance of <b>Top Loot Box</b> from <b class="text-orange-300">Funky Munch Bean</b> is triggered at the start of each wave. A fixed amount of <span class="text-desc">99</span> <b class="text-blue">Certified Banger</b> is taken into account for the <b class="elation">Elation DMG</b> dealt in this instance.`,
      tag: AbilityTag.SUMMON,
      image: 'SkillIcon_1506_Maze.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'False Ending Speedrun',
      content: `When SPD is <span class="text-desc">160</span> or higher, increases this unit's Elation by <span class="text-desc">50%</span>. For every <span class="text-desc">1</span> SPD exceeded, increases this unit's Elation by <span class="text-desc">2%</span>. Up to a max of <span class="text-desc">100</span> excess SPD can be taken into account for this effect.`,
      image: 'SkillIcon_1506_SkillTree1.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'True Ending Unlocked',
      content: `If the number of <b class="text-orange-400">Punchline</b> points taken into account when using Elation Skill is <span class="text-desc">20</span> or more, additionally gains <span class="text-desc">20</span> <b class="text-violet-300">Hidden MMR</b> points (And if it's <span class="text-desc">40</span> or more, then gains <span class="text-desc">20</span> more points on top of that).`,
      image: 'SkillIcon_1506_SkillTree2.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Secret Level Maxed',
      content: `After entering the <b class="text-red">Godmode Player</b> state, gains <span class="text-desc">20</span> <b class="text-violet-300">Hidden MMR</b> point(s).`,
      image: 'SkillIcon_1506_SkillTree3.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Aether Editing: Eidolon +1',
      content: `Enemy targets in the Zone take <span class="text-desc">20%</span> increased DMG.
      <br />When exiting the <b class="text-red">Godmode Player</b> state, <b class="text-violet-300">Hidden MMR</b> will not be cleared. Instead, <span class="text-desc">20%</span> of <b class="text-violet-300">Hidden MMR</b> will be retained instead.`,
      image: 'SkillIcon_1506_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: `It's a Feature, Not a Bug`,
      content: `After entering the <b class="text-red">Godmode Player</b> state, extends the duration of all buffs on this unit by <span class="text-desc">1</span> turn. In the current <b class="text-red">Godmode Player</b> state, for every <span class="text-desc">120</span> point(s) of <b class="text-violet-300">Hidden MMR</b> increased (including the initial <b class="text-violet-300">Hidden MMR</b>), Silver Wolf LV.999 gains <span class="text-desc">1</span> extra turn and regains <span class="text-desc">1</span> use of Enhanced Basic ATK.`,
      image: 'SkillIcon_1506_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Max Lv. 15? Says who?',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic Attack Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1506_BP.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'I Came. I Saw. I One-Shot.',
      content: `<b class="elation">Elation DMG</b> dealt by <b>Honkai-DMG Demo</b> additionally takes into account <b class="text-orange-400">Punchline</b>, equal to the original amount multiplied by <span class="text-desc">5</span>.`,
      image: 'SkillIcon_1506_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Basic ATK Is the New Ultimate',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1506_Ultra.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Solo Maxxing!',
      content: `<b class="elation">Elation DMG</b> dealt during Enhanced Basic ATK merrymakes by <span class="text-desc">50%</span>.
      <br />When enemy targets enter combat, they are implanted with <b class="text-desc">Absolute Weakness</b>: Has All-Type Weakness, and reduces their <b>All-Type Base RES</b> to <span class="text-desc">0</span>. (If <b>Base RES</b> is already <span class="text-desc">0</span>, then the corresponding Type <b>RES</b> decreases by <span class="text-desc">20%</span> instead).`,
      image: 'SkillIcon_1506_Rank6.png',
    },
  }
}
