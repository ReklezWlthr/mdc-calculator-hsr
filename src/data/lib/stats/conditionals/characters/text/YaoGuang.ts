import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { Banger, ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'

export const yaoGuangText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, elation } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'Whistlebolt Sings Joy',
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Yao Guang's ATK to one designated enemy and <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Yao Guang's ATK to enemies adjacent to it. Increases Energy regenerated from Basic ATK to <span class="text-desc">30</span>.`,
      value: [
        { base: 45, growth: 9, style: 'linear' },
        { base: 15, growth: 3, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      sp: 1,
      energy: 30,
      image: 'SkillIcon_1502_Normal.png',
    },
    skill: {
      trace: 'Skill',
      title: `Decalight Unveils All`,
      content: `Deploys a Zone for <span class="text-desc">3</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of this unit's every turn. While the Zone is active, increases all allies' Elation by an amount equal to {{0}}% of Yao Guang's Elation. After Yao Guang uses Basic ATK or Skill, gains <span class="text-desc">3</span> <b class="text-orange-400">Punchline</b>.`,
      value: [{ base: 10, growth: 1, style: 'curved' }],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
      energy: 30,
      image: 'SkillIcon_1502_BP.png',
    },
    summon_skill: {
      participantId: 116,
      trace: 'Elation Skill',
      title: 'Let Thy Fortune Burst in Flames',
      content: `Inflicts <b class="text-red">Woe's Whisper</b> on all enemies, lasting for <span class="text-desc">3</span> turn(s). Enemy targets under the <b class="text-red">Woe's Whisper</b> state take <span class="text-desc">16%</span> increased DMG. Deals {{0}}% <b class="text-hsr-physical">Physical <b class="elation">Elation DMG</b></b> to all enemies. Then, deals <span class="text-desc">5</span> instance(s) of {{1}}% <b class="text-hsr-physical">Physical <b class="elation">Elation DMG</b></b> to one random enemy.`,
      value: [
        { base: 50, growth: 5, style: 'curved' },
        { base: 10, growth: 1, style: 'curved' },
      ],
      level: elation,
      tag: AbilityTag.AOE,
      energy: 5,
      image: 'SkillIcon_1502_Elation.png',
    },
    ult: {
      trace: 'Ultimate',
      title: 'Hexagram of Feathered Fortune',
      content: `Gains <span class="text-desc">5</span> <b class="text-orange-400">Punchline</b>. <b class="text-aha">Aha</b> immediately gains <span class="text-desc">1</span> extra turn where a fixed amount of <span class="text-desc">20</span> <b class="text-orange-400">Punchline(s)</b> is taken into account. This turn, does not consume <b class="text-orange-400">Punchline(s)</b>, and increases all allies' <b>All-Type RES PEN</b> by {{0}}% for <span class="text-desc">3</span> turn(s).`,
      value: [{ base: 10, growth: 1, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
      energy: 5,
      image: 'SkillIcon_1502_Ultra.png',
    },
    talent: {
      trace: `Talent`,
      title: `Behold Wherever Light Unfolds`,
      content: `When Yao Guang is in possession of <b class="text-blue">Certified Banger</b>:
      <br />After an ally target uses an attack, triggers the <b class="text-desc">Great Boon</b> effect after using an attack, dealing <span class="text-desc">1</span> instance of {{0}}% <b class="elation">Elation DMG</b> of the corresponding Type to <span class="text-desc">1</span> random target hit. If Skill Points are consumed during this attack, additionally triggers <b class="text-desc">Great Boon</b> <span class="text-desc">1</span> additional time.
      <br />When triggering the <b class="text-desc">Great Boon</b> effect, if the attacker's Elation is lower than Yao Guang's, this instance of <b class="elation">Elation DMG</b> will use Yao Guang's Elation for calculation.
      <br />Triggering the <b class="text-desc">Great Boon</b> effect is not considered as using an attack.`,
      value: [{ base: 12, growth: 1.2, style: 'curved' }],
      level: talent,
      tag: AbilityTag.SUPPORT,
      image: 'SkillIcon_1502_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: 'Untethered Glimmer Sails Far',
      content: `After using the Technique, automatically triggers Skill <span class="text-desc">1</span> time at the start of the next battle without consuming any Skill Points. When Yao Guang is in the team, breaking destructible objects immediately grants <b>Fortune Pouch</b>, up to <span class="text-desc">8</span> within every Earth Week.`,
      tag: AbilityTag.SUPPORT,
      image: 'SkillIcon_1502_Maze.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Amaze-In Grace',
      content: `When Yao Guang's SPD is <span class="text-desc">120</span> or higher, increases this unit's Elation by <span class="text-desc">30%</span>. For every <span class="text-desc">1</span> points of SPD exceeded, increases this unit's Elation by <span class="text-desc">1%</span>. Up to a max of <span class="text-desc">200</span> excess SPD can be taken into account for this effect.`,
      image: 'SkillIcon_1502_SkillTree1.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Poised and Sated',
      content: `Increases this unit's CRIT DMG by <span class="text-desc">60%</span>. After using Elation Skill, recovers <span class="text-desc">1</span> Skill Point(s) for the team.`,
      image: 'SkillIcon_1502_SkillTree2.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Felicity Ensemble',
      content: `When Yao Guang obtains <b class="text-blue">Certified Banger</b>, its duration increases by <span class="text-desc">1</span> turn(s).`,
      image: 'SkillIcon_1502_SkillTree3.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Chuckle Chimes Where Jade Falls',
      content: `In <b class="text-aha">Aha</b>'s extra turn triggered by Ultimate, the fixed amount of <b class="text-orange-400">Punchline</b> taken into account increases to <span class="text-desc">40</span>. When all all targets deal <b class="elation">Elation DMG</b>, ignores <span class="text-desc">20%</span> of the target's DEF.`,
      image: 'SkillIcon_1502_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Blind Arrows Guided by Feathers',
      content: `While the Zone is active, increases all ally targets' SPD by <span class="text-desc">12%</span>, and additionally increases Elation by <span class="text-desc">16%</span>.`,
      image: 'SkillIcon_1502_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Auspices Mirrored In Decalight',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic Attack Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1502_BP.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Threads of Fate Colored by Plumes',
      content: `In <b class="text-aha">Aha</b>'s extra turn triggered by Yao Guang's Ultimate, the DMG dealt by all ally characters' Elation Skill becomes <span class="text-desc">150%</span> of the original DMG.`,
      image: 'SkillIcon_1502_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Bejeweled in Radiant Grace',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1502_Ultra.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Ferried Along the Astral Arc',
      content: `All ally targets' <b class="elation">Elation DMG</b> merrymakes by <span class="text-desc">25%</span>. Increases the DMG multiplier of Yao Guang's Elation Skill by <span class="text-desc">100%</span> of the original multiplier.`,
      image: 'SkillIcon_1502_Rank6.png',
    },
  }
}
