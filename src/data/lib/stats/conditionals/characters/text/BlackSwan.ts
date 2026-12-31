import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const blackSwanText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Percipience, Silent Dawn',
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Black Swan's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Decadence, False Twilight',
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Black Swan's ATK to one designated enemy and adjacent targets. At the same time, there is a <span class="text-desc">100%</span> <u>base chance</u> of reducing the DEF of the enemy target and the adjacent targets by {{1}}%, lasting for <span class="text-desc">3</span> turn(s).`,
      value: [
        { base: 45, growth: 4.5, style: 'curved' },
        { base: 14.8, growth: 0.6, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Bliss of Otherworld's Embrace`,
      content: `Inflicts <b class="text-red">Epiphany</b> state on all enemies for <span class="text-desc">2</span> turn(s). Then deals <b class="text-hsr-wind">Wind DMG</b> to all enemies equal to {{1}}% of Black Swan's ATK.
      <br />While in the <b class="text-red">Epiphany</b> state, enemy targets take {{0}}% increased DMG. For every <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b> inflicted, there is a <span class="text-desc">50%</span> <u>fixed chance</u> to additionally increase the number of <b class="text-emerald-600">Arcana</b> stacked this time by <span class="text-desc">1</span>. And <b class="text-emerald-600">Arcana</b> stacks won't be halved after dealing DMG at the start of the turn.`,
      value: [
        { base: 15, growth: 1, style: 'curved' },
        { base: 72, growth: 4.8, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Loom of Fate's Caprice`,
      content: `Every time an enemy target receives <span class="text-desc">1</span> instance of DoT, there is a {{0}}% <u>base chance</u> for it to be inflicted with <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b>.
      <br />While an enemy target is in the <b class="text-emerald-600">Arcana</b> state, they are also considered to be simultaneously afflicted with <b class="text-hsr-wind">Wind Shear</b>, <b class="text-hsr-physical">Bleed</b>, <b class="text-hsr-fire">Burn</b>, and <b class="text-hsr-lightning">Shock</b>. The target receives <b class="text-hsr-wind">Wind DoT</b> equal to {{1}}% of Black Swan's ATK at the start of each turn, after which the number of stacks is halved. Each stack of <b class="text-emerald-600">Arcana</b> increases this DMG multiplier by {{2}}%. <b class="text-emerald-600">Arcana</b> can stack <span class="text-desc">50</span> times, and can continue to stack beyond this limit, with the excess stacks removed after dealing DMG.
      <br />DMG from <b class="text-emerald-600">Arcana</b> ignores <span class="text-desc">20%</span> of the target's DEF. Only when <b class="text-emerald-600">Arcana</b> deals DMG at the start of the enemy target's turn, adjacent targets take <span class="text-desc">1</span> additional instance of <b class="text-hsr-wind">Wind DoT</b> equal to {{3}}% of Black Swan's ATK.`,
      value: [
        { base: 50, growth: 1.5, style: 'curved' },
        { base: 96, growth: 12, style: 'arcana' },
        { base: 4.8, growth: 0.6, style: 'arcana' },
        { base: 72, growth: 9, style: 'arcana' },
      ],
      level: talent,
      tag: AbilityTag.IMPAIR,
    },
    technique: {
      trace: 'Technique',
      title: 'From Façade to Vérité',
      content: `After Technique is used, there is a <span class="text-desc">150%</span> <u>base chance</u> for each enemy to be inflicted with <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b> at the start of the next battle. For each successful application of <b class="text-emerald-600">Arcana</b> on a target, inflicts another stack of <b class="text-emerald-600">Arcana</b> on the same target. This process repeats until <b class="text-emerald-600">Arcana</b> fails to be inflicted on this target. For each successive application of <b class="text-emerald-600">Arcana</b> on a target, its <u>base chance</u> of success is equal to <span class="text-desc">50%</span> of the <u>base chance</u> of the previous successful infliction of <b class="text-emerald-600">Arcana</b> on that target.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Viscera's Disquiet`,
      content: `When an enemy target gets attacked by Black Swan, there is a <span class="text-desc">65%</span> <u>base chance</u> of inflicting <span class="text-desc">5</span> stack(s) of <b class="text-emerald-600">Arcana</b> on them.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Goblet's Dredges`,
      content: `When an enemy target enters combat, there is a <span class="text-desc">65%</span> <u>base chance</u> for it to be inflicted with <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b>, and a <span class="text-desc">100%</span> <u>base chance</u> to be inflicted with the DEF reduction effect from the Skill, which lasts for <span class="text-desc">3</span> turn(s). After using Basic ATK or Ultimate, there is also a <span class="text-desc">100%</span> <u>base chance</u> to inflict the DEF reduction effect from the Skill on the hit enemy targets, which lasts for <span class="text-desc">3</span> turn(s).`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Candleflame's Portent`,
      content: `Increases the DMG dealt by all allies by an amount equal to <span class="text-desc">60%</span> of Black Swan's Effect Hit Rate, up to a maximum DMG increase of <span class="text-desc">72%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Seven Pillars of Wisdom',
      content: `While Black Swan is active in combat, enemies afflicted with <b class="text-hsr-wind">Wind Shear</b>, <b class="text-hsr-physical">Bleed</b>, <b class="text-hsr-fire">Burn</b>, or <b class="text-hsr-lightning">Shock</b> will have their corresponding <b class="text-hsr-wind">Wind</b>, <b class="text-hsr-physical">Physical</b>, <b class="text-hsr-fire">Fire</b>, or <b class="text-hsr-lightning">Lightning RES</b> respectively reduced by <span class="text-desc">25%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Weep Not For Me, My Lamb`,
      content: `When enemy targets enter combat, there is a <span class="text-desc">100%</span> <u>base chance</u> to inflict <span class="text-desc">30</span> stack(s) of <b class="text-emerald-600">Arcana</b> on them.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'As Above, So Below',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'In Tears We Gift',
      content: `While in the <b class="text-red">Epiphany</b> state, enemy targets take <span class="text-desc">20%</span> increased DMG. And at the start of every turn or when they get defeated, regenerates <span class="text-desc">8</span> Energy for Black Swan.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Linnutee Flyway`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Pantheon Merciful, Masses Pitiful',
      content: `The upper limit of stackable <b class="text-emerald-600">Arcana</b> increases by <span class="text-desc">30</span>.
      <br />When an enemy target gets attacked by Black Swan's teammates, Black Swan has a <span class="text-desc">65%</span> <u>base chance</u> of inflicting <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b> on the target.
      <br />For every <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b> Black Swan inflicts on an enemy target, additionally increases the number of <b class="text-emerald-600">Arcana</b> stacked this time by <span class="text-desc">1</span>.`,
    },
  }
}
