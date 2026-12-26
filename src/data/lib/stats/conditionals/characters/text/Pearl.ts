import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { Banger, ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'

export const pearlText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, elation } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'Brushstroke: Trace the Severed Stream',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Pearl's DEF to one designated enemy.`,
      value: [{ base: 45, growth: 9, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      energy: 20,
      image: 'SkillIcon_1503_Normal.png',
    },
    normal_alt1: {
      trace: 'Enhanced Basic ATK [1]',
      title: 'Brushstroke: Render the Great Wave',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Pearl's DEF to all enemies. Restores HP for all ally targets equal to {{1}}% of Pearl's DEF plus {{2}}, and additionally restores HP for the ally with the lowest current HP percentage by an amount equal to {{1}}% of Pearl's DEF plus {{2}}.`,
      value: [
        { base: 50, growth: 10, style: 'linear' },
        { base: 4, growth: 0.8, style: 'linear' },
        { base: 80, growth: 16, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.AOE,
      sp: 1,
      energy: 30,
      image: 'SkillIcon_1503_Normal03.png',
    },
    normal_alt2: {
      trace: 'Enhanced Basic ATK [2]',
      title: 'Brushstroke: Imagenate the Starry Night',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Pearl's DEF to all enemies, restores HP for all ally targets equal to {{1}}% of Pearl's DEF plus {{2}}, and additionally restores HP for the ally target with the lowest current HP percentage equal to {{1}}% of Pearl's DEF plus {{2}}. When in possession of <b class="text-blue">Certified Banger</b>, additionally deals {{3}}% <b class="text-hsr-ice">Ice</b> <b class="elation">Elation DMG</b>.`,
      value: [
        { base: 50, growth: 10, style: 'linear' },
        { base: 4, growth: 0.8, style: 'linear' },
        { base: 80, growth: 16, style: 'linear' },
        { base: 10, growth: 1, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.AOE,
      sp: 1,
      energy: 30,
      image: 'SkillIcon_1503_Normal02.png',
    },
    skill: {
      trace: 'Skill',
      title: `Relume Life's Light`,
      content: `Gains <span class="text-desc">15</span> point(s) of <b class="text-blue">Certified Banger</b>, restores HP for all ally targets equal to {{0}}% of Pearl's DEF plus {{1}}, and additionally restores HP for the ally target with the lowest current HP percentage by an amount equal to {{0}}% of Pearl's DEF plus {{1}}.`,
      value: [
        { base: 6, growth: 0.6, style: 'curved' },
        { base: 120, growth: 12, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.AOE,
      energy: 30,
      sp: -1,
      image: 'SkillIcon_1503_BP.png',
    },
    summon_skill: {
      participantId: 104,
      trace: 'Elation Skill',
      title: `Dissolve Reason into Elation`,
      content: `When there are <span class="text-desc">1</span>/<span class="text-desc">2</span>/<span class="text-desc">3</span>/(<span class="text-desc">4</span> or more) Elation characters in the team, then after all ally targets to use their next attack, enables them additionally deal <b class="elation">Elation DMG</b> of their corresponding Type to the attack target, equal to {{0}}/{{1}}/{{2}}/{{3}}% respectively.`,
      value: [
        { base: 5, growth: 0.5, style: 'curved' },
        { base: 7.5, growth: 0.75, style: 'curved' },
        { base: 10, growth: 1, style: 'curved' },
        { base: 20, growth: 2, style: 'curved' },
      ],
      level: elation,
      tag: AbilityTag.SUPPORT,
      energy: 5,
      image: 'SkillIcon_1503_Elation.png',
    },
    ult: {
      trace: 'Ultimate',
      title: `Appraise Soul's Ground`,
      content: `Gains <span class="text-desc">20</span> point(s) of <b class="text-blue">Certified Banger</b>. Uses <b class="text-purple">Deep Learning</b> on one designated ally character other than this unit, making the target the <b class="text-sky-500">Aesthetic Archetype</b>.
      <br />When there are <span class="text-desc">1</span>/<span class="text-desc">2</span>/(<span class="text-desc">3</span> or more) Elation characters on the team, advances the <b class="text-sky-500">Aesthetic Archetype</b>'s action by <span class="text-desc">10%</span>/<span class="text-desc">15%</span>/<span class="text-desc">30%</span> respectively. When there are <span class="text-desc">4</span> or more Elation characters on the team, the <b class="text-sky-500">Aesthetic Archetype</b> gains <span class="text-desc">1</span> extra turn. At the start of this extra turn, the <b class="text-sky-500">Aesthetic Archetype</b> gains <span class="text-desc">30</span> point(s) of <b class="text-blue">Certified Banger</b> and <span class="text-desc">60</span> point(s) of <b class="text-orange-400">Punchline</b>, which are removed at the end of the extra turn.
      <br />While in <b class="text-purple">Deep Learning</b>, Basic ATK <b>Brushstroke: Trace the Severed Stream</b> gets enhanced to <b>Brushstroke: Render the Great Wave</b>. If the <b class="text-sky-500">Aesthetic Archetype</b> is on the Path of Elation, it is instead enhanced to <b>Brushstroke: Imagenate the Starry Night</b>. After attacking, additionally deals {{0}}% <b class="text-hsr-ice">Ice</b> <b class="elation">Elation DMG</b>. This <b class="elation">Elation DMG</b> is calculated based on the <b class="text-sky-500">Aesthetic Archetype</b>'s stats. <b class="text-purple">Deep Learning</b> has <span class="text-desc">3</span> point(s) of <b>Charge</b>. After Pearl uses an Enhanced Basic ATK, <span class="text-desc">1</span> point of <b>Charge</b> is consumed. If no <b>Charge</b> remains after taking action, <b class="text-purple">Deep Learning</b> ends.`,
      value: [{ base: 30, growth: 3, style: 'curved' }],
      level: ult,
      tag: AbilityTag.SUPPORT,
      energy: 5,
      image: 'SkillIcon_1503_Ultra.png',
    },
    talent: {
      trace: `Talent`,
      title: `Grow Grace from Grit`,
      content: `Pearl can use <b class="text-blue">Certified Banger</b> as <b class="text-teal-500">Repellency</b>. Each point of <b class="text-blue">Certified Banger</b> is equivalent to <span class="text-desc">200</span> point(s) of <b class="text-teal-500">Repellency</b>. When an ally target takes DMG, Pearl can consume <b class="text-teal-500">Repellency</b> to offset <span class="text-desc">60%</span> of that DMG for the ally target. Pearl's <b class="text-blue">Certified Banger</b> lasts indefinitely and has a max limit of <span class="text-desc">50</span> point(s).
      <br />When an ally target's current HP percentage is <span class="text-desc">50%</span> or lower, their DMG taken gets reduced by {{0}}%.`,
      value: [{ base: 15, growth: 1.5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.DEFENSE,
      image: 'SkillIcon_1503_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: 'Recast Masterwork in Nacre',
      content: `After using Technique, gains <b class="text-sky-500">Aesthetic Archetype</b>. When switching active characters, <b class="text-sky-500">Aesthetic Archetype</b> transfers to the currently active character. At the start of the next battle, Pearl gains <span class="text-desc">20</span> point(s) of <b class="text-blue">Certified Banger</b> and applies <b class="text-purple">Deep Learning</b> on the character with <b class="text-sky-500">Aesthetic Archetype</b>. This <b class="text-purple">Deep Learning</b> has <span class="text-desc">2</span> Charge. Pearl can only apply <b class="text-purple">Deep Learning</b> on characters other than herself.`,
      tag: AbilityTag.IMPAIR,
      image: 'SkillIcon_1503_Maze.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Panoptic Vision',
      content: `When Pearl's DEF is <span class="text-desc">2400</span> or higher, increases this unit's Elation by <span class="text-desc">32%</span>. For every <span class="text-desc">100</span> DEF exceeding that threshold, increases this unit's Elation by <span class="text-desc">3%</span>. Up to a max of <span class="text-desc">3600</span> excess DEF can be taken into account for this effect. Pearl gains Outgoing Healing Boost, equal to <span class="text-desc">20%</span> of this unit's Elation.`,
      image: 'SkillIcon_1503_SkillTree1.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Sensory Latitude',
      content: `While holding <b class="text-blue">Certified Banger</b>, increases all ally targets' Effect RES by <span class="text-desc">50%</span>. When an ally target's turn begins, Pearl gains <span class="text-desc">5</span> point(s) of <b class="text-blue">Certified Banger</b>, up to a max of <span class="text-desc">50</span> point(s) of <b class="text-blue">Certified Banger</b>. The obtainable amount of <b class="text-blue">Certified Banger</b> resets at the start of Pearl's turn. When using Enhanced Basic ATK or Skill, dispels <span class="text-desc">1</span> debuff(s) from all ally targets.`,
      image: 'SkillIcon_1503_SkillTree2.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Aesthetic Firewall`,
      content: `After entering combat or using Ultimate, if the <b class="text-sky-500">Aesthetic Archetype</b> is an Elation character, their next use of Ultimate regenerates a fixed <span class="text-desc">90</span> Energy for Pearl. This effect cannot stack.`,
      image: 'SkillIcon_1503_SkillTree3.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Nestle That Pearl in Uninked Tides',
      content: `When the number of Elation Path characters on the team equals <span class="text-desc">2</span>/<span class="text-desc">3</span>/(<span class="text-desc">4</span> or more), increases Elation for all allies by <span class="text-desc">10%</span>/<span class="text-desc">20%</span>/<span class="text-desc">60%</span> respectively. If an ally target takes fatal damage, they will not get knocked down. Instead, immediately restores their HP by an amount equal to <span class="text-desc">50%</span> of their Max HP. This effect can trigger <span class="text-desc">2</span> time(s) per battle.`,
      image: 'SkillIcon_1503_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Crop That Dappled Dawn',
      content: `Merrymakes all ally targets' <b class="elation">Elation DMG</b> by <span class="text-desc">15%</span>. When using Ultimate, causes other ally Elation characters (excluding Pearl and <b class="text-sky-500">Aesthetic Archetype</b>) to also trigger the action advance effect. And the <b class="text-blue">Certified Banger</b> and <b class="text-orange-400">Punchline</b> gained at the start of the extra turn provided by the Ultimate increase by <span class="text-desc">100%</span>.`,
      image: 'SkillIcon_1503_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Sketch That Suspended Wave',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic Attack Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1503_Ultra.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Study That Veiled Smile',
      content: `The <b class="text-elation">Elation DMG</b> provided by Elation Skill to all ally targets has its multiplier increased by <span class="text-desc">100%</span> of its original multiplier.`,
      image: 'SkillIcon_1503_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Render Those Starlit Swirls',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1503_BP.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Compute Life From One Shell',
      content: `While in <b class="text-purple">Deep Learning</b>, all ally targets' <b>All-Type RES PEN</b> increases by <span class="text-desc">20%</span>. Pearl's Enhanced Basic ATK additionally deals <span class="text-desc">240%</span> <b class="text-hsr-ice">Ice</b> <b class="elation">Elation DMG</b> which is calculated based on the stats of <b class="text-sky-500">Aesthetic Archetype</b>.`,
      image: 'SkillIcon_1503_Rank6.png',
    },
  }
}
