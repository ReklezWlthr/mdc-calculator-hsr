import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const lynxText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Ice Crampon Technique`,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of this character's Max HP to one designated enemy.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Salted Camping Cans',
      content: `Applies <b class="text-indigo-400">Survival Response</b> to a single target ally and increases their Max HP by {{0}}% of Lynx's Max HP plus {{1}}. If the target ally is a character on the Path of Destruction or Preservation, the chance of them being attacked by enemies will greatly increase. <b class="text-indigo-400">Survival Response</b> lasts for <span class="text-desc">2</span> turn(s).
      <br />Restores the target's HP by {{2}}% of Lynx's Max HP plus {{3}}.`,
      value: [
        { base: 5, growth: 0.25, style: 'curved' },
        { base: 50, growth: 30, style: 'flat' },
        { base: 8, growth: 0.5, style: 'heal' },
        { base: 80, growth: 48, style: 'flat' },
      ],
      level: skill,
      tag: AbilityTag.RESTORE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Snowfield First Aid`,
      content: `Dispels <span class="text-desc">1</span> debuff(s) from all allies and immediately restores their respective HP by an amount equal to {{0}}% of Lynx's Max HP plus {{1}}.`,
      value: [
        { base: 9, growth: 0.5625, style: 'heal' },
        { base: 90, growth: 54, style: 'flat' },
      ],
      level: ult,
      tag: AbilityTag.RESTORE,
    },
    talent: {
      trace: 'Talent',
      title: `Outdoor Survival Experience`,
      content: `When using Lynx's Skill or Ultimate, applies continuous healing to the target ally for <span class="text-desc">2</span> turn(s), restoring the target ally's HP by an amount equal to {{0}}% of Lynx's Max HP plus {{1}} at the start of each turn. If the target has <b class="text-indigo-400">Survival Response</b>, the continuous healing effect additionally restores HP by an amount equal to {{2}}% of Lynx's Max HP plus {{3}}.`,
      value: [
        { base: 2.4, growth: 0.15, style: 'heal' },
        { base: 24, growth: 14.4, style: 'flat' },
        { base: 3, growth: 0.1875, style: 'heal' },
        { base: 30, growth: 18, style: 'flat' },
      ],
      level: talent,
      tag: AbilityTag.RESTORE,
    },
    technique: {
      trace: 'Technique',
      title: 'Chocolate Energy Bar',
      content: `After Lynx uses her Technique, at the start of the next battle, all allies are granted her Talent's continuous healing effect, lasting for <span class="text-desc">2</span> turn(s).`,
      tag: AbilityTag.RESTORE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Advance Surveying`,
      content: `After a target with <b class="text-indigo-400">Survival Response</b> is hit, Lynx regenerates <span class="text-desc">2</span> Energy immediately.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Exploration Techniques`,
      content: `Increases the chance to resist Crowd Control debuffs by <span class="text-desc">35%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Survival in the Extreme`,
      content: `Extends the duration of the continuous healing effect granted by Talent for <span class="text-desc">1</span> turn(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Morning of Snow Hike`,
      content: `When healing allies with HP percentage equal to or lower than <span class="text-desc">50%</span>, Lynx's Outgoing Healing increases by <span class="text-desc">20%</span>. This effect also works on continuous healing.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Noon of Portable Furnace`,
      content: `A target with <b class="text-indigo-400">Survival Response</b> can resist debuff application for <span class="text-desc">1</span> time(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Afternoon of Avalanche Beacon`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Dusk of Warm Campfire`,
      content: `When <b class="text-indigo-400">Survival Response</b> is gained, increases the target's ATK by an amount equal to <span class="text-desc">3%</span> of Lynx's Max HP for <span class="text-desc">1</span> turn(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Night of Aurora Tea`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Dawn of Explorers' Chart`,
      content: `Additionally boosts the Max HP increasing effect of <b class="text-indigo-400">Survival Response</b> by an amount equal to <span class="text-desc">6%</span> of Lynx's Max HP and increases Effect RES by <span class="text-desc">30%</span>.`,
    },
  }
}
