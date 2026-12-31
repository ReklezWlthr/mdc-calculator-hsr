import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const drRatioText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Mind is Might',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Dr. Ratio's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Intellectual Midwifery',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Dr. Ratio's ATK to one designated enemy target.`,
      value: [{ base: 75, growth: 7.5, style: 'curved' }],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Syllogistic Paradox',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Dr. Ratio's ATK to one designated enemy target and applies <b class="text-red">Wiseman's Folly</b>. When Dr. Ratio's teammates attack a target afflicted with <b class="text-red">Wiseman's Folly</b>, Dr. Ratio launches <span class="text-desc">1</span> instance of his Talent's <u>Follow-Up ATK</u> against this target.
      <br /><b class="text-red">Wiseman's Folly</b> can be triggered for up to <span class="text-desc">2</span> times and only affects the most recent target of Dr. Ratio's Ultimate. This trigger count resets after Dr. Ratio's Ultimate is used.`,
      value: [{ base: 144, growth: 9.6, style: 'curved' }],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      energy: 5,
      trace: 'Talent',
      title: 'Cogito, Ergo Sum',
      content: `When using his Skill, Dr. Ratio has a <span class="text-desc">40%</span> <u>fixed chance</u> of launching a <u>Follow-Up ATK</u> against his target for <span class="text-desc">1</span> time, dealing <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Dr. Ratio's ATK. For each debuff the target enemy has, the <u>fixed chance</u> of launching <u>Follow-Up ATK</u> increases by <span class="text-desc">20%</span>. If the target enemy is defeated before the <u>Follow-Up ATK</u> triggers, the <u>Follow-Up ATK</u> will be directed at a single random enemy instead.`,
      value: [{ base: 135, growth: 13.5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ST,
    },
    technique: {
      trace: 'Technique',
      title: 'Mold of Idolatry',
      content: `After using Technique, creates a Special Dimension that Taunts nearby enemies, lasting for <span class="text-desc">10</span> second(s). After entering battle with enemies in this Special Dimension, there is a <span class="text-desc">100%</span> <u>base chance</u> to reduce each single enemy target's SPD by <span class="text-desc">15%</span> for <span class="text-desc">2</span> turn(s). Only <span class="text-desc">1</span> Dimension Effect created by allies can exist at the same time.`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Summation',
      content: `When Dr. Ratio uses his Skill, for every debuff on the target, his CRIT Rate increases by <span class="text-desc">2.5%</span> and CRIT DMG by <span class="text-desc">5%</span>. This effect can stack up to <span class="text-desc">6</span> time(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Inference',
      content: `When Skill is used to attack an enemy target, there is a <span class="text-desc">100%</span> <u>base chance</u> to reduce the attacked enemy target's Effect RES by <span class="text-desc">10%</span> for <span class="text-desc">2</span> turn(s).`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Deduction',
      content: `When dealing DMG to a target that has <span class="text-desc">3</span> or more debuff(s), for each debuff the target has, the DMG dealt by Dr. Ratio to this target increases by <span class="text-desc">10%</span>, up to a maximum increase of <span class="text-desc">50%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Pride Comes Before a Fall',
      content: `The maximum stackable count for the Trace "Summation" increases by <span class="text-desc">4</span>. When a battle begins, immediately obtains <span class="text-desc">4</span> stacks of Summation. Needs to unlock Summation first.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'The Divine Is in the Details',
      content: `When his Talent's <u>Follow-Up ATK</u> hits a target, for every debuff the target has, deals <b class="text-hsr-imaginary">Imaginary Additional DMG</b> equal to <span class="text-desc">20%</span> of Dr. Ratio's ATK. This effect can be triggered for a maximum of <span class="text-desc">4</span> time(s) during each <u>Follow-Up ATK</u>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Know Thyself',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Ignorance Is Blight',
      content: `When triggering the Talent, additionally regenerates <span class="text-desc">15</span> Energy for Dr. Ratio.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Sic Itur Ad Astra',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Vincit Omnia Veritas',
      content: `Additionally increases the trigger count for <b class="text-red">Wiseman's Folly</b> by <span class="text-desc">1</span>. The DMG dealt by the Talent's <u>Follow-Up ATK</u> increases by <span class="text-desc">50%</span>.`,
    },
  }
}
