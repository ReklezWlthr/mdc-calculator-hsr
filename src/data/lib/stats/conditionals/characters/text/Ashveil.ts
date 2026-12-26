import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const ashveilText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Talons: Inculcate Decorum`,
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Ashveil's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      image: 'SkillIcon_1504_Normal.png',
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Flog: Smite Evil',
      content: `Makes one designated enemy become the <b class="text-red">Bait</b>, dealing it <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Ashveil's ATK. If the target is already the <b class="text-red">Bait</b>, additionally deals it <b class="text-hsr-lightning">Lightning DMG</b> equal to {{1}}% of Ashveil's ATK, and recovers <span class="text-desc">1</span> Skill Point(s). When the <b class="text-red">Bait</b> exists on the field, all enemies' DEF gets reduced by {{2}}%. When there is no <b class="text-red">Bait</b> on the field, Ashveil immediate makes the enemy target with the lowest HP on the field become the <b class="text-red">Bait</b>. The <b class="text-red">Bait</b> state only takes effect on the most recently applied target.`,
      value: [
        { base: 100, growth: 10, style: 'curved' },
        { base: 50, growth: 5, style: 'curved' },
        { base: 20, growth: 2, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
      image: 'SkillIcon_1504_BP.png',
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Banquet: Insatiable Appetite`,
      content: `Makes one designated enemy become the <b class="text-red">Bait</b>, dealing it <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Ashveil's ATK. Then, immediately launches <span class="text-desc">1</span> instance of enhanced Talent's <u>Follow-Up ATK</u> against the <b class="text-red">Bait</b>. And Ashveil gains <span class="text-desc">3</span> <b>Charge</b>.
      <br />This enhanced Talent's <u>Follow-Up ATK</u> does not consume <b>Charge</b>. Whenever <b class="text-violet-400">Gluttony</b> reaches <span class="text-desc">4</span> stack(s) or more, consumes <span class="text-desc">4</span> stack(s) of <b class="text-violet-400">Gluttony</b> to additionally deal <span class="text-desc">1</span> instance of <b class="text-hsr-lightning">Lightning DMG</b> equal to {{1}}% of Ashveil's ATK. And when this instance of <u>Follow-Up ATK</u> deals a killing blow to the target, it will continue to deal DMG to a new <b class="text-red">Bait</b>. This triggers until <b class="text-violet-400">Gluttony</b> becomes lower than <span class="text-desc">4</span> stack(s). If all enemy targets currently on the field have been dealt killing blows, the enhanced Talent's <u>Follow-Up ATK</u> will immediately end.`,
      value: [
        { base: 200, growth: 20, style: 'curved' },
        { base: 100, growth: 10, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ST,
      image: 'SkillIcon_1504_Ultra.png',
    },
    talent: {
      energy: 5,
      trace: 'Talent',
      title: `Rancor: Enmity Reprisal`,
      content: `Ashveil has an initial <b>Charge(s)</b> of <span class="text-desc">2</span> and can hold up to a max of <span class="text-desc">3</span>. After the <b class="text-red">Bait</b> gets attacked by other ally targets, Ashveil regenerates a fixed amount of <span class="text-desc">8</span> Energy, then consumes <span class="text-desc">1</span> <b>Charge(s)</b> to launch a <u>Follow-Up ATK</u> against the <b class="text-red">Bait</b>, dealing <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Ashveil's ATK. Afterwards, gains <span class="text-desc">2</span> stack(s) of <b class="text-violet-400">Gluttony</b>, which can stack up to <span class="text-desc">12</span>.`,
      value: [{ base: 100, growth: 10, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ST,
      image: 'SkillIcon_1504_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: 'Devour: O Loathsome Hand',
      content: `After using Technique, inflicts Daze on enemies within a set area for <span class="text-desc">10</span> second(s). Dazed enemies will not actively attack ally targets.
      <br />When entering combat via actively attacking a Dazed enemy, deals <b class="text-hsr-lightning">Lightning DMG</b> to all enemies equal to <span class="text-desc">100%</span> of Ashveil's ATK, and grants Ashveil <span class="text-desc">1</span> <b>Charge</b>.`,
      tag: AbilityTag.IMPAIR,
      image: 'SkillIcon_1504_Maze.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Damnation Trail`,
      content: `When Ashveil uses Skill/Ultimate, gains <span class="text-desc">1/2</span> stacks of <b class="text-violet-400">Gluttony</b>. During Ashveil's <u>Follow-Up ATK</u>, for every <span class="text-desc">1</span> enemy(ies) that suffer a killing blow, Ashveil gains <span class="text-desc">1</span> stack(s) of <b class="text-violet-400">Gluttony</b>.`,
      image: 'SkillIcon_1504_SkillTree1.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Phantom Limb`,
      content: `DMG dealt by Ashveil's <u>Follow-Up ATK</u> increases by by <span class="text-desc">80%</span>. And for every <span class="text-desc">1</span> stack(s) of <b class="text-violet-400">Gluttony</b> in possession, DMG dealt by <u>Follow-Up ATK</u> additionally increases by <span class="text-desc">10%</span>.`,
      image: 'SkillIcon_1504_SkillTree2.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `First Fang`,
      content: `While Ashveil is on the field, CRIT DMG dealt by ally targets increases by <span class="text-desc">40%</span>, and CRIT DMG dealt by ally target's <u>Follow-Up ATK</u> additionally increases by <span class="text-desc">80%</span>.`,
      image: 'SkillIcon_1504_SkillTree3.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Beware: Venture Not at Full Moon`,
      content: `While Ashveil is on the field, increases DMG taken by all enemies by <span class="text-desc">24%</span>. When an enemy target's current HP percentage is <span class="text-desc">50%</span> or lower, the DMG they take increases to <span class="text-desc">36%</span>.`,
      image: 'SkillIcon_1504_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Knock: Where Snickers Echo`,
      content: `The max stack limit of <b class="text-violet-400">Gluttony</b> increases to <span class="text-desc">18</span>. After each time Ashveil launches the enhanced Talent's <u>Follow-Up ATK</u>, refunds <span class="text-desc">35%</span> of the removed <b class="text-violet-400">Gluttony</b> stacks.`,
      image: 'SkillIcon_1504_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Hush: Unsaid Between Friends`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
      image: 'SkillIcon_1504_Ultra.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Heed: Swallow Truth Whole`,
      content: `When Ashveil uses his Ultimate, increases ATK by <span class="text-desc">40%</span> for <span class="text-desc">3</span> turn(s).`,
      image: 'SkillIcon_1504_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Caution: Sleuth Turns Slayer`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1504_BP.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Finale: And Then There Were None`,
      content: `When the <b class="text-red">Bait</b> exists on the field, reduces all enemies' <b>All-Type RES</b> by <span class="text-desc">20%</span>. For every <span class="text-desc">1</span> stack of <b class="text-violet-400">Gluttony</b> Ashveil has gained, the DMG dealt increases by <span class="text-desc">3%</span>. This effect can stack up to <span class="text-desc">30</span> time(s).`,
      image: 'SkillIcon_1504_Rank6.png',
    },
  }
}
