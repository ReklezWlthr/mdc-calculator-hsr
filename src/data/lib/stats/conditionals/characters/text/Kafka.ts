import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const kafkaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Midnight Tumult',
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Kafka's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Caressing Moonlight',
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Kafka's ATK to one designated enemy and <b class="text-hsr-lightning">Lightning DMG</b> equal to {{1}}% of Kafka's ATK to adjacent targets.
      <br />If the designated enemy or the adjacent targets are currently afflicted with DoT, all DoTs currently placed on those enemies immediately produces DMG equal to {{2}}% or {{3}}% of the original DMG.`,
      value: [
        { base: 80, growth: 8, style: 'curved' },
        { base: 30, growth: 3, style: 'curved' },
        { base: 60, growth: 1.5, style: 'curved' },
        { base: 40, growth: 1, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Twilight Trill',
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Kafka's ATK to all enemies, with a <span class="text-desc">100%</span> <u>base chance</u> for enemy targets hit to become <b class="text-hsr-lightning">Shocked</b> and immediately take DMG from their current DoT debuff(s), equal to {{1}}% of the original DMG. <b class="text-hsr-lightning">Shock</b> lasts for <span class="text-desc">2</span> turn(s).
      <br />While <b class="text-hsr-lightning">Shocked</b>, enemy targets receive <b class="text-hsr-lightning">Lightning DoT</b> equal to {{2}}% of Kafka's ATK at the beginning of each turn.`,
      value: [
        { base: 48, growth: 3.2, style: 'curved' },
        { base: 100, growth: 2, style: 'curved' },
        { base: 116, growth: 10.875, style: 'dot' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      energy: 10,
      trace: 'Talent',
      title: 'Gentle but Cruel',
      content: `After Kafka's teammate uses an attack on an enemy target, Kafka immediately launches <u>Follow-up ATK</u> and deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Kafka's ATK to the primary target, with a <span class="text-desc">100%</span> <u>base chance</u> to inflict <b class="text-hsr-lightning">Shock</b> (equivalent to that applied by her Ultimate) on the attacked enemy target for <span class="text-desc">2</span> turns. This effect can trigger up to <span class="text-desc">2</span> time(s), <span class="text-desc">1</span> of which can be regained at the end of Kafka's turn.`,
      value: [{ base: 42, growth: 9.8, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ST,
    },
    technique: {
      trace: 'Technique',
      title: 'Mercy Is Not Forgiveness',
      content: `Immediately attacks all enemies within a set range. After entering combat, deals <b class="text-hsr-lightning">Lightning DMG</b> equal to <span class="text-desc">50%</span> of Kafka's ATK to all enemies, with a <span class="text-desc">100%</span> <u>base chance</u> to inflict <b class="text-hsr-lightning">Shock</b> (equivalent to that applied by her Ultimate) on every enemy target for <span class="text-desc">2</span> turn(s).`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Torture',
      content: `When an ally target's Effect Hit Rate is <span class="text-desc">75%</span> or higher, Kafka increases that target's ATK by <span class="text-desc">100%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Plunder',
      content: `If an enemy target is defeated while <b class="text-hsr-lightning">Shocked</b>, Kafka additionally regenerates <span class="text-desc">5</span> Energy.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Thorns',
      content: `After using Ultimate, restores the triggerable count of Talent's <u>Follow-up ATK</u> by <span class="text-desc">1</span>. And the Talent's <u>Follow-up ATK</u> can cause all DoTs debuffs currently on the target to immediately produce DMG equal to <span class="text-desc">80%</span> of the original DMG.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Da Capo',
      content: `When using an attack, has a <span class="text-desc">100%</span> <u>base chance</u> to increase the DoT taken by the target by <span class="text-desc">30%</span> for <span class="text-desc">2</span> turn(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Fortississimo`,
      content: `While Kafka is on the field, DoT dealt by all allies increases by <span class="text-desc">33%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Capriccio',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Recitativo',
      content: `When an enemy target takes DMG from the <b class="text-hsr-lightning">Shock</b> status inflicted by Kafka, Kafka additionally regenerates <span class="text-desc">2</span> Energy.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Doloroso`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Leggiero',
      content: `The <b class="text-hsr-lightning">Shock</b> state inflicted on the enemy target by the Ultimate, Technique, or the Talent-triggered <u>Follow-Up ATK</u> has a DMG multiplier increase of <span class="text-desc">156%</span> and lasts <span class="text-desc">1</span> turn(s) longer.`,
    },
  }
}
