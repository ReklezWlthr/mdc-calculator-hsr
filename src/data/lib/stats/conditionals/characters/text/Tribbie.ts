import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const tribbieText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Hundred Rockets`,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Tribbie's Max HP to one designated enemy. Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{1}}% of Tribbie's Max HP to adjacent targets.`,
      value: [
        { base: 15, growth: 3, style: 'linear' },
        { base: 7.5, growth: 1.5, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Where'd the Gifts Go`,
      content: `Gains <b class="text-violet-300">Numinosity</b>, lasting for <span class="text-desc">3</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of this unit's every turn. While Tribbie has <b class="text-violet-300">Numinosity</b>, increases all ally targets' <b>All-Type RES PEN</b> by {{0}}%.`,
      value: [{ base: 12, growth: 1.2, style: 'curved' }],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Guess Who Lives Here`,
      content: `Activates a Zone and deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Tribbie's Max HP to all enemies.
      <br />While the Zone lasts, increases enemy targets' DMG taken by {{0}}%. After an ally target attacks, for every <span class="text-desc">1</span> target hit, deals <span class="text-desc">1</span> instance of <b class="text-hsr-quantum">Quantum Additional DMG</b> equal to {{1}}% of Tribbie's Max HP to the target that has the highest HP among the hit targets.
      <br />The Zone lasts for <span class="text-desc">2</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of this unit's every turn.`,
      value: [
        { base: 15, growth: 1.5, style: 'curved' },
        { base: 6, growth: 0.6, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      energy: 5,
      trace: 'Talent',
      title: `Busy as Tribbie`,
      content: `After other ally characters use Ultimate, Tribbie launches <u>Follow-up ATK</u>, dealing <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Tribbie's Max HP to all enemies. This effect can only be triggered <span class="text-desc">1</span> time per character. When Tribbie uses Ultimate, resets the trigger count for other ally characters. If the target was defeated before the <u>Follow-up ATK</u> is launched, then launches the <u>Follow-up ATK</u> against new enemy targets entering the battlefield.`,
      value: [{ base: 9, growth: 0.9, style: 'curved' }],
      level: talent,
      tag: AbilityTag.AOE,
    },
    technique: {
      trace: 'Technique',
      title: `If You're Happy and You Know It`,
      content: `After using Technique and upon entering battle, obtains <b class="text-violet-300">Numinosity</b>, lasting for <span class="text-desc">3</span> turn(s).`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Lamb Outside the Wall...`,
      content: `After using Talent's <u>Follow-up ATK</u>, increases the DMG dealt by Tribbie by <span class="text-desc">72%</span>. This effect can stack up to <span class="text-desc">3</span> time(s), lasting for <span class="text-desc">3</span> turn(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Glass Ball with Wings!`,
      content: `While the Zone lasts, Tribbie's Max HP increases by an amount equal to <span class="text-desc">9%</span> of the sum of all ally characters' Max HP.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Pebble at Crossroads?`,
      content: `At the start of the battle, Tribbie regenerates <span class="text-desc">30</span> Energy. After other ally targets attack, Tribbie regenerates <span class="text-desc">1.5</span> Energy for each target hit.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Rite of Sugar Scoop`,
      content: `While the Zone lasts, after ally targets attack enemies, additionally deals <b class="true">True DMG</b> equal to <span class="text-desc">24%</span> of the total DMG of this attack to the targets that have been dealt Additional DMG by the Zone.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Guide of Dream Tour`,
      content: `The Additional DMG dealt by the Zone increases to <span class="text-desc">120%</span> of the original DMG. When the Zone deals Additional DMG, further deals <span class="text-desc">1</span> instance(s) of Additional DMG.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Trove of Morning Glow`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Peace of Empathy Bond`,
      content: `While <b class="text-violet-300">Numinosity</b> lasts, the DMG dealt by all allies ignores <span class="text-desc">18%</span> of the target's DEF.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Clock of Wonder Origin`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Morrow of Star Shine`,
      content: `After Tribbie uses Ultimate, launches her Talent's <u>Follow-up ATK</u> against all enemies. The DMG dealt by Talent's <u>Follow-up ATK</u> increases by <span class="text-desc">729%</span>.`,
    },
  }
}
