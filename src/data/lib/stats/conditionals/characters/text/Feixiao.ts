import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const feixiaoText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: `Boltsunder`,
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Feixiao's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      trace: 'Skill',
      title: 'Waraxe',
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Feixiao's ATK to one designated enemy target. Then, immediately launches <span class="text-desc">1</span> extra instance of Talent's <u>Follow-Up ATK</u> against the target.`,
      value: [{ base: 100, growth: 10, style: 'curved' }],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
    },
    ult: {
      trace: 'Ultimate',
      title: `Terrasplit`,
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> to one designated enemy target, up to {{0}}% of Feixiao's ATK. During this time, can ignore Weakness Type to reduce the target's Toughness. When the target is not Weakness Broken, Feixiao's Weakness Break Efficiency increases by <span class="text-desc">100%</span>.
        <br />During the attack, Feixiao first launches <b>Boltsunder Blitz</b> or <b>Waraxe Skyward</b> on the target, for a total of <span class="text-desc">6</span> time(s).
        <br />At the end, deals <b class="text-hsr-wind">Wind DMG</b> equal to {{1}}% of Feixiao's ATK to the target.
        <br /><br /><b>Boltsunder Blitz</b>: Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{2}}% of Feixiao's ATK to the chosen target. If the target is Weakness Broken, the DMG multiplier increases by {{3}}%.
        <br /><b>Waraxe Skyward</b>: Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{2}}% of Feixiao's ATK to the chosen target. If the target is not Weakness Broken, the DMG multiplier increases by {{3}}%.`,
      value: [
        { base: 402, growth: 29.8, style: 'curved' },
        { base: 96, growth: 6.4, style: 'curved' },
        { base: 36, growth: 2.4, style: 'curved' },
        { base: 15, growth: 1.5, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      trace: 'Talent',
      title: `Thunderhunt`,
      content: `Can activate Ultimate when <b class="text-hsr-wind">Flying Aureus</b> reaches <span class="text-desc">6</span> points, accumulating up to <span class="text-desc">12</span> points. Feixiao gains <span class="text-desc">1</span> point of <b class="text-hsr-wind">Flying Aureus</b> for every <span class="text-desc">2</span> attacks by ally targets. Feixiao's Ultimate attacks do not count towards this number.
      <br />After Feixiao's teammates attack an Enemy target, Feixiao immediately launches <u>Follow-Up ATK</u> against the primary target, dealing <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Feixiao's ATK. If there is no primary target available to attack, Feixiao attacks a single random enemy instead. This effect can only trigger once per turn and the trigger count resets at the start of Feixiao's turn. When using this attack, increases DMG dealt by this unit by {{1}}%, lasting for <span class="text-desc">2</span> turn(s).`,
      value: [
        { base: 55, growth: 5.5, style: 'curved' },
        { base: 30, growth: 3, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ST,
    },
    technique: {
      trace: 'Technique',
      title: 'Stormborn',
      content: `After using Technique, enters the <b class="text-emerald-300">Onrush</b> state, lasting for <span class="text-desc">20</span> seconds. While in <b class="text-emerald-300">Onrush</b>, pulls in enemies within a certain range, and increases this unit's movement speed by <span class="text-desc">50%</span>. After entering battle, gains <span class="text-desc">1</span> point(s) of <b class="text-hsr-wind">Flying Aureus</b>.
      <br />While in <b class="text-emerald-300">Onrush</b>, actively attacking will start battle with all pulled enemies. After entering battle, deals <b class="text-hsr-wind">Wind DMG</b> equal to <span class="text-desc">200%</span> of Feixiao's ATK to all enemies at the start of each wave. This DMG is guaranteed to CRIT. If more than <span class="text-desc">1</span> enemy is pulled in, increases the multiplier of this DMG by <span class="text-desc">100%</span> for each additional enemy pulled in, up to a maximum of <span class="text-desc">1,000%</span>.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Heavenpath`,
      content: `When the battle starts, gains <span class="text-desc">3</span> point(s) of <b class="text-hsr-wind">Flying Aureus</b>.
      <br />At the start of a turn, if no <u>Follow-Up ATK</u> was launched via Talent in the previous turn, then this counts as <span class="text-desc">1</span> toward the number of attacks required to gain <b class="text-hsr-wind">Flying Aureus</b>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Formshift`,
      content: `When using Ultimate to deal DMG to an enemy target, it is considered as a <u>Follow-Up ATK</u>. <u>Follow-Up ATKs</u>' CRIT DMG increases by <span class="text-desc">36%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Boltcatch`,
      content: `When using Skill, increases ATK by <span class="text-desc">48%</span>, lasting for <span class="text-desc">3</span> turn(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Skyward I Quell`,
      content: `After launching <b>Boltsunder Blitz</b> or <b>Waraxe Skyward</b>, additionally increases the Ultimate DMG dealt by Feixiao by an amount equal to <span class="text-desc">10%</span> of the original DMG, stacking up to <span class="text-desc">5</span> time(s) and lasting until the end of the Ultimate action.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Moonward I Wish`,
      content: `In the Talent's effect, for every <span class="text-desc">1</span> instance of <u>Follow-Up ATK</u> launched by ally targets, Feixiao gains <span class="text-desc">1</span> point of <b class="text-hsr-wind">Flying Aureus</b>. This effect can trigger up to <span class="text-desc">6</span> time(s) per turn.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Starward I Bode`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Stormward I Hear`,
      content: `The Toughness Reduction from the Talent's Follow-Up ATK increases by <span class="text-desc">100%</span> and, when launched, increases this unit's SPD by <span class="text-desc">8%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Heavenward I Leap`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Homeward I Near`,
      content: `Increases the All-Type RES PEN of Ultimate DMG dealt by Feixiao by <span class="text-desc">20%</span>. Talent's <u>Follow-Up ATK</u> DMG is considered as Ultimate DMG at the same time, and its DMG multiplier increases by <span class="text-desc">140%</span>.`,
    },
  }
}
