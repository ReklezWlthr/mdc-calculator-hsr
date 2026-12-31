import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const acheronText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'Trilateral Wiltcross',
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Acheron's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      trace: 'Skill',
      title: 'Octobolt Flash',
      content: `Gains <span class="text-desc">1</span> point(s) of <b class="text-hsr-lightning">Slashed Dream</b>. Inflicts <span class="text-desc">1</span> stack(s) of <b class="text-hsr-fire">Crimson Knot</b> on one designated enemy target, dealing <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Acheron's ATK to this target, as well as <b class="text-hsr-lightning">Lightning DMG</b> equal to {{1}}% of Acheron's ATK to adjacent targets.`,
      value: [
        { base: 80, growth: 8, style: 'curved' },
        { base: 30, growth: 3, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      trace: 'Ultimate',
      title: 'Slashed Dream Cries in Red',
      content: `Sequentially unleash <b>Rainblade</b> <span class="text-desc">3</span> times and <b>Stygian Resurge</b> <span class="text-desc">1</span> time, dealing <b class="text-hsr-lightning">Lightning DMG</b> up to {{0}}% of Acheron's ATK to one designated enemy target, as well as <b class="text-hsr-lightning">Lightning DMG</b> up to {{1}}% of Acheron's ATK to other targets.
      <br />
      <br /><b>Rainblade</b>: Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{2}}% of Acheron's ATK to one designated enemy target and removes up to <span class="text-desc">3</span> stacks of <b class="text-hsr-fire">Crimson Knot</b> from the target. When <b class="text-hsr-fire">Crimson Knot</b> is removed, immediately deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{3}}% of Acheron's ATK to all enemies. For every stack of <b class="text-hsr-fire">Crimson Knot</b> removed, this DMG Multiplier is additionally increased, up to a maximum of {{4}}%.
      <br />
      <br /><b>Stygian Resurge</b>: Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{5}}% of Acheron's ATK to all enemies and remove all <b class="text-fuchsia-300">Crimson Knots</b>.
      <br /><b class="text-hsr-fire">Crimson Knot</b> cannot be applied to enemies during the Ultimate.`,
      value: [
        { base: 223.2, growth: 14.88, style: 'curved' },
        { base: 180, growth: 12, style: 'curved' },
        { base: 14.4, growth: 0.96, style: 'curved' },
        { base: 9, growth: 0.6, style: 'curved' },
        { base: 36, growth: 2.4, style: 'curved' },
        { base: 72, growth: 4.8, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: 'Atop Rainleaf Hangs Oneness',
      content: `When <b class="text-hsr-lightning">Slashed Dream</b> reaches <span class="text-desc">9</span> point(s), the Ultimate can be activated. During the Ultimate, reduces enemies' Toughness regardless of Weakness Types and reduces all enemies' <b>All-Type RES</b> by {{0}}%, lasting until the end of the Ultimate.
      <br />When any unit inflicts debuffs on an enemy target while using their ability, Acheron gains <span class="text-desc">1</span> point of <b class="text-hsr-lightning">Slashed Dream</b> and inflicts <span class="text-desc">1</span> stack of <b class="text-hsr-fire">Crimson Knot</b> on a target. If debuffs are inflicted on multiple targets, then the <span class="text-desc">1</span> stack of <b class="text-hsr-fire">Crimson Knot</b> will be inflicted on the enemy target with the most <b class="text-hsr-fire">Crimson Knot</b> stacks. This effect can only trigger once for every ability use.
      <br />After an enemy target exits the field or gets defeated by any unit while Acheron is on the field, their <b class="text-hsr-fire">Crimson Knot</b> stacks will be transferred to the enemy target with the most <b class="text-hsr-fire">Crimson Knot</b> stacks on the whole field.`,
      value: [{ base: 10, growth: 1, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Quadrivalent Ascendance',
      content: `Immediately attacks the enemy. At the start of each wave, gains <b class="text-purple-300">Quadrivalent Ascendance</b>, dealing <b class="text-hsr-lightning">Lightning DMG</b> equal to <span class="text-desc">200%</span> of Acheron's ATK to all enemies and reducing Toughness of all enemies irrespective of Weakness Types. When breaking Weaknesses, triggers the <b class="text-hsr-lightning">Lightning</b> Weakness Break effect.
      <br /><b class="text-purple-300">Quadrivalent Ascendance</b>: After using the Ultimate, Acheron gains <span class="text-desc">1</span> point(s) of <b class="text-hsr-lightning">Slashed Dream</b> and inflicts <span class="text-desc">1</span> stack(s) of <b class="text-hsr-fire">Crimson Knot</b> on a single random enemy.
      <br />If attacking a normal enemy, immediately defeats them without entering combat. When not hitting enemies, no Technique Points are consumed.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Red Oni',
      content: `When battle starts, immediately gains <span class="text-desc">5</span> point(s) of <b class="text-hsr-lightning">Slashed Dream</b> and applies <span class="text-desc">5</span> stack(s) of <b class="text-hsr-fire">Crimson Knot</b> to a random enemy. When <b class="text-hsr-lightning">Slashed Dream</b> reaches its upper limit, for every point of <b class="text-hsr-lightning">Slashed Dream</b> that exceeds the limit, gains <span class="text-desc">1</span> stack of <b class="text-purple-300">Quadrivalent Ascendance</b>. Enables <b class="text-purple-300">Quadrivalent Ascendance</b> to stack up to <span class="text-desc">3</span> time(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'The Abyss',
      content: `When there are <span class="text-desc">1</span> or <span class="text-desc">2</span> Nihility characters other than Acheron in the team, the DMG dealt by Acheron's Basic ATK, Skill, and Ultimate increases to <span class="text-desc">115%</span> or <span class="text-desc">160%</span> of the original DMG respectively.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Thunder Core',
      content: `When the Ultimate's <b>Rainblade</b> hits enemy targets that have <b class="text-hsr-fire">Crimson Knot</b>, the DMG dealt by Acheron increases by <span class="text-desc">30%</span>, stacking up to <span class="text-desc">3</span> time(s) and lasting for <span class="text-desc">3</span> turn(s). And when <b>Stygian Resurge</b> triggers, additionally deals DMG for <span class="text-desc">6</span> times. Each time deals <b class="text-hsr-lightning">Lightning DMG</b> equal to <span class="text-desc">25%</span> of Acheron's ATK to a single random enemy and is considered as Ultimate DMG.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Silenced Sky Spake Sooth',
      content: `When dealing DMG to debuffed enemies, increases CRIT Rate by <span class="text-desc">18%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Mute Thunder in Still Tempest',
      content: `The number of Nihility characters required for the Trace <b>The Abyss</b> to achieve its highest possible effect is reduced by <span class="text-desc">1</span>. When this unit's turn starts, gains <span class="text-desc">1</span> point of <b class="text-hsr-lightning">Slashed Dream</b> and inflicts <span class="text-desc">1</span> stack of <b class="text-hsr-fire">Crimson Knot</b> on the enemy with the most <b class="text-hsr-fire">Crimson Knot</b> stacks.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Frost Bites in Death',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Shrined Fire for Mirrored Soul',
      content: `When enemy targets enter combat, inflicts them with the Ultimate DMG Vulnerability, increasing the amount of Ultimate DMG they take by <span class="text-desc">8%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Strewn Souls on Erased Earths',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Apocalypse, the Emancipator',
      content: `Increases the <b>All-Type RES PEN</b> for the Ultimate DMG dealt by Acheron by <span class="text-desc">20%</span>. The DMG dealt by Basic ATK and Skill will also be considered as Ultimate DMG and can Reduce enemy Toughness regardless of Weakness Types. When breaking Weaknesses, triggers the <b class="text-hsr-lightning">Lightning</b> Weakness Break effect.`,
    },
    ex: {
      trace: 'Affinitive Eidolon',
      title: 'A Glance Through Rime to Bone',
      content: `After a teammate attacks an enemy target with <b class="text-hsr-fire">Crimson Knot</b>, Acheron launches <u>Follow-Up ATK</u>, dealing <b class="text-hsr-lightning">Lightning DMG</b> equal to <span class="text-desc">300%</span> of Acheron's ATK to all enemies. Then, deals <span class="text-desc">6</span> instances of DMG, with each hit dealing <b class="text-hsr-lightning">Lightning DMG</b> equal to <span class="text-desc">80%</span> of Acheron's ATK to one random enemy. Gains <span class="text-desc">1</span> point(s) of <b class="text-hsr-lightning">Slashed Dream</b> and inflicts <span class="text-desc">1</span> stack(s) of <b class="text-hsr-fire">Crimson Knot</b> on the enemy target with the most <b class="text-hsr-fire">Crimson Knot</b>. When this instance of <u>Follow-Up ATK</u> deals DMG, it is considered as dealing Ultimate DMG.
      <br />This effect can trigger up to <span class="text-desc">1</span> time(s) per turn. The trigger count resets at the start of Acheron's turn. The Trace <b>The Abyss</b> will also take effect on this instance of <u>Follow-Up ATK</u>.`,
      image: `SkillIcon_1308_ExRank01.png`,
    },
  }
}
