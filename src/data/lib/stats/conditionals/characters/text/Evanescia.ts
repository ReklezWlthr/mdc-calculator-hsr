import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { Banger, ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'

export const evanesciaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, elation } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'Syllabus: Pop Quiz',
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Evanescia's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      energy: 20,
      image: 'SkillIcon_1505_Normal.png',
    },
    skill: {
      trace: 'Skill',
      title: `Discipline: Final Verdict`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Evanescia's ATK to one designated enemy target and <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Evanescia's ATK to adjacent targets. Additionally gains <span class="text-desc">10</span> <b class="text-orange-400">Punchline</b>.`,
      value: [
        { base: 150, growth: 15, style: 'curved' },
        { base: 75, growth: 7.5, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
      energy: 30,
      image: 'SkillIcon_1505_BP.png',
    },
    summon_skill: {
      participantId: 146,
      trace: 'Elation Skill',
      title: 'Scarlet: Elation or Execution',
      content: `Deals {{0}}% <b class="text-hsr-physical">Physical</b> <b class="elation">Elation DMG</b> to all enemies and additionally gains <span class="text-desc">5</span> point(s) of <b class="text-blue">Certified Banger</b>.`,
      value: [{ base: 55, growth: 5.5, style: 'curved' }],
      level: elation,
      tag: AbilityTag.AOE,
      energy: 5,
      image: 'SkillIcon_1505_Elation.png',
    },
    ult: {
      trace: 'Ultimate',
      title: `Swordsong: Absolution Denied`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Evanescia's ATK to all enemy targets, then deals <span class="text-desc">5</span> instances of DMG, with each instance dealing <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Evanescia's ATK to one random enemy.`,
      value: [
        { base: 80, growth: 8, style: 'curved' },
        { base: 72, growth: 6.8, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
      energy: 5,
      image: 'SkillIcon_1505_Ultra.png',
    },
    talent: {
      trace: `Talent`,
      title: `Youth: Halcyon Evermore`,
      content: `Evanescia gains Elation equal to <span class="text-desc">20%</span> of CRIT DMG. When Evanescia gains Energy, she will simultaneously gain an equal amount of <b class="text-blue">Certified Banger</b>. When Evanescia gains <b class="text-blue">Certified Banger</b>, she will simultaneously gain an equal amount of Energy. The amount of <b class="text-blue">Certified Banger</b> taken into calculation via this method in a single instance cannot exceed <span class="text-desc">100</span> points in a single instance.
      <br />After accumulating <span class="text-desc">240</span> Energy, she consumes this accumulation of <span class="text-desc">240</span>, and <b>Master Fox</b> launches <u>Follow-Up ATK</u>, dealing <b class="text-hsr-physical">Physical DMG</b> equal to {{4}}% of Evanescia's ATK to all enemies, and regenerates <span class="text-desc">10</span> Energy for Evanescia. Each instance of Energy regeneration grants up to an accumulation <span class="text-desc">240</span> Energy. While Evanescia holds <b class="text-blue">Certified Banger</b>:
      <br />Using Skill can deal {{0}}% <b class="text-hsr-physical">Physical</b> <b class="elation">Elation DMG</b> to the attacked enemy targets.
      <br />Using Ultimate can deal {{1}}% <b class="text-hsr-physical">Physical</b> <b class="elation">Elation DMG</b> to all enemies and also deals {{2}}% <b class="text-hsr-physical">Physical</b> <b class="elation">Elation DMG</b> to the enemy targets that have been randomly dealt DMG by Ultimate. When Ultimate deals <b class="elation">Elation DMG</b>, the amount of <b class="text-blue">Certified Banger</b> taken into account is at least equal to Max Energy.
      <br /><b>Master Fox</b>'s <u>Follow-Up ATK</u> deals {{3}}% <b class="text-hsr-physical">Physical</b> <b class="elation">Elation DMG</b> to all enemies.`,
      value: [
        { base: 8, growth: 0.8, style: 'curved' },
        { base: 12, growth: 1.2, style: 'curved' },
        { base: 14, growth: 1.4, style: 'curved' },
        { base: 12.5, growth: 1.25, style: 'curved' },
        { base: 50, growth: 5, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1505_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: 'Petalfall: Floral Reminiscence',
      content: `Immediately attacks all enemies within a certain range. After entering combat, deals <b class="text-hsr-physical">Physical DMG</b> equal to <span class="text-desc">100%</span> of Evanescia's ATK to all enemies and gains <span class="text-desc">20</span> point(s) of <b class="text-blue">Certified Banger</b>.`,
      tag: AbilityTag.SUMMON,
      image: 'SkillIcon_1505_Maze.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Watch All Revels',
      content: `Increases Evanescia's CRIT Rate by <span class="text-desc">30%</span>. When there are <span class="text-desc">(≥3)</span>/<span class="text-desc">2</span>/<span class="text-desc">1</span> enemy target(s) on the field, the Ultimate's bounce count increases by <span class="text-desc">1</span>/<span class="text-desc">2</span>/<span class="text-desc">4</span>. When a teammate with an Elation Skill Participant ID lower than Evanescia's gains <b class="text-blue">Certified Banger</b>, Evanescia converts <span class="text-desc">50%</span> of it into her own <b class="text-blue">Certified Banger</b>.`,
      image: 'SkillIcon_1505_SkillTree1.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Weigh All Truths',
      content: `When <b>Master Fox</b> uses an attack, it additionally inflicts Vulnerability on the target, increasing the DMG they take by <span class="text-desc">12%</span> for <span class="text-desc">3</span> turn(s).`,
      image: 'SkillIcon_1505_SkillTree2.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Best All Blooms',
      content: `When a teammate's <b class="text-blue">Certified Banger</b> ends, Evanescia converts <span class="text-desc">50%</span> of it into her own <b class="text-blue">Certified Banger</b>.`,
      image: 'SkillIcon_1505_SkillTree3.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Home: A Prayer in Dance',
      content: `Increases <b>All-Type RES PEN</b> by <span class="text-desc">20%</span>. After <b>Master Fox</b> uses an attack, additionally triggers <span class="text-desc">1</span> instance of Elation Skill. Elation Skill additionally grants this unit <span class="text-desc">10</span> <b class="text-blue">Certified Banger</b> point(s).`,
      image: 'SkillIcon_1505_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Voyage: A Wish for Everbloom',
      content: `CRIT DMG increases by <span class="text-desc">36%</span>. When triggering the <b class="text-blue">Certified Banger</b> gain effect from the Trace <b>Watch All Revels</b>/<b>Best All Blooms</b>, additionally gains <b class="text-blue">Certified Banger</b> equal to <span class="text-desc">50%</span>/<span class="text-desc">100%</span> of the <b class="text-blue">Certified Banger</b> gained this time.`,
      image: 'SkillIcon_1505_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Blade: A Feast on Evils`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic Attack Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1505_Ultra.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Meadow: A Ruin by Vice',
      content: `Evanescia's DMG dealt ignores <span class="text-desc">15%</span> of the enemy targets' DEF.`,
      image: 'SkillIcon_1505_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Arcadia: A Glimpse of Fates',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1505_BP.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Maiden: A Step into Dreams',
      content: `The duration of Evanescia's <b class="text-blue">Certified Banger</b> increases by <span class="text-desc">1</span> turn(s). The <b class="elation">Elation DMG</b> dealt by Evanescia merrymakes by <span class="text-desc">15%</span>. For every <span class="text-desc">100</span> points of <b class="text-blue">Certified Banger</b> possessed, it additionally merrymakes by <span class="text-desc">2%</span>. Up to <span class="text-desc">1,000</span> points of <b class="text-blue">Certified Banger</b> can be taken into account. After using her Ultimate for the first time upon entering combat, regenerates a fixed amount of <span class="text-desc">120</span> Energy for Evanescia. This effect can trigger <span class="text-desc">1</span> time for every <span class="text-desc">4</span> more instances of Ultimate used.`,
      image: 'SkillIcon_1505_Rank6.png',
    },
  }
}
