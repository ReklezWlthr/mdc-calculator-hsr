import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const gallagherText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Corkage Fee',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Gallagher's ATK to a single target enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 20,
      trace: 'Enhanced Basic ATK',
      title: 'Nectar Blitz',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Gallagher's ATK to a single target enemy. Reduces the target's ATK by {{1}}%, lasting for <span class="text-desc">2</span> turn(s).`,
      value: [
        { base: 125, growth: 25, style: 'linear' },
        { base: 10, growth: 1, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.ST,
      image: `https://enka.network/ui/hsr/SpriteOutput/SkillIcons/SkillIcon_1301_Normal02.png`,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Special Brew',
      content: `Immediately heals a target ally for {{0}} HP.`,
      value: [{ base: 200, growth: 140, style: 'pure' }],
      level: skill,
      tag: AbilityTag.RESTORE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Champagne Etiquette',
      content: `Inflicts <b>Besotted</b> on all enemies, lasting for <span class="text-desc">2</span> turn(s). At the same time, deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Gallagher's ATK to all enemies, and enhances this unit's next Basic ATK to <b>Nectar Blitz</b>.`,
      value: [{ base: 75, growth: 7.5, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: 'Tipsy Tussle',
      content: `The <b>Besotted</b> state increases the Break DMG that targets receive by {{0}}%. Every time a <b>Besotted</b> target is attacked by an ally, the attacker's HP gets restored by {{1}}.`,
      value: [
        { base: 6, growth: 0.6, style: 'curved' },
        { base: 80, growth: 56, style: 'pure' },
      ],
      level: talent,
      tag: AbilityTag.RESTORE,
    },
    technique: {
      trace: 'Technique',
      title: 'Artisan Elixir',
      content: `Immediately attacks the enemy. Upon entering battle, inflicts <b>Besotted</b> on all enemies, lasting for <span class="text-desc">2</span> turn(s). And deals <b class="text-hsr-fire">Fire DMG</b> equal to <span class="text-desc">50%</span> of Gallagher's ATK to all enemies.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Novel Concoction',
      content: `Increases this unit's Outgoing Healing by an amount equal to <span class="text-desc">50%</span> of Break Effect, up to a maximum Outgoing Healing increase of <span class="text-desc">75%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Organic Yeast',
      content: `After using the Ultimate, immediately Advances Forward this unit's Action by <span class="text-desc">100%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Bottoms Up',
      content: `When Gallagher uses <b>Nectar Blitz</b> to attack <b>Besotted</b> enemies, the HP Restore effect of his Talent will also apply to other allies for this time.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Salty Dog',
      content: `When Gallagher enters the battle, regenerates <span class="text-desc">20</span> Energy and increases Effect RES by <span class="text-desc">50%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Lion's Tail`,
      content: `When using the Skill, removes <span class="text-desc">1</span> debuff(s) from a target ally. At the same time, increases their Effect RES by <span class="text-desc">30%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Corpse Reviver',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Last Word',
      content: `Extends the duration of the <b>Besotted</b> state inflicted by Gallagher's Ultimate by <span class="text-desc">1</span> turn(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Death in the Afternoon`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Blood and Sand',
      content: `Increases Gallagher's Break Effect by <span class="text-desc">20%</span> and Weakness Break Efficiency by <span class="text-desc">20%</span>.`,
    },
  }
}
