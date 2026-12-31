import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const argentiText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Fleeting Fragrance',
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Argenti's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Justice, Hereby Blooms',
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Argenti's ATK to all enemies.`,
      value: [{ base: 60, growth: 6, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'For In This Garden Supreme Beauty Bestows',
      content: `Consumes <span class="text-desc">90</span> Energy and deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Argenti's ATK to all enemies.`,
      value: [{ base: 96, growth: 6.4, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
    },
    ult_alt: {
      energy: 5,
      trace: 'Enhanced Ultimate',
      title: 'Merit Bestowed in "My" Garden',
      content: `Consumes <span class="text-desc">180</span> Energy and deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Argenti's ATK to all enemies. And further deals DMG for <span class="text-desc">6</span> extra time(s), with each time dealing <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Argenti's ATK to a random enemy.`,
      value: [
        { base: 168, growth: 11.2, style: 'curved' },
        { base: 57, growth: 3.8, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_1302_Ultra02.png',
    },
    talent: {
      trace: 'Talent',
      title: 'Sublime Object',
      content: `For every enemy hit when Argenti uses his Basic Attack, Skill, or Ultimate, regenerates Argenti's Energy by <span class="text-desc">3</span>, and grants him a stack of <b class="text-slate-400">Apotheosis</b>, increasing his CRIT Rate by {{0}}%. This effect can stack up to <span class="text-desc">10</span> time(s).`,
      value: [{ base: 1, growth: 0.15, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Manifesto of Purest Virtue',
      content: `After using the Technique, enemies in a set area are inflicted with <b class="text-red">Daze</b> for <span class="text-desc">10</span> second(s). <b class="text-red">Dazed</b> enemies will not actively attack the team.
      <br />When attacking a <b class="text-red">Dazed</b> enemy to enter combat, deals <b class="text-hsr-physical">Physical DMG</b> to all enemies equal to <span class="text-desc">80%</span> of Argenti's ATK and regenerates his Energy by <span class="text-desc">15</span>.`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Piety',
      content: `At the start of a turn, immediately gains <span class="text-desc">1</span> stack(s) of <b class="text-slate-400">Apotheosis</b>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Generosity',
      content: `When enemy targets enter combat, immediately regenerates <span class="text-desc">2</span> Energy for self.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Courage',
      content: `Deals <span class="text-desc">15%</span> more DMG to enemies whose HP percentage is <span class="text-desc">50%</span> or less.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'A Lacuna in Kingdom of Aesthetics',
      content: `Each stack of <b class="text-slate-400">Apotheosis</b> additionally increases CRIT DMG by <span class="text-desc">4%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Agate's Humility`,
      content: `If the number of enemies on the field equals to <span class="text-desc">3</span> or more when the Ultimate is used, ATK increases by <span class="text-desc">40%</span> for <span class="text-desc">1</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Thorny Road's Glory`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Trumpet's Dedication`,
      content: `At the start of battle, gains <span class="text-desc">2</span> stack(s) of <b class="text-slate-400">Apotheosis</b> and increases the maximum stack limit of the Talent's effect by <span class="text-desc">2</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Snow, From Somewhere in Cosmos',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
      image: 'SkillIcon_1302_Ultra02.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: '"Your" Resplendence',
      content: `When using Ultimate, ignores <span class="text-desc">30%</span> of enemy targets' DEF.`,
    },
  }
}
