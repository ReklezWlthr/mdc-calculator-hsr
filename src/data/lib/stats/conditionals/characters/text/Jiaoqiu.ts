import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const jiaoqiuText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Heart Afire',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Jiaoqiu's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Scorch Onslaught`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Jiaoqiu's ATK to one designated enemy target and <b class="text-hsr-fire">Fire DMG</b> equal to {{1}}% of Jiaoqiu's ATK to adjacent targets, with a <span class="text-desc">100%</span> <u>base chance</u> to inflict <span class="text-desc">1</span> stack of <b class="text-red">Ashen Roast</b> on the primary target.`,
      value: [
        { base: 75, growth: 7.5, style: 'curved' },
        { base: 45, growth: 4.5, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Pyrograph Arcanum',
      content: `Sets the number of <b class="text-red">Ashen Roast</b> stacks on enemy targets to the highest number of <b class="text-red">Ashen Roast</b> stacks present on the battlefield. Then, activates a Zone and deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Jiaoqiu's ATK to all enemies.
      <br />While inside the Zone, enemy targets receive {{1}}% increased Ultimate DMG, with a {{2}}% <u>base chance</u> of being inflicted with <span class="text-desc">1</span> stack of <b class="text-red">Ashen Roast</b> when taking action. While the Zone exists, this effect can trigger up to <span class="text-desc">6</span> time(s). And for each enemy target, it can only trigger once per turn. This trigger count resets every time Jiaoqiu uses Ultimate.
      <br />The Zone lasts for <span class="text-desc">3</span> turn(s), and its duration decreases by <span class="text-desc">1</span> at the start of this unit's every turn. If Jiaoqiu gets knocked down, the Zone will also be dispelled.`,
      value: [
        { base: 60, growth: 4, style: 'curved' },
        { base: 9, growth: 0.6, style: 'curved' },
        { base: 50, growth: 1, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Quartet Finesse, Octave Finery`,
      content: `When Jiaoqiu hits an enemy with Basic ATK, Skill or Ultimate, there is a <span class="text-desc">100%</span> <u>base chance</u> to inflict <span class="text-desc">1</span> stack of <b class="text-red">Ashen Roast</b> on them. At <span class="text-desc">1</span> stack, increases DMG received by the enemy by {{0}}%. Then, each subsequent stack increases this by {{1}}%.
      <br /><b class="text-red">Ashen Roast</b> is capped at <span class="text-desc">5</span> stack(s) and lasts for <span class="text-desc">2</span> turn(s).
      <br />When an enemy target is afflicted with <b class="text-red">Ashen Roast</b>, they are also considered as being <b class="text-hsr-fire">Burned</b> at the same time, taking <b class="text-hsr-fire">Fire DoT</b> equal to {{2}}% of Jiaoqiu's ATK at the start of each turn.`,
      value: [
        { base: 7.5, growth: 0.75, style: 'curved' },
        { base: 2.5, growth: 0.25, style: 'curved' },
        { base: 90, growth: 9, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.IMPAIR,
    },
    technique: {
      trace: 'Technique',
      title: 'Fiery Queller',
      content: `After using Technique, creates a Special Dimension that lasts for <span class="text-desc">15</span> second(s). After entering combat with enemies in this Special Dimension, deals <b class="text-hsr-fire">Fire DMG</b> equal to <span class="text-desc">100%</span> of Jiaoqiu's ATK to all enemies, with a <span class="text-desc">100%</span> <u>base chance</u> of applying 1 <b class="text-red">Ashen Roast</b> stack. Only <span class="text-desc">1</span> dimension created by allies can exist at the same time.`,
      tag: AbilityTag.IMPAIR,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Seared Scent',
      content: `While the Zone exists, enemies entering combat will be inflicted with <b class="text-red">Ashen Roast</b>. The number of stacks applied will match the highest number of <b class="text-red">Ashen Roast</b> stacks possessed by any unit while the Zone is active, with a minimum of <span class="text-desc">1</span> stack(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Hearth Kindle',
      content: `For every <span class="text-desc">15%</span> of Jiaoqiu's Effect Hit Rate that exceeds <span class="text-desc">80%</span>, additionally increases ATK by <span class="text-desc">60%</span>, up to <span class="text-desc">240%</span>.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Pyre Cleanse',
      content: `When battle starts, immediately regenerates <span class="text-desc">15</span> Energy.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Pentapathic Transference',
      content: `Allies deal <span class="text-desc">40%</span> increased DMG to enemy targets afflicted with <b class="text-red">Ashen Roast</b>. Whenever inflicting <b class="text-red">Ashen Roast</b> on an enemy target via triggering the Talent's effect, additionally increases the number of <b class="text-red">Ashen Roast</b> stacks applied this time by <span class="text-desc">1</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `From Savor Comes Suffer`,
      content: `When an enemy target is afflicted with <b class="text-red">Ashen Roast</b>, increases the multiplier for the <b class="text-hsr-fire">Fire DoT</b> dealt by <b class="text-red">Ashen Roast</b> to this target by <span class="text-desc">300%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Flavored Euphony Reigns Supreme',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Leisure In, Luster Out',
      content: `When the Zone exists, reduces enemy target's ATK by <span class="text-desc">15%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Duel in Dawn, Dash in Dusk`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Nonamorphic Pyrobind',
      content: `When an enemy target gets defeated, their accumulated <b class="text-red">Ashen Roast</b> stacks will transfer to the enemy with the lowest number of <b class="text-red">Ashen Roast</b> stacks on the battlefield. The maximum stack limit of <b class="text-red">Ashen Roast</b> increases to <span class="text-desc">9</span>, and each <b class="text-red">Ashen Roast</b> stack reduces the target's All-Type RES by <span class="text-desc">3%</span>.`,
    },
  }
}
