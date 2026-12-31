import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const seeleText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Thwack',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Seele's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Sheathed Blade',
      content: `Increases Seele's SPD by <span class="text-desc">25%</span> for <span class="text-desc">3</span> turn(s) and deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Seele's ATK to one designated enemy.
      <br />After an ally target attacks, if the attack target's current HP percentage is <span class="text-desc">50%</span> or below, Seele will automatically use her Skill at that target <span class="text-desc">1</span> time. This Skill does not consume Skill Points or regenerate Energy. This effect can only be triggered <span class="text-desc">1</span> time per turn and resets at the start of Seele's turn. If there are no valid targets to attack, she attacks the enemy target with the lowest HP percentage instead.`,
      value: [{ base: 180, growth: 18, style: 'curved' }],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Butterfly Flurry',
      content: `Seele enters the Amplification state and deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of her ATK to one designated enemy.`,
      value: [{ base: 360, growth: 36, style: 'curved' }],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      trace: 'Talent',
      title: 'Resurgence',
      content: `Enters the Amplification state upon defeating an enemy with Basic ATK, Skill, or Ultimate, and receives an extra turn. While in the Amplification state, increases the DMG dealt by Seele increases by {{0}}% for <span class="text-desc">3</span> turn(s).
      <br />Enemies defeated in the extra turn provided by <b>Resurgence</b> will not trigger another <b>Resurgence</b>.`,
      value: [{ base: 40, growth: 4, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Phantom Illusion',
      content: `After using her Technique, Seele gains Stealth for <span class="text-desc">20</span> second(s). While Stealth is active, Seele cannot be detected by enemies. And when entering combat by attacking enemies, Seele will immediately enter the Amplification state and deals <b class="text-hsr-quantum">Quantum DMG</b> equal to Seele's Skill DMG multiplier to random enemy target <span class="text-desc">1</span> time. This DMG is a guaranteed CRIT Hit.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Nightshade',
      content: `When defeating an enemy target, increases this unit's DMG dealt by <span class="text-desc">50%</span>. This effect can stack up to <span class="text-desc">3</span> time(s) and lasts for <span class="text-desc">3</span> turn(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Lacerate',
      content: `While Seele is in the Amplification state, her <b class="text-hsr-quantum">Quantum RES PEN</b> increases by <span class="text-desc">25%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Rippling Waves',
      content: `After using a Basic ATK, advances Seele's next action by <span class="text-desc">20%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Extirpating Slash',
      content: `When dealing DMG to an enemy whose HP percentage is <span class="text-desc">80%</span> or lower, increases CRIT Rate by <span class="text-desc">15%</span>, and ignores <span class="text-desc">20%</span> of target's DEF.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Dancing Butterfly',
      content: `The SPD Boost effect of Seele's Skill can stack up to <span class="text-desc">2</span> time(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Dazzling Tumult',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Flitting Phantasm',
      content: `Seele regenerates <span class="text-desc">15</span> Energy when she defeats an enemy.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Piercing Shards',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Shattering Shambles',
      content: `After attacking with Ultimate, Seele inflicts <b class="text-hsr-quantum">Butterfly Flurry</b> on the target for <span class="text-desc">3</span> turn(s). Enemy targets in <b class="text-hsr-quantum">Butterfly Flurry</b> will additionally take <span class="text-desc">1</span> instance of <b class="text-true">True DMG</b> equal to <span class="text-desc">30%</span> of Seele's Ultimate DMG after receiving an attack. When the target under the <b class="text-hsr-quantum">Butterfly Flurry</b> state is defeated by any unit, Seele's Talent will also be triggered.
      <br />When Seele is knocked down, the <b class="text-hsr-quantum">Butterfly Flurry</b> inflicted on the enemies will be removed.`,
    },
  }
}
