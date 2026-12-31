import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const fuXuanText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Novaburst',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Fu Xuan's Max HP to one designated enemy.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Known by Stars, Shown by Hearts',
      content: `Activates <b class="text-indigo-400">Matrix of Prescience</b>, via which Fu Xuan's teammates will Distribute <span class="text-desc">65%</span> of the DMG they receive (before this DMG is mitigated by any Shields) to Fu Xuan for <span class="text-desc">3</span> turn(s).
      <br />While affected by <b class="text-indigo-400">Matrix of Prescience</b>, all ally targets gain the <b class="text-violet-300">Knowledge</b> effect, which increases their respective Max HP by {{0}}% of Fu Xuan's Max HP, and increases CRIT Rate by {{1}}%.
      <br />When Fu Xuan is knocked down, the <b class="text-indigo-400">Matrix of Prescience</b> will be dispelled.`,
      value: [
        { base: 3, growth: 0.3, style: 'curved' },
        { base: 6, growth: 0.6, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.DEFENSE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Woes of Many Morphed to One',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Fu Xuan's Max HP to all enemies and obtains <span class="text-desc">1</span> trigger count for the HP Restore effect granted by Fu Xuan's Talent.`,
      value: [{ base: 60, growth: 4, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: 'Bleak Breeds Bliss',
      content: `While Fu Xuan is still active in combat, <b class="text-blue-300">Misfortune Avoidance</b> is applied to the entire team. With <b class="text-blue-300">Misfortune Avoidance</b>, allies take {{0}}% less DMG.
      <br />When Fu Xuan's current HP percentage falls to <span class="text-desc">50%</span> of her Max HP or less, HP Restore will be triggered for Fu Xuan, restoring her HP by {{1}}% of the amount of HP she is currently missing. This effect cannot be triggered if she receives a killing blow. This effect has <span class="text-desc">1</span> trigger count by default and can hold up to a maximum of <span class="text-desc">2</span> trigger counts.`,
      value: [
        { base: 10, growth: 0.8, style: 'curved' },
        { base: 80, growth: 1, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.RESTORE,
    },
    technique: {
      trace: 'Technique',
      title: 'Of Fortune Comes Fate',
      content: `After the Technique is used, all team members receive a Barrier, lasting for <span class="text-desc">20</span> seconds. This Barrier can block all enemy attacks, and the team will not enter combat when attacked. Entering battle while the Barrier is active will have Fu Xuan automatically activate <b class="text-indigo-400">Matrix of Prescience</b> at the start of the battle, lasting for <span class="text-desc">2</span> turn(s).`,
      tag: AbilityTag.DEFENSE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Taiyi, the Macrocosmic',
      content: `When <b class="text-indigo-400">Matrix of Prescience</b> is active, Fu Xuan will regenerate <span class="text-desc">20</span> extra Energy when she uses her Skill.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Dunjia, the Metamystic',
      content: `When Fu Xuan's Ultimate is used, heals all other allies by an amount equal to <span class="text-desc">5%</span> of Fu Xuan's Max HP plus <span class="text-desc">133</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Liuren, the Sexagenary',
      content: `If a target enemy applies Crowd Control debuffs to allies while the <b class="text-indigo-400">Matrix of Prescience</b> is active, all allies will resist all Crowd Control debuffs applied by the enemy target during the current action. This effect can only be triggered once. When <b class="text-indigo-400">Matrix of Prescience</b> is activated again, the number of times this effect can be triggered will reset.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Dominus Pacis',
      content: `The <b class="text-violet-300">Knowledge</b> effect increases CRIT DMG by 30%.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Optimus Felix',
      content: `If any ally target is struck by a killing blow while <b class="text-indigo-400">Matrix of Prescience</b> is active, then all ally targets who were struck by a killing blow during this action will not be knocked down, and <span class="text-desc">70%</span> of their Max HP is immediately restored. This effect can trigger <span class="text-desc">1</span> time per battle.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Apex Nexus',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Fortuna Stellaris',
      content: `When other allies under <b class="text-indigo-400">Matrix of Prescience</b> are attacked, Fu Xuan regenerates <span class="text-desc">5</span> Energy.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Arbiter Primus',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Omnia Vita',
      content: `Once <b class="text-indigo-400">Matrix of Prescience</b> is activated, it will keep a tally of the total HP lost by all team members in the current battle. The DMG dealt by Fu Xuan's Ultimate will increase by <span class="text-desc">200%</span> of this tally of HP loss.
      <br />This tally is also capped at <span class="text-desc">120%</span> of Fu Xuan's Max HP and the tally value will reset and re-accumulate after Fu Xuan's Ultimate is used.`,
    },
  }
}
