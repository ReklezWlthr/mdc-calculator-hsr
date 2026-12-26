import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { Banger, ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'

export const sparxieText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, elation } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'Cat Got Your Flametongue?',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Sparxie's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      energy: 20,
      image: 'SkillIcon_1501_Normal.png',
    },
    normal_alt: {
      trace: 'Enhanced Basic ATK',
      title: 'Bloom! Winner Takes All',
      content: `Finalizes the livestream. Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Sparxie's ATK to one designated enemy, and <b class="text-hsr-fire">Fire DMG</b> equal to {{1}}% of Sparxie's ATK to adjacent targets.`,
      value: [
        { base: 50, growth: 10, style: 'linear' },
        { base: 25, growth: 5, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      sp: 1,
      energy: 40,
      image: 'SkillIcon_1501_Normal02.png',
    },
    skill: {
      trace: 'Skill',
      title: `Boom! Sparxicle's Poppin'`,
      content: `Start a livestream to transform Basic ATK into <b>Bloom! Winner Takes All</b> and trigger <b>Engagement Farming</b> <span class="text-desc">1</span> time. During this ability, <b>Engagement Farming</b> can be triggered repeatedly, up to <span class="text-desc">20</span> time(s). Using this ability is not considered as using a Skill.
      <br />
      <br /><b>Engagement Farming</b>
      <br />Causes <b>Bloom! Winner Takes All</b> to increase the DMG multiplier against one designated enemy by {{0}}% and the DMG multiplier against adjacent targets by {{1}}%. Randomly gains one of the following gifts:
      <br /><b class="text-hsr-fire">Straight Fire</b>: <span class="text-desc">2</span> <b class="text-orange-400">Punchline</b> point(s) and <span class="text-desc">2</span> Skill Point(s).
      <br /><b class="text-desc">Unreal Banger</b>: <span class="text-desc">1</span> <b class="text-orange-400">Punchline</b> point(s).
      <br />Using this ability is not considered as using a Skill.`,
      value: [
        { base: 10, growth: 1, style: 'curved' },
        { base: 5, growth: 0.5, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.ENHANCE,
      sp: -1,
      image: 'SkillIcon_1501_BP.png',
    },
    summon_skill: {
      participantId: 144,
      trace: 'Elation Skill',
      title: 'Signal Overflow: The Great Encore!',
      content: `Deals {{0}}% <b class="text-hsr-fire">Fire <b class="elation">Elation DMG</b></b> all enemies and deals <span class="text-desc">20</span> additional instance(s) of DMG. Each instance deals {{1}}% <b class="text-hsr-fire">Fire <b class="elation">Elation DMG</b></b> to one random enemy. Grants <span class="text-desc">2</span> <b class="text-desc">Thrill</b> point(s) to Sparxie, which can be used to offset Sparxie's Skill Point consumption. Consuming <b class="text-desc">Thrill</b> is considered as consuming Skill Points.`,
      value: [
        { base: 25, growth: 2.5, style: 'curved' },
        { base: 12.5, growth: 1.25, style: 'curved' },
      ],
      level: elation,
      tag: AbilityTag.AOE,
      energy: 5,
      image: 'SkillIcon_1501_Elation.png',
    },
    ult: {
      trace: 'Ultimate',
      title: `Party's Wildin' and Camera's Rollin'`,
      content: `Gains <span class="text-desc">2</span> <b class="text-orange-400">Punchline</b> point(s). Deals <b class="text-hsr-fire">Fire DMG</b> equal to (<span class="text-desc">0.6</span> × Elation + {{0}}%) of Sparxie's ATK to all enemies.`,
      value: [{ base: 30, growth: 2, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
      energy: 5,
      image: 'SkillIcon_1501_Ultra.png',
    },
    talent: {
      trace: `Talent`,
      title: `Sleight of Sparx Hand`,
      content: `When Sparxie holds <b class="text-blue">Certified Banger</b>:
      <br />Using Enhanced Basic ATK deals {{0}}% <b class="text-hsr-fire">Fire <b class="elation">Elation DMG</b></b> to one designated enemy, and {{1}}% <b class="text-hsr-fire">Fire <b class="elation">Elation DMG</b></b> to adjacent targets. Additionally, for every <span class="text-desc">1</span> instance of <b>Engagement Farming</b> triggered, the Enhanced Basic ATK deals <span class="text-desc">1</span> extra instance of {{2}}% <b class="text-hsr-fire">Fire <b class="elation">Elation DMG</b></b> to <span class="text-desc">1</span> random attacked enemy target.
      <br />Using Ultimate deals <b class="text-hsr-fire">Fire <b class="elation">Elation DMG</b></b> equal to {{3}}% to all enemies.`,
      value: [
        { base: 20, growth: 2, style: 'curved' },
        { base: 10, growth: 1, style: 'curved' },
        { base: 10, growth: 1, style: 'curved' },
        { base: 24, growth: 2.4, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1501_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: 'Content Monetization',
      content: `After using the Technique, inflicts enemies within a set area with <b>Block</b> for <span class="text-desc">10</span> second(s). <b>Blocked</b> enemies cannot detect ally targets.
      <br />After entering combat via actively attacking a <b>Blocked</b> enemy, deals <b class="text-hsr-fire">Fire DMG</b> to all enemies equal to <span class="text-desc">50%</span> of Sparxie's ATK and recovers <span class="text-desc">2</span> Skill Point(s) for allies.`,
      tag: AbilityTag.IMPAIR,
      image: 'SkillIcon_1501_Maze.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Sweet! Punchline Signing',
      content: `For every <span class="text-desc">100</span> point(s) of Sparxie's ATK that exceeds <span class="text-desc">2,000</span>, increases this unit's Elation by <span class="text-desc">5%</span>, up to a maximum increase of <span class="text-desc">80%</span>.`,
      image: 'SkillIcon_1501_SkillTree1.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Dazzling! Persona Kaleidoscope',
      content: `When there are <span class="text-desc">1/2/≥3</span> Elation characters in the team, using Sparxie's Ultimate will additionally gain <span class="text-desc">2/4/8</span> <b class="text-orange-400">Punchline(s)</b> and <span class="text-desc">1/1/4</span> <b class="text-desc">Thrill(s)</b>.`,
      image: 'SkillIcon_1501_SkillTree2.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Frenzy! Palette of Truth and Lies',
      content: `For every <span class="text-desc">1</span> <b class="text-orange-400">Punchline</b> currently owned, increases all allies' CRIT DMG by <span class="text-desc">8%</span>, up to a max increase of <span class="text-desc">80%</span>.`,
      image: 'SkillIcon_1501_SkillTree3.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: '#GoingViral #WhoIsShe',
      content: `When <b class="text-aha">Aha Instant</b> ends, gains <span class="text-desc">5</span> <b class="text-orange-400">Punchline</b>. For every <span class="text-desc">1</span> <b class="text-orange-400">Punchline</b> owned, increases <b>All-Type RES PEN</b> for all allies by <span class="text-desc">1.5%</span>, up to a max increase of <span class="text-desc">15%</span>.`,
      image: 'SkillIcon_1501_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: '#AudienceKnows',
      content: `When <b class="text-aha">Aha Instant</b> ends, Sparxie gains <span class="text-desc">1</span> extra turn and <span class="text-desc">2</span> <b class="text-desc">Thrill</b>. For every <span class="text-desc">1</span> <b class="text-desc">Thrill</b> consumed, increases this unit's CRIT DMG by <span class="text-desc">10%</span>, lasting for <span class="text-desc">2</span> turn(s). This effect can stack up to <span class="text-desc">4</span> time(s).`,
      image: 'SkillIcon_1501_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: '#LinkUp #HeartSkip',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic Attack Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1501_BP.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: '#LockedIn #FaceCard',
      content: `When using Ultimate, additionally gains <span class="text-desc">5</span> <b class="text-orange-400">Punchline</b> point(s) and increases this unit's Elation by <span class="text-desc">36%</span> for <span class="text-desc">3</span> turn(s).`,
      image: 'SkillIcon_1501_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: '#HealingTheWorld #GoodVibesOnly',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1501_Ultra.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: '#BuiltDifferent #GoingExtinct',
      content: `Increases <b>All-Type RES PEN</b> by <span class="text-desc">20%</span>. For every <span class="text-desc">1</span> <b class="text-orange-400">Punchline</b> taken into account by the Elation Skill, the number of its additional DMG instances increases by <span class="text-desc">1</span>, up to a max of <span class="text-desc">40</span>.`,
      image: 'SkillIcon_1501_Rank6.png',
    },
  }
}
