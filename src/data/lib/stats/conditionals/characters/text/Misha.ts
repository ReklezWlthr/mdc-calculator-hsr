import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const mishaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `E—Excuse Me, Please!`,
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Misha's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `R—Room Service`,
      content: `Increases the Hits Per Action for Misha's next Ultimate by <span class="text-desc">1</span> hit(s). Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Misha's ATK to one designated enemy target, and <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of Misha's ATK to adjacent targets.`,
      value: [
        { base: 100, growth: 10, style: 'curved' },
        { base: 40, growth: 4, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `G—Gonna Be Late!`,
      content: `Has <span class="text-desc">3</span> Hits Per Action by default. First, uses <span class="text-desc">1</span> hit to deal <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Misha's ATK to one designated enemy target. Then, the rest of the hits each deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Misha's ATK to one random enemy. Just before each hit lands, there is a {{1}}% <u>base chance</u> to <b class="text-hsr-ice">Freeze</b> the target, lasting for <span class="text-desc">1</span> turn.
      <br />While <b class="text-hsr-ice">Frozen</b>, enemy targets cannot take any actions, and at the start of their turn, they receive <b class="text-hsr-ice">Ice Additional DMG</b> equal to {{2}}% of Misha's ATK.
      <br />This Ultimate can possess up to <span class="text-desc">10</span> Hits Per Action. After the Ultimate is used, its Hits Per Action will be reset to the default level.`,
      value: [
        { base: 36, growth: 2.4, style: 'curved' },
        { base: 12, growth: 0.8, style: 'curved' },
        { base: 18, growth: 1.2, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.BOUNCE,
    },
    talent: {
      trace: 'Talent',
      title: `Horological Escapement`,
      content: `For every <span class="text-desc">1</span> Skill Point allies consume, Misha's next Ultimate delivers <span class="text-desc">1</span> more Hit(s) Per Action, and Misha regenerates {{0}} Energy.`,
      value: [{ base: 1, growth: 0.1, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Wait, You Are So Beautiful!`,
      content: `After using the Technique, creates a Special Dimension that lasts for <span class="text-desc">15</span> seconds. Enemies caught in the Special Dimension are inflicted with Dream Prison and stop all their actions. Upon entering battle against enemies afflicted with Dream Prison, increases the Hits Per Action for Misha's next Ultimate by <span class="text-desc">2</span> hit(s). Only <span class="text-desc">1</span> Dimension Effect created by allies can exist at the same time.`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Release`,
      content: `Before the Ultimate's first hit, increases the <u>base chance</u> of <b class="text-hsr-ice">Freezing</b> the target by <span class="text-desc">80%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Interlock`,
      content: `When using the Ultimate, increases the Effect Hit Rate by <span class="text-desc">60%</span>, lasting until the end of the current Ultimate's action.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Transmission`,
      content: `When dealing DMG to <b class="text-hsr-ice">Frozen</b> enemies, increases CRIT DMG by <span class="text-desc">30%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Whimsicality of Fancy`,
      content: `When using the Ultimate, for every enemy on the field, additionally increases the Hits Per Action for the current Ultimate by <span class="text-desc">1</span> hit(s), up to a maximum increase of <span class="text-desc">5</span> hit(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Yearning of Youth`,
      content: `Before each hit of the Ultimate lands, there is a <span class="text-desc">24%</span> <u>base chance</u> of reducing the target's DEF by 16% for <span class="text-desc">3</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Vestige of Happiness`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Visage of Kinship`,
      content: `Increases the DMG multiplier for each hit of the Ultimate by <span class="text-desc">6%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Genesis of First Love`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Estrangement of Dream`,
      content: `When using the Ultimate, increases own DMG by <span class="text-desc">30%</span>, lasting until the end of the turn. In addition, the next time the Skill is used, recovers <span class="text-desc">1</span> Skill Point(s) for the team.`,
    },
  }
}
