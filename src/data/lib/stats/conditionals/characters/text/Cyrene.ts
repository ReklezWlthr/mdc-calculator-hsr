import { AbilityTag, Element, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'
import { ElementColor } from '@src/domain/constant'

export const cyreneText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, memo_skill, memo_talent } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'Lo, Hope Takes Flight!',
      content: `Gains <span class="text-desc">1</span> <b class="text-pink-300">Recollection</b> point(s) and deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Cyrene's Max HP to one designated enemy.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      trace: 'Enhanced Basic ATK',
      title: 'To Love and Tomorrow ♪',
      content: `Gains <span class="text-desc">3</span> <b class="text-pink-300">Recollection</b> points and deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Cyrene's Max HP to one designated enemy. Then, deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Cyrene's Max HP to all enemies.
      <br /><b>To Love and Tomorrow ♪</b> cannot recover Skill Points.`,
      value: [{ base: 15, growth: 3, style: 'linear' }],
      level: basic,
      tag: AbilityTag.AOE,
    },
    skill: {
      trace: 'Skill',
      title: 'Bloom, Elysium of Beyond',
      content: `Gains <span class="text-desc">3</span> <b class="text-pink-300">Recollection</b> point(s) and deploys a Zone that lasts for <span class="text-desc">2</span> turns. The Zone's duration decreases by <span class="text-desc">1</span> at the start of Cyrene's every turn. While the Zone lasts, for each instance of DMG dealt by all ally targets, deals <span class="text-desc">1</span> additional instance of <b class="true">True DMG</b> equal to {{0}}% of the original DMG. When Cyrene is downed, the Zone will also be dispelled.`,
      value: [{ base: 12, growth: 1.2, style: 'curved' }],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
    },
    summon_skill: {
      trace: 'Memosprite Skill',
      title: 'Minuet of Blooms and Plumes',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> to all enemies equal to {{0}}% of <b>Demiurge</b>'s Max HP.`,
      value: [{ base: 30, growth: 6, style: 'linear' }],
      level: memo_skill,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_11415_Servant02.png',
    },
    unique_summon_skill: {
      trace: 'Exclusive Memosprite Skill',
      title: 'This Ode, to All Lives',
      content: `Applies a buff to one designated ally character. When the character is a Chrysos Heir, the target gains a special effect. When the character is not a Chrysos Heir, increases the target's DMG dealt by {{0}}% for <span class="text-desc">2</span> turns. This effect also applies on memosprites.
      <br />
      [[odes]]
      <br /><b class="text-unique-end">✦</b> <b class="${ElementColor[Element.ICE]}">Ode to Ego</b>
      <br />For every <span class="text-desc">1</span> different teammate (i.e., excluding <b>Demiurge</b>) from whom Cyrene has gained <b class="text-pink-300">Recollection</b>, additionally deals <span class="text-desc">1</span> instance of <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of <b>Demiurge</b>'s Max HP to one random enemy when <b>Demiurge</b> uses <b>Minuet of Blooms and Plumes</b>. After Cyrene uses Ultimate or when <b>Demiurge</b> is summoned, <b>Demiurge</b> immediately gains <span class="text-desc">1</span> <b class="text-desc">Story</b>. When <b class="text-desc">Story</b> reaches <span class="text-desc">3</span>, <b>Demiurge</b> consumes all <b class="text-desc">Story</b> points to immediately gain <span class="text-desc">1</span> extra turn and automatically use <b>Minuet of Blooms and Plumes</b>.`,
      value: [
        { base: 20, growth: 4, style: 'linear' },
        { base: 30, growth: 6, style: 'linear' },
      ],
      level: memo_skill,
      tag: AbilityTag.SUPPORT,
      image: 'SkillIcon_11415_Servant.png',
    },
    ult: {
      trace: 'Ultimate',
      title: `Verse ◦ Vow ∞`,
      content: `Summons memosprite <b>Demiurge</b>, causes it to immediately gain <span class="text-desc">1</span> extra turn, and activates all teammates' Ultimate. Then, enters the <b>Ripples of Past Reverie</b> state. Enhances Basic ATK to <b>To Love and Tomorrow ♪</b> and can only use this Basic ATK. Increases Cyrene's and <b>Demiurge</b>'s CRIT Rate by {{0}}%, and deploys the Zone effect from Skill with no duration limit.
      <br />Can only be used once per battle. <b>Demiurge</b>'s initial Max HP equals to <span class="text-desc">100%</span> of Cyrene's Max HP.`,
      value: [{ base: 25, growth: 2.5, style: 'curved' }],
      level: ult,
      tag: AbilityTag.SUMMON,
      image: 'SkillIcon_1415_Ultra.png',
    },
    ult_alt: {
      trace: 'Alternate Ultimate',
      title: `Reunion at First Sight`,
      content: `Enables <b>Demiurge</b> to immediately gain <span class="text-desc">1</span> extra turn.`,
      value: [],
      level: ult,
      tag: AbilityTag.SUMMON,
      image: 'SkillIcon_1415_Ultra02.png',
    },
    talent: {
      trace: 'Talent',
      title: `Hearts Gather as One`,
      content: `When combat begins or after Cyrene takes action, other ally characters under any state and their memosprites gain <b class="text-desc">Future</b>. When ally targets with <b class="text-desc">Future</b> take action, consumes <b class="text-desc">Future</b> to grant Cyrene <span class="text-desc">1</span> <b class="text-pink-300">Recollection</b> point(s). When Cyrene has <span class="text-desc">24</span> <b class="text-pink-300">Recollection</b> points, can activate Ultimate and dispel all debuffs on her. When she has <span class="text-desc">12</span> <b class="text-pink-300">Recollection</b> points during the <b>Ripples of Past Reverie</b> state, can activate Ultimate. After reaching the maximum, <b class="text-pink-300">Recollection</b> it can overflow by up to <span class="text-desc">27</span> points. While Cyrene is on the field, increases DMG dealt by all ally targets by {{0}}%.`,
      value: [{ base: 10, growth: 1, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    summon_talent: {
      trace: 'Memosprite Talent [1]',
      title: `Waiting, In Every Past`,
      content: `<b>Demiurge</b>'s SPD remains at <span class="text-desc">0</span>, and it will not appear on the Action Order. While on the field, it is considered as <u>Out-of-Bounds</u>. When Cyrene's HP percentage changes, <b>Demiurge</b>'s HP percentage will also change accordingly. While <b>Demiurge</b> is on the field, Cyrene's and <b>Demiurge</b>'s Max HP increases by {{0}}%. After <b>Demiurge</b> uses abilities, decreases the duration of all Continuous Effects on this unit by <span class="text-desc">1</span>.`,
      value: [{ base: 12, growth: 2.4, style: 'linear' }],
      level: memo_talent,
      tag: AbilityTag.ENHANCE,
    },
    summon_talent_2: {
      trace: 'Memosprite Talent [2]',
      title: `"Hello, World ♪"`,
      content: `When <b>Demiurge</b> is summoned, dispels Crowd Control debuffs from all allies.`,
      value: [],
      level: memo_talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Peace at West Wind's End`,
      content: `After using Technique, creates a Special Dimension that lasts for <span class="text-desc">30</span> second(s) around the character. Enemies within this Special Dimension enter the <b>This Moment, Forever</b> state. While in this state, enemies will cease all actions. Ally characters within this Special Dimension have <span class="text-desc">50%</span> increased movement speed. After entering combat within the duration, deploys the Skill's Zone. Only <span class="text-desc">1</span> Dimension Effect created by allies can exist at the same time.`,
      tag: AbilityTag.ST,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Child of Remembrance`,
      content: `When a teammate's memosprite is summoned, it gains <b class="text-desc">Future</b>. <b class="text-desc">Future</b> held by the memosprite won't be consumed.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Ripples Across Time`,
      content: `When there are <span class="text-desc">1</span>/<span class="text-desc">2</span>/<span class="text-desc">3</span> Chrysos Heir or Remembrance characters (excluding Cyrene) in the team, Cyrene gains <span class="text-desc">2</span>/<span class="text-desc">3</span>/<span class="text-desc">6</span> <b class="text-pink-300">Recollection</b> point(s) respectively at the start of combat.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Causality in Trichotomy`,
      content: `When Cyrene's SPD is <span class="text-desc">180</span> or higher, increases all allies' DMG dealt by <span class="text-desc">20%</span>. Then, for every <span class="text-desc">1</span> SPD that exceeds <span class="text-desc">180</span>, increases Cyrene's and <b>Demiurge</b>'s <b class="text-hsr-ice">Ice RES PEN</b> by <span class="text-desc">2%</span>. Up to a maximum of <span class="text-desc">60</span> excess SPD can be taken into account for this effect.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Epics, Born on a Blank Slate`,
      content: `When <b>Demiurge</b> triggers the Memosprite Skill <b>Ode to Ego</b> during the use of <b>Minuet of Blooms and Plumes</b>, gains <span class="text-desc">6</span> <b class="text-pink-300">Recollection</b> point(s) and increases the number of bounces for this attack by <span class="text-desc">12</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `A Tomorrow in Thirteen Shades`,
      content: `When entering combat, additionally gains <span class="text-desc">12</span> <b class="text-pink-300">Recollection</b> point(s). For every <span class="text-desc">1</span> different ally character that gains the Memosprite Skill buff from <b>Demiurge</b>, the DMG multiplier for the <b class="true">True DMG</b> dealt by ally targets via the Skill's Zone increases by <span class="text-desc">6%</span>, up to a max increase of <span class="text-desc">24%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `By Thy Being, As I've Written`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Memosprite Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Please Write On, With a Smile',
      content: `After every <span class="text-desc">1</span> use of <b>Minuet of Blooms and Plumes</b> by <b>Demiurge</b>, the Bounce DMG multiplier for the triggered Memosprite Skill <b>Ode to Ego</b> increases by <span class="text-desc">6%</span> in the current battle, stacking up to <span class="text-desc">24</span> times.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Gaze, Steeped in Yesterbloom`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Memosprite Talent Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Remembrance, Sung in Ripples ♪',
      content: `When Cyrene uses Ultimate for the first time, all allies advance action by <span class="text-desc">100%</span>. Each time <b>Demiurge</b> triggers the Memosprite Skill <b>Ode to Ego</b> during the use of <b>Minuet of Blooms and Plumes</b>, gains the following effects based on the number of times it has been triggered in the current battle:
      <br /><span class="text-desc">1</span> time: When <b>Demiurge</b> is on the field, reduces all enemy targets' DEF by <span class="text-desc">20%</span>.
      <br /><span class="text-desc">2</span> times and more: All allies advance action by <span class="text-desc">24%</span>.`,
    },
  }
}
