import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const pmcText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Ice-Breaking Light`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of the Trailblazer's ATK to one designated enemy and gains <span class="text-desc">1</span> stack of <b class="text-hsr-fire">Magma Will</b>.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 30,
      trace: 'Enhanced Basic ATK',
      title: `Ice-Breaking Light`,
      content: `Consumes <span class="text-desc">4</span> stacks of <b class="text-hsr-fire">Magma Will</b> to enhance Basic ATK, dealing <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of the Trailblazer's ATK to one designated enemy and <b class="text-hsr-fire">Fire DMG</b> to equal to {{1}}% of the Trailblazer's ATK to enemies adjacent to it.`,
      value: [
        { base: 90, growth: 9, style: 'curved' },
        { base: 36, growth: 3.6, style: 'curved' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Ever-Burning Amber`,
      content: `Increases the Trailblazer's DMG Reduction by {{0}}% and gains <span class="text-desc">1</span> stack of <b class="text-hsr-fire">Magma Will</b>, with a <span class="text-desc">100%</span> <u>base chance</u> to Taunt all enemies for <span class="text-desc">1</span> turn(s).`,
      value: [{ base: 40, growth: 1, style: 'curved' }],
      level: skill,
      tag: AbilityTag.DEFENSE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `War-Flaming Lance`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of the Trailblazer's ATK plus {{1}}% of the Trailblazer's DEF to all enemies. The next Basic ATK will be automatically enhanced and does not cost <b class="text-hsr-fire">Magma Will</b>.`,
      value: [
        { base: 50, growth: 5, style: 'curved' },
        { base: 75, growth: 7.5, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Treasure of the Architects`,
      content: `Each time the Trailblazer is hit, they gain <span class="text-desc">1</span> stack of <b class="text-hsr-fire">Magma Will</b> for a max of <span class="text-desc">8</span> stack(s).
      <br />When <b class="text-hsr-fire">Magma Will</b> has no fewer than <span class="text-desc">4</span> stacks, the Trailblazer's Basic ATK becomes enhanced, dealing DMG to one designated enemy and enemies adjacent to it.
      <br />When the Trailblazer uses Basic ATK, Skill, or Ultimate, apply a <b class="text-indigo-300">Shield</b> to all allies that absorbs DMG equal to {{0}}% of the Trailblazer's DEF plus {{1}}. The <b class="text-indigo-300">Shield</b> lasts for <span class="text-desc">2</span> turn(s).`,
      value: [
        { base: 4, growth: 0.25, style: 'heal' },
        { base: 20, growth: 12, style: 'flat' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Call of the Guardian`,
      content: `After using Technique, at the start of the next battle, gains a <b class="text-indigo-300">Shield</b> that absorbs DMG equal to <span class="text-desc">30%</span> of the Trailblazer's DEF plus <span class="text-desc">384</span> for <span class="text-desc">1</span> turn(s).`,
      tag: AbilityTag.DEFENSE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `The Strong Defend the Weak`,
      content: `After using the Skill, the DMG taken by all allies decreases by <span class="text-desc">15%</span> for <span class="text-desc">1</span> turn(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Unwavering Gallantry`,
      content: `Using Enhanced Basic ATK restores the Trailblazer's HP by <span class="text-desc">5%</span> of their Max HP.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Action Beats Overthinking`,
      content: `When the Trailblazer is protected by a <b class="text-indigo-300">Shield</b> at the beginning of the turn, increases their ATK by <span class="text-desc">15%</span> and regenerates <span class="text-desc">5</span> Energy until the action is over.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Earth-Shaking Resonance`,
      content: `When the Trailblazer uses their Basic ATK, additionally deals <b class="text-hsr-fire">Fire DMG</b> equal to <span class="text-desc">25%</span> of the Trailblazer's DEF. When the Trailblazer uses their enhanced Basic ATK, additionally deals <b class="text-hsr-fire">Fire DMG</b> equal to <span class="text-desc">50%</span> of the Trailblazer's DEF.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Time-Defying Tenacity`,
      content: `The <b class="text-indigo-300">Shield</b> applied to all allies from the Trailblazer's Talent will block extra DMG equal to <span class="text-desc">2%</span> of the Trailblazer's DEF plus <span class="text-desc">27</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Trail-Blazing Blueprint`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Nation-Building Oath`,
      content: `At the start of the battle, immediately gains <span class="text-desc">4</span> stack(s) of <b class="text-hsr-fire">Magma Will</b>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Spirit-Warming Flame`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `City-Forging Bulwarks`,
      content: `After the Trailblazer uses enhanced Basic ATK or Ultimate, their DEF increases by <span class="text-desc">10%</span>. Stacks up to <span class="text-desc">3</span> time(s).`,
    },
  }
}
