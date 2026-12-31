import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { Banger, ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'

export const aventurineSPText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, elation } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'Dead Center, the Torrent Hits',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Aventurine • Waveflair's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      energy: 20,
      image: 'SkillIcon_1513_Normal.png',
    },
    skill: {
      trace: 'Skill',
      title: 'Kill Shot, the Sands Boil',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Aventurine • Waveflair's ATK to all enemies. Gains <span class="text-desc">4</span> <b class="text-orange-400">Punchline</b> and <span class="text-desc">4</span> <b class="text-green-300">Fervor</b>.`,
      value: [{ base: 120, growth: 12, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
      image: 'SkillIcon_1513_BP.png',
    },
    summon_skill: {
      participantId: 156,
      trace: 'Elation Skill',
      title: `Cheers! To Summer's Blaze`,
      content: `Deals {{0}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to all enemies, and additionally deals <span class="text-desc">10</span> instance(s) of DMG, with each instance dealing {{1}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to one random enemy.`,
      value: [
        { base: 30, growth: 3, style: 'curved' },
        { base: 9, growth: 0.9, style: 'curved' },
      ],
      level: elation,
      tag: AbilityTag.AOE,
      energy: 5,
      image: 'SkillIcon_1513_Elation.png',
    },
    summon_skill_alt: {
      participantId: 156,
      trace: 'Enhanced Elation Skill',
      title: `All In! To Summer's Blaze`,
      content: `Deals {{0}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to all enemies, and additionally deals <span class="text-desc">10</span> instances of DMG, with each instance dealing {{1}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to one random enemy. Consumes all <b class="text-green-300">Fervor</b> upon use. For every <span class="text-desc">1</span> point of <b class="text-green-300">Fervor</b> consumed, additionally deals <span class="text-desc">1</span> instance of {{2}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to one random enemy.`,
      value: [
        { base: 30, growth: 3, style: 'curved' },
        { base: 9, growth: 0.9, style: 'curved' },
        { base: 10.5, growth: 1.05, style: 'curved' },
      ],
      level: elation,
      tag: AbilityTag.AOE,
      energy: 30,
      image: 'SkillIcon_1513_Elation02.png',
    },
    ult: {
      trace: 'Ultimate',
      title: `Grand Slam, Crest That High Tide`,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Aventurine • Waveflair's ATK to all enemies. Gains <span class="text-desc">6</span> <b class="text-orange-400">Punchline</b> and <span class="text-desc">8</span> <b class="text-green-300">Fervor</b>. Increases this unit's SPD by {{1}}%, lasting for <span class="text-desc">4</span> turn(s).`,
      value: [
        { base: 240, growth: 16, style: 'curved' },
        { base: 12, growth: 1.8, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
      energy: 5,
      image: 'SkillIcon_1513_Ultra.png',
    },
    talent: {
      trace: `Talent`,
      title: `Ante Up, the Abyss Answers`,
      content: `The duration of Aventurine • Waveflair's <b class="text-blue">Certified Banger</b> increases by <span class="text-desc">1</span> turn. After a teammate uses an attack, Aventurine • Waveflair gains <span class="text-desc">1</span> <b class="text-green-300">Fervor</b> and <span class="text-desc">1</span> <b class="text-orange-400">Punchline</b>. <b class="text-green-300">Fervor</b> is capped at <span class="text-desc">30</span> points.
      <br />When <b class="text-green-300">Fervor</b> reaches <span class="text-desc">10</span>, Aventurine • Waveflair uses <span class="text-desc">1</span> instance of <b>Cheers! To Summer's Blaze</b> that takes into account a fixed amount of <span class="text-desc">20</span> <b class="text-orange-400">Punchline</b>. After this use, the next Elation Skill used by this unit in the <b class="text-aha">Aha Instant</b> gets enhanced into <b>All In! To Summer's Blaze</b>.
      <br />While Aventurine • Waveflair holds <b class="text-blue">Certified Banger</b>, Skill additionally deals {{0}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to all enemies, and Ultimate additionally deals {{1}}% <b class="text-hsr-quantum">Quantum</b> <b class="elation">Elation DMG</b> to all enemies.`,
      value: [
        { base: 20, growth: 2, style: 'curved' },
        { base: 36, growth: 3.6, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1513_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: 'Make Waves in Still Waters',
      content: `Moves forward rapidly for a set distance, attacking all enemies in contact and blocking all incoming attacks. After entering combat via actively attacking enemies, deals <b class="text-hsr-quantum">Quantum DMG</b> to all enemies equal to <span class="text-desc">100%</span> of Aventurine • Waveflair's ATK, and gains <span class="text-desc">2</span> <b class="text-green-300">Fervor</b> and <span class="text-desc">20</span> <b class="text-blue">Certified Banger</b>. Technique Points are not consumed if no enemies are hit.`,
      tag: AbilityTag.IMPAIR,
      image: 'SkillIcon_1513_Maze.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Party in Perfect Paradise',
      content: `When SPD is <span class="text-desc">140</span> or higher, increases this unit's Elation by <span class="text-desc">30%</span>. For every <span class="text-desc">1</span> SPD exceeding that threshold, additionally increases this unit's Elation by <span class="text-desc">1%</span>. Up to a max of <span class="text-desc">200</span> excess SPD can be taken into account for this effect.`,
      image: 'SkillIcon_1513_SkillTree1.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Revel in Raging Tides',
      content: `At the start of the battle, if there are other Elation characters in the team besides Aventurine • Waveflair, while Aventurine • Waveflair is on the field, increases all allies' Elation by <span class="text-desc">20%</span>, with Aventurine • Waveflair's Elation additionally increases by <span class="text-desc">80%</span>.
      <br />At the start of the battle, if Aventurine • Waveflair is the only Elation character in the team, when Aventurine • Waveflair deals DMG using his Elation Skill, it is considered as launching a <u>Follow-Up ATK</u>. After a teammate uses an attack, Aventurine • Waveflair gains <span class="text-desc">2</span> point(s) of <b class="text-blue">Certified Banger</b> and <span class="text-desc">1</span> <b class="text-orange-400">Punchline(s)</b>, and increases <b class="text-aha">Aha</b>'s SPD by <span class="text-desc">25</span>. The SPD Boost effect lasts until the end of <b class="text-aha">Aha Instant</b>.`,
      image: 'SkillIcon_1513_SkillTree2.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Sift Through Gilded Dreams`,
      content: `Increases CRIT DMG by <span class="text-desc">48%</span>. After a teammate uses Basic ATK, Skill, <u>Follow-Up ATK</u>, or Ultimate, all allies' CRIT DMG increases by <span class="text-desc">48%</span>, lasting for <span class="text-desc">3</span> turn(s), and Aventurine • Waveflair additionally gains <span class="text-desc">2</span> <b class="text-green-300">Fervor</b>. This effect can trigger up to <span class="text-desc">6</span> time(s), and the trigger count resets when Aventurine • Waveflair uses Skill.`,
      image: 'SkillIcon_1513_SkillTree3.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'A Holiday on the Line',
      content: `Increases <b>All-Type RES PEN</b> by <span class="text-desc">24%</span>.
      <br />Talent gets enhanced: When <b class="text-green-300">Fervor</b> reaches <span class="text-desc">10/20/30</span> points, immediately uses <b>Cheers! To Summer's Blaze</b>.`,
      image: 'SkillIcon_1513_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Idle as the Turning Tide',
      content: `Increases the upper limit of <b class="text-green-300">Fervor</b> to <span class="text-desc">50</span> points. <b class="text-green-300">Fervor</b> reaching <span class="text-desc">40/50</span> points can also trigger the Talent to use <b>Cheers! To the Blazing Summer</b>. After using Elation Skill, additionally gains <span class="text-desc">4</span> <b class="text-green-300">Fervor</b>.`,
      image: 'SkillIcon_1513_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'A Rendezvous Served Chilled',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1513_BP.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Sunlight Runs No Tab',
      content: `When Aventurine • Waveflair uses Skill, enables the DMG dealt by all allies to ignore <span class="text-desc">18%</span> of enemy targets' DEF, lasting for <span class="text-desc">3</span> turn(s).`,
      image: 'SkillIcon_1513_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Into the Eye of the Jackpot',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1513_Ultra.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'The Past in Fast Lane',
      content: `<b class="elation">Elation DMG</b> dealt by Aventurine • Waveflair merrymakes by <span class="text-desc">25%</span>. After Aventurine • Waveflair uses his Elation Skill <span class="text-desc">2</span> time(s), all subsequent Elation Skills used become <b>All In! To Summer's Blaze</b>. And when using the Elation Skill <b>All In! To Summer's Blaze</b> to additionally deal DMG outside of <b class="text-aha">Aha Instant</b>, it no longer consumes <b class="text-green-300">Fervor</b>.`,
      image: 'SkillIcon_1513_Rank6.png',
    },
  }
}
