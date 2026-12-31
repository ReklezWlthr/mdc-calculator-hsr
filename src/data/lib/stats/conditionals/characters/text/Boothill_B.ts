import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const boothillBText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Skullcrush Spurs`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Boothill's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 30,
      trace: 'Enhanced Basic ATK',
      title: `Fanning the Hammer`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Boothill's ATK to one designated enemy target.
      <br />The Enhanced Basic Attack cannot recover Skill Points and can only target the enemy that is in the <b class="text-slate-400">Standoff</b> state.`,
      value: [{ base: 110, growth: 22, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
    },
    skill: {
      trace: 'Skill',
      title: `Sizzlin' Tango`,
      content: `Forces Boothill and one designated enemy target into the <b class="text-slate-400">Standoff</b> state. Boothill's Basic ATK gets Enhanced, and he cannot use his Skill, lasting for <span class="text-desc">2</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of Boothill's every turn.
      <br />The enemy target in the <b class="text-slate-400">Standoff</b> becomes Taunted. When this enemy target/Boothill gets attacked by the other party in the <b class="text-slate-400">Standoff</b>, the DMG they receive increases by {{0}}%/<span class="text-desc">15%</span>.
      <br />After this target is defeated or becomes Weakness Broken, Boothill gains <span class="text-desc">1</span> stack of <b class="text-orange-200">Pocket Trickshot</b>, then dispels the <b class="text-slate-400">Standoff</b>.
      <br />This Skill cannot regenerate Energy. After using this Skill, the current turn does not end.`,
      value: [{ base: 15, growth: 1.5, style: 'curved' }],
      level: skill,
      tag: AbilityTag.IMPAIR,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Dust Devil's Sunset Rodeo`,
      content: `Applies <b class="text-hsr-physical">Physical</b> Weakness to one designated enemy target, lasting for <span class="text-desc">2</span> turn(s).
      <br />Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Boothill's ATK to the target and delays their action by {{1}}%.`,
      value: [
        { base: 240, growth: 16, style: 'curved' },
        { base: 30, growth: 1, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      trace: 'Talent',
      title: `Five Peas in a Pod`,
      content: `Each stack of <b class="text-orange-200">Pocket Trickshot</b> increases the Enhanced Basic Attack's Toughness Reduction by <span class="text-desc">50%</span>, stacking up to <span class="text-desc">3</span> time(s).
      <br />If the target is Weakness Broken while the Enhanced Basic ATK is being used, based on the number of <b class="text-orange-200">Pocket Trickshot</b> stacks, deals Break DMG to this target equal to {{0}}%/{{1}}%/{{2}}% of Boothill's <b class="text-hsr-physical">Physical Break DMG</b>. The max Toughness taken into account for this DMG cannot exceed <span class="text-desc">16</span> times the base Toughness Reduction of the Basic Attack <b>Skullcrush Spurs</b>.
      <br />After winning the battle, Boothill can retain <b class="text-orange-200">Pocket Trickshot</b> for the next battle.`,
      value: [
        { base: 35, growth: 3.5, style: 'curved' },
        { base: 60, growth: 6, style: 'curved' },
        { base: 85, growth: 8.5, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `3-9x Smile`,
      content: `After the Technique is used, when casting the Skill for the first time in the next battle, applies the same <b class="text-hsr-physical">Physical</b> Weakness to the target as the one induced by the Ultimate, lasting for <span class="text-desc">2</span> turn(s).`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Ghost Load`,
      content: `Increase this character's CRIT Rate/CRIT DMG, by an amount equal to <span class="text-desc">10%</span>/<span class="text-desc">50%</span> of Break Effect, up to a max increase of <span class="text-desc">30%</span>/<span class="text-desc">150%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Above Snakes`,
      content: `While Boothill is in the <b class="text-slate-400">Standoff</b>, reduces the DMG he receives from targets that are not in the <b class="text-slate-400">Standoff</b> by <span class="text-desc">30%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Point Blank`,
      content: `When in <b class="text-slate-400">Standoff</b> and gaining <b class="text-orange-200">Pocket Trickshot</b>, regenerates <span class="text-desc">10</span> Energy. Can also trigger this effect when gaining <b class="text-orange-200">Pocket Trickshot</b> stacks that exceed the max limit.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Dusty Trail's Lone Star`,
      content: `When the battle starts, obtains <span class="text-desc">1</span> stack of <b class="text-orange-200">Pocket Trickshot</b>. When Boothill deals DMG, ignores <span class="text-desc">16%</span> of the enemy target's DEF.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Milestonemonger`,
      content: `When in <b class="text-slate-400">Standoff</b> and gaining <b class="text-orange-200">Pocket Trickshot</b>, recovers <span class="text-desc">1</span> Skill Point(s) and increases Break Effect by <span class="text-desc">30%</span>, lasting for <span class="text-desc">2</span> turn(s). Can also trigger this effect when gaining <b class="text-orange-200">Pocket Trickshot</b> stacks that exceed the max limit. But cannot trigger repeatedly within one turn.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Marble Orchard's Guard`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Cold Cuts Chef`,
      content: `When the enemy target in the <b class="text-slate-400">Standoff</b> is attacked by Boothill, the DMG they receive additionally increases by <span class="text-desc">12%</span>. When Boothill is attacked by the enemy target in the <b class="text-slate-400">Standoff</b>, the effect of him receiving increased DMG is offset by <span class="text-desc">12%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Stump Speech`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Crowbar Hotel's Raccoon`,
      content: `When triggering the Talent's Break DMG, additionally deals Break DMG to the target equal to <span class="text-desc">40%</span> of the original DMG multiplier and additionally deals Break DMG to adjacent targets equal to <span class="text-desc">70%</span> of the original DMG multiplier.`,
    },
  }
}
