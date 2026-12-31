import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const marchHuntText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'My Sword Zaps Demons',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of March 7th's ATK to one designated enemy target and gains <span class="text-desc">1</span> point(s) of <b>Charge</b>.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 20,
      trace: 'Enhanced Basic ATK',
      title: 'Brows Be Smitten, Heart Be Bitten',
      content: `Initially, deals <span class="text-desc">3</span> hits, each causing <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of March 7th's ATK to one designated enemy target. When dealing the final hit, there is a <span class="text-desc">60%</span> <u>fixed chance</u> to deal <span class="text-desc">1</span> additional hit of DMG, up to a max of <span class="text-desc">3</span> additional hit(s). Energy regenerated from using Enhanced Basic ATK does not increase with the number of hits.
      <br />Enhanced Basic ATK cannot recover Skill Points.`,
      value: [{ base: 40, growth: 8, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Shifu, It's Tea Time!`,
      content: `Designates one ally (excluding this unit) as <b class="text-hsr-imaginary">Shifu</b> and increases <b class="text-hsr-imaginary">Shifu</b>'s SPD by {{0}}%. Only the most recent target of March 7th's Skill is considered as <b class="text-hsr-imaginary">Shifu</b>.
      <br />Whenever using Basic ATK or dealing <span class="text-desc">1</span> hit of Enhanced Basic ATK's DMG, triggers the corresponding effect if <b class="text-hsr-imaginary">Shifu</b> with the specified Path is present on the field:
      <br /><b>Erudition, Destruction, The Hunt, Remembrance, Elation</b>: Deals <b>Additional DMG</b> (DMG Type based on <b class="text-hsr-imaginary">Shifu</b>'s Combat Type) equal to {{1}}% of March 7th's ATK.
      <br /><b>Harmony, Nihility, Preservation, Abundance, Finality</b>: Increases the Toughness Reduction of this instance of DMG by <span class="text-desc">100%</span>.`,
      value: [
        { base: 6, growth: 0.4, style: 'curved' },
        { base: 10, growth: 1, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'March 7th, the Apex Heroine',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of March 7th's ATK to one designated enemy target.
      <br />Increases the initial Hits Per Action of the next Enhanced Basic ATK by <span class="text-desc">2</span> hit(s) and increase the <u>fixed chance</u> of additionally dealing DMG by <span class="text-desc">20%</span>.`,
      value: [{ base: 144, growth: 9.6, style: 'curved' }],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      trace: 'Talent',
      title: `Shifu, I've Ascended!`,
      content: `After <b class="text-hsr-imaginary">Shifu</b> uses an attack or Ultimate, March 7th gains up to <span class="text-desc">1</span> point of <b>Charge</b> each time.
      <br />Upon reaching <span class="text-desc">7</span> or more points of <b>Charge</b>, March 7th immediately takes action and increases the DMG she deals by {{0}}%. Her Basic ATK gets Enhanced, and her Skill cannot be used. After using Enhanced Basic ATK, consumes <span class="text-desc">7</span> point(s) of <b>Charge</b>. <b>Charge</b> is capped at <span class="text-desc">10</span> points.`,
      value: [{ base: 40, growth: 4, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Feast in One Go',
      content: `If March 7th is on the team, she gains <span class="text-desc">1</span> point of <b>Charge</b> at the start of the next battle whenever a teammate uses Technique, up to a max of <span class="text-desc">3</span> point(s).
      <br />After using Technique, March 7th regenerates <span class="text-desc">30</span> Energy when the next battle starts.`,
      tag: AbilityTag.ENHANCE,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Tide Tamer',
      content: `After using Enhanced Basic ATK, increases <b class="text-hsr-imaginary">Shifu</b>'s CRIT DMG by <span class="text-desc">60%</span> and Break Effect by <span class="text-desc">36%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Filigree',
      content: `March 7th can reduce the Toughness of enemies whose Weakness Type is the same as <b class="text-hsr-imaginary">Shifu</b>'s Combat Type. When Breaking Weakness, triggers the <b class="text-hsr-imaginary">Imaginary</b> Weakness Break effect.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Swan Soar',
      content: `When the battle starts, March 7th's <u>action advances</u> by <span class="text-desc">25%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'My Sword Stirs Starlight',
      content: `When <b class="text-hsr-imaginary">Shifu</b> is on the field, increases March 7th's SPD by <span class="text-desc">10%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Blade Dances on Waves' Fight`,
      content: `After <b class="text-hsr-imaginary">Shifu</b> uses Basic ATK or Skill to attack an enemy target, March 7th immediately launches a <u>Follow-Up ATK</u> and deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to <span class="text-desc">60%</span> of March 7th's ATK to the primary target of this attack. Additionally, triggers the corresponding effect based on <b class="text-hsr-imaginary">Shifu</b>'s Path and then gains <span class="text-desc">1</span> point(s) of <b>Charge</b>. If there is no primary target available to attack, then she attacks a single random enemy instead. This effect can only trigger once per turn.`,
      energy: 5,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Sharp Wit in Martial Might',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Being Fabulous Never Frights',
      content: `At the start of the turn, regenerates <span class="text-desc">5</span> Energy.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Sword Delights, Sugar Blights`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Me, the Best Girl on Sight',
      content: `After using Ultimate, increases the CRIT DMG dealt by the next Enhanced Basic ATK by <span class="text-desc">50%</span>.`,
    },
  }
}
