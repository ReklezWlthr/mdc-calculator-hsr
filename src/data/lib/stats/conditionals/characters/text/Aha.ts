import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { Banger, ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'

export const ahaText = (level: ITalentLevel, { c }: { c: number }): ITalent => {
  const { basic, skill, ult, talent, elation } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'Starfrost, Showtime!',
      content: `Deals {{0}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to one designated enemy target.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      image: 'SkillIcon_1511_Normal.png',
    },
    skill: {
      trace: 'Skill',
      title: `This Emanator Was Certified by Aha™`,
      content: `Enables one designated ally character (excluding this unit) to gain the <b class="text-violet-400">Emanator of Elation</b> state, then immediately launches <u>Follow-up ATK</u>, dealing {{0}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to all enemies. The <b class="text-violet-400">Emanator of Elation</b> state lasts for the entire battle until it switches to the next target. The target with the <b class="text-violet-400">Emanator of Elation</b> state has their Elation stat increased by {{1}}% and, at the start of their turn, enables Aeon ★ Aha to gain <span class="text-desc">1</span> point(s) of <b class="text-desc">Wishpower</b>.`,
      value: [
        { base: 25, growth: 2.5, style: 'curved' },
        { base: 10, growth: 1, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
      image: 'SkillIcon_1511_BP.png',
    },
    summon_skill: {
      trace: 'Elation Skill',
      title: `Yes Aha At Full Moon`,
      content: `Always gets used at the end of <b class="text-aha">Aha Instant</b> regardless of Participant ID. Deals {{0}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to all enemies, and deals <b class="text-true">True DMG</b> based on <span class="text-desc">20%</span> of the total non-<b class="text-true">True DMG</b> dealt by ally targets during this <b class="text-aha">Aha Instant</b>, distributed evenly among all enemies.`,
      value: [{ base: 30, growth: 3, style: 'curved' }],
      level: elation,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_1511_Elation.png',
    },
    ult: {
      trace: 'Ultimate',
      title: `Aha! Let There Be Laughter`,
      content: `<b class="text-aha">Aha</b>'s action advances by <span class="text-desc">20%</span>. Aeon ★ Aha gains the <b class="text-rose-400">Faces of Elation</b> state, lasting for <span class="text-desc">3</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of Aeon ★ Aha's every turn. Deals {{0}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to all enemies. Then, deals <span class="text-desc">5</span> instance(s) of DMG, with each instance dealing {{1}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to one random enemy.`,
      value: [
        { base: 120, growth: 8, style: 'curved' },
        { base: 36, growth: 2.4, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_1511_Ultra.png',
    },
    talent: {
      trace: `Talent`,
      title: `Work Wonders with THEM`,
      content: `The Ultimate can be activated once <b class="text-desc">Wishpower</b> reaches <span class="text-desc">8</span> point(s). <b class="text-desc">Wishpower</b> can overflow until <span class="text-desc">10</span> after reaching its max. Aeon ★ Aha gains <span class="text-desc">1</span> point(s) of <b class="text-desc">Wishpower</b> after using Basic ATK, Skill, or Elation Skill. Once allies' <b class="text-orange-400">Punchline</b> reaches <span class="text-desc">40</span> point(s) for the first time, Aeon ★ Aha will immediately gain <span class="text-desc">1</span> point(s) of <b class="text-desc">Wishpower</b> and increase all allies' CRIT DMG by {{0}}%, lasting for <span class="text-desc">3</span> turn(s). This can be triggered again after <b class="text-aha">Aha</b>'s turn ends.`,
      value: [{ base: 20, growth: 2, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1511_Passive.png',
    },
    unique_talent: {
      trace: `Exclusive Talent`,
      title: `Aha Instant Incoming`,
      content: `Effect obtained after acquiring Aeon ★ Aha or when Aeon ★ Aha is in the current team: In combat, Aeon ★ Aha will personally lead the <b class="text-aha">Aha Instant</b> and can fast-forward the Elation Skill being used. The base SPD of <b class="text-aha">Aha Instant</b> increases from <span class="text-desc">80</span> to Aeon ★ Aha's base SPD.`,
      value: [{ base: 12, growth: 1.2, style: 'curved' }],
      level: talent,
      tag: AbilityTag.SUPPORT,
      image: 'SkillIcon_1511_Passive.png',
    },
    talent_2: {
      trace: `Aeonic Authority`,
      title: `The True Story of Aha`,
      content: `When Aeon ★ Aha or a teammate deals DMG, additionally applies the <b class="text-red">Elation Debt</b> effect onto the enemy target, equal to <span class="text-desc">25%</span> of their HP loss. <b class="text-red">Elation Debt</b> persists through the enemy target's phase transition, capped at <span class="text-desc">10%</span> of the target's Max HP.`,
      value: [{ base: 12, growth: 1.2, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1511_Aeon.png',
    },
    technique: {
      trace: 'Technique',
      title: 'ABRACADABRA!',
      content: `After using Technique, creates a Special Dimension around this unit, lasting for <span class="text-desc">20</span> second(s). Enemies within this Special Dimension get inflicted with <b class="text-desc">Optical Illusion</b>. Once inflicted with <b class="text-desc">Optical Illusion</b>, they cannot detect ally targets. After entering combat, <b class="text-aha">Aha</b> immediately gains <span class="text-desc">1</span> extra turn where a fixed amount of <span class="text-desc">20</span> <b class="text-orange-400">Punchline</b> is taken into account. This turn does not consume <b class="text-orange-400">Punchline</b>. Only <span class="text-desc">1</span> dimension effect created by allies can exist at the same time.`,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1511_Maze.png',
    },
    innate: {
      trace: `Innate Trace`,
      title: `Faces of Elation ★ Ex Nihilo`,
      content: `While holding the <b class="text-rose-400">Faces of Elation</b> state, Aeon ★ Aha enables allies' <i class="text-red">Path of Elation to ascend</i>, and enhances <b class="text-orange-400">Punchline</b> and <b class="text-blue">Certified Banger</b> into <b class="text-orange-600">Bliss</b> and <b class="text-indigo-300">Party Trick</b>, respectively. <b class="text-orange-600">Bliss</b> recovers <span class="text-desc">10%</span> of its consumed amount when <b class="text-aha">Aha Instant</b> ends. During <b class="text-rose-400">Faces of Elation</b>, Aeon ★ Aha's CRIT Rate increases by {{0}}%, and the DMG dealt ignores {{1}}% of the enemy target's DEF.`,
      value: [
        { base: 12, growth: 8, style: 'linear' },
        { base: 30, growth: 30, style: 'linear' },
      ],
      tag: AbilityTag.ENHANCE,
      level: c >= 2 ? 2 : 1,
      image: 'SkillIcon_1511_Aha.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'A Prank on Aeons',
      content: `Skill's <u>Follow-Up ATK</u> additionally deals <span class="text-desc">20%</span> <b class="elation">Elation DMG</b> of the same Type as the target who holds the <b class="text-violet-400">Emanator of Elation</b> state, and recovers <span class="text-desc">1</span> Skill Point(s). This additionally dealt <b class="elation">Elation DMG</b> is not considered as an instance of attack.`,
      image: 'SkillIcon_1511_SkillTree1.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'A Carnival in Whimsy',
      content: `When receiving healing or a Shield provided by a teammate, gains <span class="text-desc">1</span> <b class="text-desc">Wishpower</b>. This can be triggered up to <span class="text-desc">1</span> time(s). The trigger count resets after the Ultimate is used.`,
      image: 'SkillIcon_1511_SkillTree2.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `A Box of Everything`,
      content: `When Aeon ★ Aha's SPD reaches <span class="text-desc">125</span>/<span class="text-desc">150</span> or higher, the Elation stat increases by <span class="text-desc">120%</span>/<span class="text-desc">150%</span>, respectively. When combat starts, own action advances by <span class="text-desc">30%</span>.`,
      image: 'SkillIcon_1511_SkillTree3.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Who Giggled at the Primordial Hush?',
      content: `When entering combat, immediately gains <span class="text-desc">5</span> <b class="text-desc">Wishpower</b>. When Aeon ★ Aha is present, <b class="elation">Elation DMG</b> dealt by all ally targets merrymakes by <span class="text-desc">15%</span>.`,
      image: 'SkillIcon_1511_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Between THEIR Eyes and Yours',
      content: `Enhances the <i class="text-red">Elation Path Ascension</i> effects: Upgrading Elation characters' Innate Trace level by <span class="text-desc">1</span>.
      <br />
      <br /><i>For the full enhanced Ascension effect on each character, refer to the repective character's detail page.</i>`,
      image: 'SkillIcon_1511_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'A Stacked Deck of Sorrow and Joy',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic Attack Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1511_Ultra.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: `A Joke's Fate Boxed in Black`,
      content: `The multiplier of the <b class="text-true">True DMG</b> dealt by Elation Skill increases by <span class="text-desc">25%</span> of its original value. When Aeon ★ Aha deals <b class="elation">Elation DMG</b>, an additional <span class="text-desc">100%</span> of the total <b class="text-blue">Certified Banger</b> held by teammates will be taken into account.`,
      image: 'SkillIcon_1511_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Moi Onstage and Me Offstage',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1511_BP.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'For THEY Said: You Are Elation',
      content: `Enemy targets always carry an <b class="text-red">Elation Debt</b> effect that claims at least <span class="text-desc">20%</span> of their Max HP. After Aeon ★ Aha uses Ultimate for the first time, <b class="text-aha">Aha</b>'s action advances by <span class="text-desc">100%</span>, and <b class="text-aha">Aha</b> gains <span class="text-desc">100</span> <b class="text-orange-400">Punchline</b>.`,
      image: 'SkillIcon_1511_Rank6.png',
    },
  }
}
