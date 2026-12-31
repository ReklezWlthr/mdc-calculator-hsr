import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const bladeText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Shard Sword`,
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Blade's Max HP to one designated enemy.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 30,
      trace: 'Enhanced Basic ATK',
      title: `Forest of Swords`,
      content: `Consumes HP equal to <span class="text-desc">10%</span> of Blade's Max HP and deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of his Max HP to one designated enemy. In addition, deals <b class="text-hsr-wind">Wind DMG</b> equal to {{1}}% of Blade's Max HP to adjacent targets.
      <br />If Blade's current HP is insufficient, his HP will be reduced to <span class="text-desc">1</span> when using <b>Forest of Swords</b>.
      <br /><b>Forest of Swords</b> cannot regenerate Skill Points.`,
      value: [
        { base: 65, growth: 13, style: 'linear' },
        { base: 26, growth: 5.2, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
    },
    skill: {
      trace: 'Skill',
      title: `Hellscape`,
      content: `Consumes HP equal to <span class="text-desc">30%</span> of Blade's Max HP to enter the <b class="text-emerald-300">Hellscape</b> state.
      <br />While <b class="text-emerald-300">Hellscape</b> is active, his Skill cannot be used, his DMG dealt increases by {{0}}%, his chance of getting attacked by enemy targets greatly increases, and his Basic ATK <b>Shard Sword</b> is enhanced to <b>Forest of Swords</b> for <span class="text-desc">3</span> turn(s).
      <br />If Blade's current HP is insufficient, his HP will be reduced to <span class="text-desc">1</span> when he uses his Skill.
      <br />This Skill does not regenerate Energy. Using this Skill does not end the current turn.`,
      value: [{ base: 12, growth: 2.8, style: 'curved' }],
      level: skill,
      tag: AbilityTag.ENHANCE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Death Sentence',
      content: `Sets Blade's current HP to <span class="text-desc">50%</span> of his Max HP and deals <b class="text-hsr-wind">Wind DMG</b> to one enemy equal to {{0}}% of his Max HP plus {{1}}% of the tally of Blade's HP loss in the current battle. At the same time, deals <b class="text-hsr-wind">Wind DMG</b> to adjacent targets equal to {{2}}% of his Max HP plus {{2}}% of the tally of his HP loss in the current battle. The tally of Blade's HP loss in the current battle is capped at <span class="text-desc">90%</span> of his Max HP. This value will be reset and re-accumulated after his Ultimate has been used.`,
      value: [
        { base: 90, growth: 6, style: 'curved' },
        { base: 72, growth: 4.8, style: 'curved' },
        { base: 36, growth: 2.4, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.BLAST,
    },
    talent: {
      energy: 10,
      trace: 'Talent',
      title: `Shuhu's Gift`,
      content: `When Blade sustains DMG or consumes his HP, he gains <span class="text-desc">1</span> stack of <b>Charge</b>, stacking up to <span class="text-desc">5</span> times. A max of <span class="text-desc">1</span> <b>Charge</b> stack can be gained every time he is attacked.
      <br />When <b>Charge</b> stack reaches maximum, immediately launches <span class="text-desc">1</span> instance of <u>Follow-up ATK</u> on all enemies, dealing <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Blade's Max HP. At the same time, restores Blade's HP by <span class="text-desc">25%</span> of his Max HP. After the <u>Follow-up ATK</u>, all <b>Charges</b> are consumed.`,
      value: [{ base: 65, growth: 6.5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.AOE,
    },
    technique: {
      trace: 'Technique',
      title: `Karma Wind`,
      content: `Immediately attacks the enemy.
      <br />After entering combat, consumes <span class="text-desc">20%</span> of Blade's Max HP while dealing <b class="text-hsr-wind">Wind DMG</b> equal to <span class="text-desc">40%</span> of his Max HP to all enemies.
      <br />If Blade's current HP is insufficient, his HP will be reduced to <span class="text-desc">1</span> when this Technique is used.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Vita Infinita`,
      content: `When Blade uses Ultimate, the amount cleared from the tally of HP loss is changed to <span class="text-desc">50%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Neverending Deaths`,
      content: `HP restored from healing increases by <span class="text-desc">20%</span>. After receiving healing, converts <span class="text-desc">25%</span> of the healed amount to Ultimate's tally of HP loss.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Cyclone of Destruction`,
      content: `Increases <u>Follow-up ATK</u> DMG from Talent by <span class="text-desc">20%</span> and additionally regenerates <span class="text-desc">15</span> Energy.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Blade Cuts the Deepest in Hell`,
      content: `Enhanced Basic ATK and Ultimate deal additionally increased DMG to one designated enemy, with the increased amount equal to <span class="text-desc">150%</span> of the tally of HP loss from Ultimate.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Ten Thousand Sorrows From One Broken Dream`,
      content: `When Blade is in the <b class="text-emerald-300">Hellscape</b> state, his CRIT Rate increases by <span class="text-desc">15%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Hardened Blade Bleeds Coldest Shade`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Rejected by Death, Infected With Life`,
      content: `When Blade's current HP percentage drops from above <span class="text-desc">50%</span> to <span class="text-desc">50%</span> of his Max HP or lower, increases his Max HP by <span class="text-desc">20%</span>. Stacks up to <span class="text-desc">2</span> time(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Death By Ten Lords' Gaze`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Reborn Into an Empty Husk`,
      content: `The maximum number of <b>Charge</b> stacks is reduced to <span class="text-desc">4</span>. The <u>Follow-Up ATK</u> triggered by Talent deals additionally increased DMG, with the increased amount equal to <span class="text-desc">50%</span> of Blade's Max HP.`,
    },
  }
}
