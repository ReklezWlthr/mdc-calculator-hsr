import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const gilgameshText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Halfhearted Blow',
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Gilgamesh's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      image: 'SkillIcon_1509_Normal.png',
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Gate of Babylon`,
      content: `Gains <b class="text-violet-400">King's Acknowledgement</b>, allowing this unit to ignore {{0}}% of the target's DEF when dealing DMG, lasting for <span class="text-desc">3</span> turn(s).
      <br />Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{1}}% of Gilgamesh's ATK to one designated enemy, and deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{2}}% of Gilgamesh's ATK to adjacent targets.`,
      value: [
        { base: 15, growth: 1.5, style: 'curved' },
        { base: 140, growth: 14, style: 'curved' },
        { base: 70, growth: 7, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      image: 'SkillIcon_1509_BP.png',
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Enuma Elish',
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Gilgamesh's ATK to all enemies, and additionally deals <span class="text-desc">10</span> instance(s) of DMG, with each instance dealing <b class="text-hsr-lightning">Lightning DMG</b> equal to {{1}}% of Gilgamesh's ATK to one random enemy.`,
      value: [
        { base: 200, growth: 20, style: 'curved' },
        { base: 50, growth: 5, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_1509_Ultra.png',
    },
    talent: {
      trace: 'Talent',
      title: `"Amuse Me to the Fullest"`,
      content: `When a teammate uses their Ultimate, Gilgamesh gains <b class="text-desc">King's Burden</b>, which increases Ultimate DMG dealt by this unit by {{0}}%, lasting for <span class="text-desc">3</span> turn(s).
      <br />Initially, automatically uses Basic ATK at the start of this unit's turn. When another ally target takes action, Gilgamesh gains <span class="text-desc">1</span> point of <b class="text-heal">Interest</b>. For each point of <b class="text-heal">Interest</b> in possession, increases this unit's SPD by <span class="text-desc">10%</span>.
      <br />When <b class="text-heal">Interest</b> reaches <span class="text-desc">10</span> for the first time, Gilgamesh enters the <b class="text-red">Interest Piqued!</b> state. In that state, can only use Skill, lasting for the entire battle. After using Skill, clears this unit's <b class="text-heal">Interest</b>.
      <br />
      <br /><b>"I Grant You Permission To Strike"</b>
      <br />When Gilgamesh or Saber attacks, the attack tally increases by <span class="text-desc">1</span>. After any unit attacks, if the attack tally reaches <span class="text-desc">8</span>, Gilgamesh and Saber launch <u>Joint Follow-Up ATK</u>, dealing <b class="text-hsr-lightning">Lightning DMG</b> equal to {{1}}% of Gilgamesh's ATK and <b class="text-hsr-wind">Wind DMG</b> equal to {{2}}% of Saber's ATK to all enemies, respectively. Then, Gilgamesh gains <span class="text-desc">3</span> <b class="text-heal">Interest</b>. Saber regenerates a fixed <span class="text-desc">120</span> Energy, and the next time she uses Ultimate, the DMG dealt becomes {{3}}% of the original DMG.
      <br />After using <u>Joint Follow-Up ATK</u>, resets the attack tally.`,
      value: [
        { base: 20, growth: 2, style: 'curved' },
        { base: 200, growth: 20, style: 'curved' },
        { base: 300, growth: 30, style: 'curved' },
        { base: 120, growth: 8, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1509_Passive.png',
      parts: [{ title: '"I Grant You Permission To Strike"', tag: AbilityTag.AOE }],
    },
    technique: {
      trace: 'Technique',
      title: `Enkidu`,
      content: `After using Technique, creates <span class="text-desc">1</span> Special Dimension lasting for <span class="text-desc">10</span> second(s). Enemies in the Special Dimension enter the <b>King's Permission</b> state. Enemies in the <b>King's Permission</b> state will cease all actions.
      <br />When entering combat by actively attacking an enemy in the <b>King's Permission</b> state, causes all enemies in the <b>King's Permission</b> state to enter combat, and deals <b class="text-hsr-lightning">Lightning DMG</b> equal to <span class="text-desc">200%</span> of Gilgamesh's ATK to all enemies after entering combat. Gilgamesh also immediately gains <span class="text-desc">3</span> <b class="text-heal">Interest</b>. Only <span class="text-desc">1</span> Dimension Effect created by allies can exist at the same time.`,
      tag: AbilityTag.IMPAIR,
      image: 'SkillIcon_1509_Maze.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Hegemon's Strife`,
      content: `While Gilgamesh is on the field, increases all ally targets' ATK by <span class="text-desc">20%</span> and CRIT DMG by <span class="text-desc">20%</span>. If the target's Max Energy exceeds <span class="text-desc">140</span>, for every <span class="text-desc">1</span> excess point of Max Energy, additionally increases ATK and CRIT DMG by <span class="text-desc">1%</span>, up to a maximum additional increase of <span class="text-desc">100%</span>.`,
      image: 'SkillIcon_1509_SkillTree3.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Hero's Hauteur`,
      content: `During the current battle, for every <span class="text-desc">1</span> point of <b class="text-heal">Interest</b> gained by Gilgamesh, increases his CRIT DMG by <span class="text-desc">25%</span>. This effect can stack up to <span class="text-desc">6</span> time(s).`,
      image: 'SkillIcon_1509_SkillTree2.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Epic's Opening`,
      content: `When Gilgamesh uses Ultimate, gains <span class="text-desc">2</span> <b class="text-heal">Interest</b>. When other ally characters use Ultimates, Gilgamesh additionally gains <span class="text-desc">2</span> <b class="text-heal">Interest</b> and regenerates a fixed amount of Energy equal to <span class="text-desc">30%</span> of the Energy consumed this time.`,
      image: 'SkillIcon_1509_SkillTree1.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: `He Who Saw the Deep`,
      content: `When Gilgamesh holds <b class="text-violet-400">King's Acknowledgement</b>, its DEF-ignoring effect also applies to other teammates, and <b class="text-violet-400">King's Acknowledgement</b> additionally increases Gilgamesh's ATK by <span class="text-desc">60%</span>. When using Skill, additionally regenerates a fixed <span class="text-desc">40</span> Energy.`,
      image: 'SkillIcon_1509_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Wisdom That Encompassed All`,
      content: `When entering combat, Gilgamesh gains <span class="text-desc">5</span> <b class="text-heal">Interest</b>. When using Ultimate, additionally gains <span class="text-desc">5</span> <b class="text-heal">Interest</b>. The DMG multiplier of the Skill <b>Gate of Babylon</b> against the primary target increases by <span class="text-desc">100%</span>, and its DMG multiplier against adjacent targets increases by <span class="text-desc">50%</span>.`,
      image: 'SkillIcon_1509_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Journey That Spanned Far',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
      image: 'SkillIcon_1509_Ultra.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: `King Who Bowed to None`,
      content: `Gilgamesh's Energy Regeneration Rate increases by <span class="text-desc">20%</span>.`,
      image: 'SkillIcon_1509_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Sword That Parted Gods from Man`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1509_BP.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Soul That Bore Friendship',
      content: `Increases the bounce DMG multiplier of the Ultimate <b>Enuma Elish</b> by <span class="text-desc">80%</span>. While Gilgamesh is on the field, increases ally characters' <b>All-Type RES PEN</b> by <span class="text-desc">20%</span>. When a teammate uses Ultimate, Gilgamesh gains <span class="text-desc">1</span> point of <b class="text-desc">Golden Rule</b>, up to a total of <span class="text-desc">3</span> points. When this unit uses Ultimate, consumes all <b class="text-desc">Golden Rule</b> points, and each point of <b class="text-desc">Golden Rule</b> consumed increases the CRIT DMG for the Ultimate DMG dealt by <span class="text-desc">100%</span>.`,
      image: 'SkillIcon_1509_Rank6.png',
    },
  }
}
