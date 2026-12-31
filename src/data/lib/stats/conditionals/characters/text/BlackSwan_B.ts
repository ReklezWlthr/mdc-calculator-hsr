import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const blackSwanBText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Percipience, Silent Dawn',
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Black Swan's ATK to one designated enemy target, with a {{1}}% <u>base chance</u> of inflicting <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b> on the target. Additionally, when attacking a target that suffers <b class="text-hsr-wind">Wind Shear</b>, <b class="text-hsr-physical">Bleed</b>, <b class="text-hsr-fire">Burn</b>, or <b class="text-hsr-lightning">Shock</b>, there is respectively a {{1}}% <u>base chance</u> of inflicting <span class="text-desc">1</span> extra stack of <b class="text-emerald-600">Arcana</b> on the target.`,
      value: [
        { base: 30, growth: 6, style: 'linear' },
        { base: 50, growth: 3, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Decadence, False Twilight',
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Black Swan's ATK to one designated enemy target and any adjacent targets. At the same time, there is a <span class="text-desc">100%</span> <u>base chance</u> of inflicting <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b> on the target enemy and the adjacent targets. Additionally, there is a <span class="text-desc">100%</span> <u>base chance</u> of reducing the DEF of the target enemy and the adjacent targets by {{1}}%, lasting for <span class="text-desc">3</span> turn(s).`,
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
      content: `Inflicts <b class="text-red">Epiphany</b> on all enemies for <span class="text-desc">2</span> turn(s).
      <br />While afflicted with <b class="text-red">Epiphany</b>, enemies take {{0}}% increased DMG in their turn. Additionally, if enemies are also inflicted with <b class="text-emerald-600">Arcana</b>, they are also considered to be simultaneously afflicted with <b class="text-hsr-wind">Wind Shear</b>, <b class="text-hsr-physical">Bleed</b>, <b class="text-hsr-fire">Burn</b>, and <b class="text-hsr-lightning">Shock</b>. After <b class="text-emerald-600">Arcana</b> causes DMG at the start of each turn, its stacks are not reset. This non-reset effect of <b class="text-emerald-600">Arcana</b> stacks can be triggered up to <span class="text-desc">1</span> time(s) for the duration of <b class="text-red">Epiphany</b>. And the trigger count resets when <b class="text-red">Epiphany</b> is applied again.
      <br />Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{1}}% of Black Swan's ATK to all enemies.`,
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
      content: `Every time an enemy target receives DoT at the start of each turn, there is a {{0}}% <u>base chance</u> for it to be inflicted with <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b>.
      <br />While afflicted with <b class="text-emerald-600">Arcana</b>, enemy targets receive <b class="text-hsr-wind">Wind DoT</b> equal to {{1}}% of Black Swan's ATK at the start of each turn. Each stack of <b class="text-emerald-600">Arcana</b> increases this DMG multiplier by {{2}}%. Then <b class="text-emerald-600">Arcana</b> resets to <span class="text-desc">1</span> stack. <b class="text-emerald-600">Arcana</b> can stack up to <span class="text-desc">50</span> times.
      <br />Only when <b class="text-emerald-600">Arcana</b> causes DMG at the start of an enemy target's turn, Black Swan triggers additional effects based on the number of <b class="text-emerald-600">Arcana</b> stacks inflicted on the target:
      <br />When there are <span class="text-desc">3</span> or more <b class="text-emerald-600">Arcana</b> stacks, deals <b class="text-hsr-wind">Wind DoT</b> equal to {{3}}% of Black Swan's ATK to adjacent targets, with a {{0}}% <u>base chance</u> of inflicting <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b> on adjacent targets.
      <br />When there are <span class="text-desc">7</span> or more <b class="text-emerald-600">Arcana</b> stacks, enables the current DoT dealt this time to ignore <span class="text-desc">20%</span> of the target's and adjacent targets' DEF.`,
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
      content: `After this Technique is used, there is a <span class="text-desc">150%</span> <u>base chance</u> for each enemy to be inflicted with <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b> at the start of the next battle. For each successful application of <b class="text-emerald-600">Arcana</b> on a target, inflicts another stack of <b class="text-emerald-600">Arcana</b> on the same target. This process repeats until <b class="text-emerald-600">Arcana</b> fails to be inflicted on this target. For each successive application of <b class="text-emerald-600">Arcana</b> on a target, its <u>base chance</u> of success is equal to <span class="text-desc">50%</span> of the <u>base chance</u> of the previous successful infliction of <b class="text-emerald-600">Arcana</b> on that target.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Viscera's Disquiet`,
      content: `After using Skill to attack one designated enemy that has <b class="text-hsr-wind">Wind Shear</b>, <b class="text-hsr-physical">Bleed</b>, <b class="text-hsr-fire">Burn</b>, or <b class="text-hsr-lightning">Shock</b>, each of these debuffs respectively has a <span class="text-desc">65%</span> <u>base chance</u> of inflicting 1 extra stack of <b class="text-emerald-600">Arcana</b>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Goblet's Dredges`,
      content: `When an enemy target enters combat, there is a <span class="text-desc">65%</span> <u>base chance</u> for it to be inflicted with <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b>. Every time an enemy target receives <span class="text-desc">1</span> instance of DoT during a single attack by an ally, there is a <span class="text-desc">65%</span> <u>base chance</u> for the target to be inflicted with <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b>. The maximum number of stacks that can be inflicted during <span class="text-desc">1</span> single attack is <span class="text-desc">3</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Candleflame's Portent`,
      content: `Increases this unit's DMG by an amount equal to <span class="text-desc">60%</span> of Effect Hit Rate, up to a maximum DMG increase of <span class="text-desc">72%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Seven Pillars of Wisdom',
      content: `While Black Swan is active in combat, enemies afflicted with <b class="text-hsr-wind">Wind Shear</b>, <b class="text-hsr-physical">Bleed</b>, <b class="text-hsr-fire">Burn</b>, or <b class="text-hsr-lightning">Shock</b> will have their corresponding <b class="text-hsr-wind">Wind</b>, <b class="text-hsr-physical">Physical</b>, <b class="text-hsr-fire">Fire</b>, or <b class="text-hsr-lightning">Lightning RES</b> respectively reduced by <span class="text-desc">25%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Weep Not For Me, My Lamb`,
      content: `When an enemy target afflicted with <b class="text-emerald-600">Arcana</b> is defeated, there is a <span class="text-desc">100%</span> <u>base chance</u> of inflicting <span class="text-desc">6</span> stack(s) of <b class="text-emerald-600">Arcana</b> on adjacent targets.`,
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
      content: `While in the <b class="text-red">Epiphany</b> state, enemy targets have their Effect RES reduced by <span class="text-desc">10%</span> and Black Swan regenerates <span class="text-desc">8</span> Energy at the start of these targets' turns or when they are defeated. This Energy Regeneration effect can only trigger up to <span class="text-desc">1</span> time while <b class="text-red">Epiphany</b> lasts. The trigger count is reset when <b class="text-red">Epiphany</b> is applied again.`,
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
      content: `When an enemy target is attacked by Black Swan's teammates, Black Swan has a <span class="text-desc">65%</span> <u>base chance</u> of inflicting <span class="text-desc">1</span> stack of <b class="text-emerald-600">Arcana</b> on the target.
      <br />Every time Black Swan inflicts <b class="text-emerald-600">Arcana</b> on an enemy target, there is a <span class="text-desc">50%</span> <u>fixed chance</u> to additionally increase the number of <b class="text-emerald-600">Arcana</b> stacked this time by <span class="text-desc">1</span>.`,
    },
  }
}
