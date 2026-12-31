import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const theHertaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Did You Get It',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of The Herta's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Big Brain Energy',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of The Herta's ATK to one designated enemy, and inflicts <span class="text-desc">1</span> stack(s) of <b class="text-hsr-ice">Interpretation</b>. Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of The Herta's ATK to the targets hit by this instance of Skill and their respective adjacent targets. This effect can repeat <span class="text-desc">2</span> times.`,
      value: [{ base: 35, growth: 3.5, style: 'curved' }],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    skill_alt: {
      energy: 30,
      trace: 'Enhanced Skill',
      title: 'Hear Me Out',
      content: `Consumes <span class="text-desc">1</span> stack of <b class="text-desc">Inspiration</b>. Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of The Herta's ATK to one designated enemy and inflicts <span class="text-desc">1</span> stack(s) of <b class="text-hsr-ice">Interpretation</b>. Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of The Herta's ATK to the targets hit by this instance of Skill and their respective adjacent targets, repeating <span class="text-desc">2</span> times. At the end, deals <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of The Herta's ATK to all enemies.`,
      value: [
        { base: 40, growth: 4, style: 'curved' },
        { base: 20, growth: 2, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Told Ya! Magic Happens`,
      content: `Rearranges the numbers of <b class="text-hsr-ice">Interpretation</b> stacks on all enemies, prioritizing the transfer of the higher numbers of <b class="text-hsr-ice">Interpretation</b> stacks to Elite-level targets and above. Then, deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of The Herta's ATK to all enemies. When using Ultimate, increases The Herta's ATK by {{1}}%, lasting for <span class="text-desc">3</span> turn(s). After the use, The Herta immediately takes action and gains <span class="text-desc">1</span> stack of <b class="text-desc">Inspiration</b>. <b class="text-desc">Inspiration</b> can stack up to <span class="text-desc">4</span> time(s). While having <b class="text-desc">Inspiration</b>, enhances Skill to <b>Hear Me Out</b>.`,
      value: [
        { base: 100, growth: 10, style: 'curved' },
        { base: 40, growth: 4, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Hand Them Over`,
      content: `When enemy targets enter combat, The Herta inflicts <span class="text-desc">1</span> stack of <b class="text-hsr-ice">Interpretation</b> on them. At the start of each wave, applies <span class="text-desc">25</span> stack(s) of <b class="text-hsr-ice">Interpretation</b> to a random enemy target, prioritizing Elite-level targets and above. When the Enhanced Skill's primary target has <b class="text-hsr-ice">Interpretation</b>, the multiplier for the DMG dealt increases, with each stack granting an increase of {{0}}%/{{1}}% on the primary target/other targets respectively. If <span class="text-desc">2</span> or more characters follow the Path of Erudition in the team, each stack grants an additional increase of {{0}}%/{{1}}% on the primary target/other targets respectively. <b class="text-hsr-ice">Interpretation</b> can stack up to <span class="text-desc">42</span> time(s). When using the Enhanced Skill, resets the number of <b class="text-hsr-ice">Interpretation</b> stacks on the primary target to <span class="text-desc">1</span>. After the enemy target leaves the field or gets defeated by any unit, <b class="text-hsr-ice">Interpretation</b> will be transferred, prioritizing the transfer to Elite-level targets and above.`,
      value: [
        { base: 4, growth: 0.4, style: 'curved' },
        { base: 2, growth: 0.2, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Vibe Checker',
      content: `After using Technique, increases The Herta's ATK by <span class="text-desc">60%</span> at the start of the next battle, lasting for <span class="text-desc">2</span> turn(s).
      <br />If there are Basic Treasures in this current map, using Technique can mark up to <span class="text-desc">3</span> Basic Treasures' locations.
      <br />After entering battle by using Technique in Simulated Universe or Divergent Universe, at the start of each wave, deals <b class="true">True DMG</b> to enemy targets lower than Elite-level by an amount equal to <span class="text-desc">99%</span> of the targets' Max HP, and deals <b class="true">True DMG</b> to enemy targets at Elite-level and above by an amount equal to <span class="text-desc">30%</span> of the targets' Max HP.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Aloofly Honest`,
      content: `When ally targets attack, inflicts <span class="text-desc">1</span> stack of <b class="text-hsr-ice">Interpretation</b> on the hit enemy target. After attacking, for every <span class="text-desc">1</span> target hit by this attack, regenerates <span class="text-desc">3</span> fixed Energy for The Herta, counting up to a maximum of <span class="text-desc">5</span> targets. When using Enhanced Skill, if the primary target's <b class="text-hsr-ice">Interpretation</b> stack reaches <span class="text-desc">42</span>, increases the Ice DMG dealt by The Herta by <span class="text-desc">50%</span>, lasting until the end of this attack.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Message From Beyond the Veil`,
      content: `When entering battle, if the team has <span class="text-desc">2</span> or more Erudition characters, increases all allies' CRIT DMG by <span class="text-desc">80%</span>. And the Trace <b>Aloofly Honest</b> counts at least <span class="text-desc">3</span> target(s) when calculating the number of targets hit. After attacking, applies <span class="text-desc">1</span> <b class="text-hsr-ice">Interpretation</b> stack(s) to the target that has the highest existing <b class="text-hsr-ice">Interpretation</b> stacks among the hit enemy targets. If the attacker is an Erudition character, then additionally applies <span class="text-desc">2</span> <b class="text-hsr-ice">Interpretation</b> stack(s).`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Starved Landscape of Vacua`,
      content: `For every <span class="text-desc">1</span> stack of <b class="text-hsr-ice">Interpretation</b> inflicted on enemy targets, The Herta gains <span class="text-desc">1</span> stack of <b class="text-hsr-quantum">Answer</b>, up to a max of <span class="text-desc">99</span> stack(s). When using Ultimate, each <b class="text-hsr-quantum">Answer</b> stack increases this instance of Ultimate's DMG multiplier by <span class="text-desc">1%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Night at Shorefall`,
      content: `When the Enhanced Skill calculates the number of <b class="text-hsr-ice">Interpretation</b> stacks, additionally counts <span class="text-desc">50%</span> of the number of <b class="text-hsr-ice">Interpretation</b> stacks on the <span class="text-desc">1</span> target with the most stacks among the primary target and adjacent targets. When <b class="text-hsr-ice">Interpretation</b> is reset by using the Enhanced Skill, its stack number is reset to <span class="text-desc">15</span> instead.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Wind Through Keyhole`,
      content: `After The Herta enters combat or uses Ultimate, additionally gains <span class="text-desc">1</span> <b class="text-desc">Inspiration</b> stack. After using Enhanced Skill, advances The Herta's next action by <span class="text-desc">35%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Door into Summer`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'The Sixteenth Keys',
      content: `The SPD of Erudition characters in the team increases by <span class="text-desc">12%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Bitter Pill of Truth`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Sweet Lure of Answer',
      content: `The Herta's <b class="text-hsr-ice">Ice RES PEN</b> increases by <span class="text-desc">20%</span>. When the number of enemy targets on the field is <span class="text-desc">(≥3)</span>/<span class="text-desc">2</span>/<span class="text-desc">1</span>, Ultimate's DMG multiplier increases by <span class="text-desc">140%</span>/<span class="text-desc">250%</span>/<span class="text-desc">400%</span> respectively.`,
    },
  }
}
