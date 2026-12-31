import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const tingyunText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Dislodged`,
      content: `Tingyun deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of her ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Soothing Melody`,
      content: `Grants a single ally with <b class="text-fuchsia-300">Benediction</b> to increase their ATK by {{0}}%, up to {{1}}% of Tingyun's current ATK.
      <br />When the ally with <b class="text-fuchsia-300">Benediction</b> attacks, they will deal <b class="text-hsr-lightning">Lightning Additional DMG</b> equal to {{2}}% of that ally's ATK for <span class="text-desc">1</span> time.
      <br /><b class="text-fuchsia-300">Benediction</b> lasts for <span class="text-desc">3</span> turn(s) and is only effective on the most recent receiver of Tingyun's Skill.`,
      value: [
        { base: 25, growth: 2.5, style: 'curved' },
        { base: 15, growth: 1, style: 'curved' },
        { base: 20, growth: 2, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Amidst the Rejoicing Clouds',
      content: `Regenerates <span class="text-desc">50</span> Energy for a single ally and increases the target's DMG by {{0}}% for <span class="text-desc">2</span> turn(s).`,
      value: [{ base: 20, growth: 3, style: 'curved' }],
      level: ult,
      tag: AbilityTag.SUPPORT,
    },
    talent: {
      trace: 'Talent',
      title: `Violet Sparknado`,
      content: `When an enemy is attacked by Tingyun, the ally with <b class="text-fuchsia-300">Benediction</b> immediately deals <b class="text-hsr-lightning">Lightning Additional DMG</b> equal to {{0}}% of that ally's ATK to the same enemy.`,
      value: [{ base: 30, growth: 3, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Gentle Breeze',
      content: `Tingyun immediately regenerates <span class="text-desc">50</span> Energy upon using her Technique.`,
      tag: AbilityTag.SUPPORT,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Nourished Joviality`,
      content: `Tingyun's SPD increases by <span class="text-desc">20%</span> for <span class="text-desc">1</span> turn after using Skill.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Knell Subdual`,
      content: `DMG dealt by Basic ATK increases by <span class="text-desc">40%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Jubilant Passage`,
      content: `Tingyun immediately regenerates <span class="text-desc">5</span> Energy at the start of her turn.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Windfall of Lucky Springs`,
      content: `After using their Ultimate, the ally with <b class="text-fuchsia-300">Benediction</b> gains a <span class="text-desc">20%</span> increase in SPD for <span class="text-desc">1</span> turn.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Gainfully Gives, Givingly Gains`,
      content: `The ally with <b class="text-fuchsia-300">Benediction</b> regenerates <span class="text-desc">5</span> Energy after defeating an enemy. This effect can only be triggered once per turn.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Halcyon Bequest`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Jovial Versatility`,
      content: `The DMG multiplier provided by <b class="text-fuchsia-300">Benediction</b> increases by <span class="text-desc">20%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Sauntering Coquette`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Peace Brings Wealth to All`,
      content: `Ultimate regenerates <span class="text-desc">10</span> more Energy for the target ally.`,
    },
  }
}
