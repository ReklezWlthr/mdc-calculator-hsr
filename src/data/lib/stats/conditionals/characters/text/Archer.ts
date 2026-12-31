import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const archerText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Kanshou and Bakuya',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Archer's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Caladbolg: Fake Spiral Sword',
      content: `Enters the <b class="text-indigo-400">Circuit Connection</b> state. Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Archer's ATK to one designated enemy. After using Skill in the <b class="text-indigo-400">Circuit Connection</b> state, the current turn does not end, and the DMG dealt by Archer's Skill increases by {{1}}%. This effect can stack up to <span class="text-desc">2</span> time(s), lasting until he exits the <b class="text-indigo-400">Circuit Connection</b> state. After actively using Skill <span class="text-desc">5</span> time(s) or when Skill Points are insufficient to use Skill again, exits the <b class="text-indigo-400">Circuit Connection</b> state. After all enemy targets have been defeated in each wave, exits the <b class="text-indigo-400">Circuit Connection</b> state.`,
      value: [
        { base: 180, growth: 18, style: 'curved' },
        { base: 60, growth: 4, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.ST,
      sp: -2,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Unlimited Blade Works',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Archer's ATK to one designated enemy and gains <span class="text-desc">2</span> point(s) of <b>Charge</b>, up to a maximum of <span class="text-desc">4</span>.`,
      value: [{ base: 600, growth: 40, style: 'curved' }],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      trace: 'Talent',
      title: `Mind's Eye (True)`,
      content: `After Archer's teammates attack enemy targets, Archer consumes <span class="text-desc">1</span> <b>Charge</b> and immediately launches Follow-up ATK on the primary target, dealing <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Archer's ATK and recovering <span class="text-desc">1</span> Skill Point. If the target is defeated before this <u>Follow-up ATK</u> is launched, the <u>Follow-up ATK</u> will be directed at one random enemy instead.`,
      value: [{ base: 100, growth: 10, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ST,
    },
    technique: {
      trace: 'Technique',
      title: 'Clairvoyance',
      content: `Immediately attacks enemies. After entering combat, deals <b class="text-hsr-quantum">Quantum DMG</b> equal to <span class="text-desc">200%</span> of Archer's ATK to all enemies and gains <span class="text-desc">1</span> point(s) of <b>Charge</b>.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Projection Magecraft',
      content: `When Archer is on the field, increases the maximum Skill Point limit by <span class="text-desc">2</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Hero of Justice',
      content: `When Archer enters combat, gains <span class="text-desc">1</span> point(s) of <b>Charge</b>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Guardian',
      content: `After allies gain a Skill Point, if there are <span class="text-desc">4</span> Skill Points or more, increases Archer's CRIT DMG by <span class="text-desc">120%</span> for <span class="text-desc">1</span> turn(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'The Unreached Dream',
      content: `After using Skill <span class="text-desc">3</span> time(s) within one turn, recovers <span class="text-desc">2</span> Skill Point(s) for allies.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'The Unfulfilled Happiness',
      content: `When using Ultimate, reduces the enemy target's <b class="text-hsr-quantum">Quantum RES</b> by <span class="text-desc">20%</span>, and applies <b class="text-hsr-quantum">Quantum</b> Weakness to it, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'The Untamed Will',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'The Unsung Life',
      content: `Increases the Ultimate DMG dealt by <span class="text-desc">150%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'The Nameless Watch',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'The Endless Pilgrimage',
      content: `When the turn starts, recovers <span class="text-desc">1</span> Skill Point for allies. The maximum number of stacks allowed for the DMG boost effect provided by this unit's Skill increases by <span class="text-desc">1</span>. The Skill DMG dealt ignores <span class="text-desc">20%</span> of DEF.`,
    },
  }
}
