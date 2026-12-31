import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const mozeText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Hurlthorn`,
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Moze's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Fleetwinged Raid',
      content: `Marks a designated single enemy target as <b class="text-hsr-lightning">Prey</b> and deals to it <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Moze's ATK, and gains <span class="text-desc">9</span> points of <b>Charge</b>.
      <br />When there are no other characters on the field that are capable of combat, Moze cannot use his Skill and dispels the enemy's <b class="text-hsr-lightning">Prey</b> state.`,
      value: [{ base: 75, growth: 7.5, style: 'curved' }],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Dash In, Gash Out`,
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Moze's ATK to one designated enemy target, and launches the Talent's <u>Follow-Up ATK</u> against this target. If the target is defeated before this <u>Follow-Up ATK</u> is used, then launches the <u>Follow-Up ATK</u> against a random single enemy instead.`,
      value: [{ base: 162, growth: 10.8, style: 'curved' }],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      energy: 10,
      trace: 'Talent',
      title: `Cascading Featherblade`,
      content: `When <b class="text-hsr-lightning">Prey</b> exists on the field, Moze will enter the <b class="text-fuchsia-300">Departed</b> state.
      <br />After ally targets attack <b class="text-hsr-lightning">Prey</b>, Moze will additionally deal <span class="text-desc">1</span> instance of <b class="text-hsr-lightning">Lightning Additional DMG</b> equal to {{0}}% of his ATK and consumes <span class="text-desc">1</span> point of <b>Charge</b>. For every <span class="text-desc">3</span> point(s) of <b>Charge</b> consumed, Moze launches <span class="text-desc">1</span> <u>Follow-Up ATK</u> to <b class="text-hsr-lightning">Prey</b>, dealing <b class="text-hsr-lightning">Lightning DMG</b> equal to {{1}}% of his ATK. When <b>Charge</b> reaches <span class="text-desc">0</span>, dispels the target's <b class="text-hsr-lightning">Prey</b> state and resets the tally of <b>Charge</b> points required to launch <u>Follow-Up ATK</u>. Talent's <u>Follow-Up ATK</u> does not consume <b>Charge</b>.`,
      value: [
        { base: 15, growth: 1.5, style: 'curved' },
        { base: 80, growth: 8, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ST,
    },
    technique: {
      trace: 'Technique',
      title: 'Bated Wings',
      content: `After using Technique, enters the Stealth state for <span class="text-desc">20</span> second(s). While in Stealth, Moze is undetectable by enemies. If Moze attacks enemies to enter combat while in Stealth, increases DMG by <span class="text-desc">30%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Nightfeather`,
      content: `After using Talent's <u>Follow-Up ATK</u>, recovers <span class="text-desc">1</span> Skill Point(s). This effect can trigger again after <span class="text-desc">1</span> turn(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Daggerhold`,
      content: `When Moze dispels his <b class="text-fuchsia-300">Departed</b> state, his <u>Action Advances</u> by <span class="text-desc">20%</span>. At the start of each wave, Moze's <u>Action Advances</u> by <span class="text-desc">30%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Vengewise`,
      content: `When dealing DMG by using Ultimate, it is considered as having launched a <u>Follow-Up ATK</u>. The <u>Follow-Up ATK</u> DMG taken by the <b class="text-hsr-lightning">Prey</b> increases by <span class="text-desc">25%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Oathkeeper`,
      content: `After entering battle, Moze regenerates <span class="text-desc">20</span> Energy. Each time the Additional DMG from his Talent is triggered, Moze regenerates <span class="text-desc">2</span> Energy.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Wrathbearer`,
      content: `When all allies deal DMG to the enemy target marked as <b class="text-hsr-lightning">Prey</b>, increases CRIT DMG by <span class="text-desc">40%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Deathchaser`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Heathprowler`,
      content: `When using Ultimate, increases the DMG dealt by Moze by <span class="text-desc">30%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Truthbender`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Faithbinder`,
      content: `Increases the DMG multiplier of the Talent's <u>Follow-Up ATK</u> by <span class="text-desc">25%</span>.`,
    },
  }
}
