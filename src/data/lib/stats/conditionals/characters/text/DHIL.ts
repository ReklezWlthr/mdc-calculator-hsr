import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const dhilText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Beneficent Lotus`,
      content: `Uses a 2-hit attack and deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Dan Heng • Imbibitor Lunae's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt1: {
      energy: 30,
      trace: 'Enhanced Basic ATK [1]',
      title: `Transcendence`,
      content: `Uses a 3-hit attack and deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Dan Heng • Imbibitor Lunae's ATK to one designated enemy target.`,
      value: [{ base: 130, growth: 26, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: -1,
    },
    normal_alt2: {
      energy: 35,
      trace: 'Enhanced Basic ATK [2]',
      title: `Divine Spear`,
      content: `Uses a 5-hit attack and deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Dan Heng • Imbibitor Lunae's ATK to one designated enemy target. From the fourth hit onward, simultaneously deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{1}}% of Dan Heng • Imbibitor Lunae's ATK to adjacent targets.`,
      value: [
        { base: 190, growth: 38, style: 'linear' },
        { base: 30, growth: 6, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      sp: -2,
    },
    normal_alt3: {
      energy: 40,
      trace: 'Enhanced Basic ATK [3]',
      title: `Fulgurant Leap`,
      content: `Uses a 7-hit attack and deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Dan Heng • Imbibitor Lunae's ATK to one designated enemy target. From the fourth hit onward, simultaneously deal <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{1}}% of Dan Heng • Imbibitor Lunae's ATK to adjacent targets.`,
      value: [
        { base: 250, growth: 50, style: 'linear' },
        { base: 90, growth: 18, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      sp: -3,
    },
    skill: {
      trace: 'Skill',
      title: `Dracore Libre`,
      content: `Enhances Basic ATK. Enhancements may be applied up to <span class="text-desc">3</span> times consecutively. Using this ability does not consume Skill Points and is not considered as using a Skill.
      <br />Enhanced once, <b>Beneficent Lotus</b> becomes <b>Transcendence</b>.
      <br />Enhanced twice, <b>Beneficent Lotus</b> becomes <b>Divine Spear</b>.
      <br />Enhanced thrice, <b>Beneficent Lotus</b> becomes <b>Fulgurant Leap</b>.
      <br />When using <b>Divine Spear</b> or <b>Fulgurant Leap</b>, starting from the fourth hit, <span class="text-desc">1</span> stack of <b class="text-amber-500">Outroar</b> is gained before every hit. Each stack of <b class="text-amber-500">Outroar</b> increases Dan Heng • Imbibitor Lunae's CRIT DMG by {{0}}%, for a max of <span class="text-desc">4</span> stacks. These stacks last until the end of his turn.`,
      value: [{ base: 6, growth: 0.6, style: 'curved' }],
      level: skill,
      tag: AbilityTag.ENHANCE,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Azure's Aqua Ablutes All`,
      content: `Uses a 3-hit attack and deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Dan Heng • Imbibitor Lunae's ATK to one designated enemy target. At the same time, deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{1}}% of Dan Heng • Imbibitor Lunae's ATK to adjacent targets. Then, obtains <span class="text-desc">2</span> <b class="text-hsr-imaginary">Squama Sacrosancta</b>.
      <br />It's possible to hold up to <span class="text-desc">3</span> <b class="text-hsr-imaginary">Squama Sacrosancta</b>, which can be used to offset Dan Heng • Imbibitor Lunae's consumption of skill points. Consuming <b class="text-hsr-imaginary">Squama Sacrosancta</b> is considered equivalent to consuming skill points.`,
      value: [
        { base: 180, growth: 12, style: 'curved' },
        { base: 84, growth: 5.6, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.BLAST,
    },
    talent: {
      trace: 'Talent',
      title: `Righteous Heart`,
      content: `After each hit dealt during an attack, Dan Heng • Imbibitor Lunae gains <span class="text-desc">1</span> stack of <b class="text-orange-300">Righteous Heart</b>, increasing his DMG by {{0}}%. This effect can stack up to <span class="text-desc">6</span> time(s), lasting until the end of his turn.`,
      value: [{ base: 5, growth: 0.5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Heaven-Quelling Prismadrakon`,
      content: `After using his Technique, Dan Heng • Imbibitor Lunae enters the Leaping Dragon state for <span class="text-desc">20</span> seconds. While in the Leaping Dragon state, using his attack enables him to move forward rapidly for a set distance, attacking all enemies he touches and blocking all incoming attacks. After entering combat via attacking enemies in the Leaping Dragon state, Dan Heng • Imbibitor Lunae deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to <span class="text-desc">120%</span> of his ATK to all enemies, and gains <span class="text-desc">1</span> <b class="text-hsr-imaginary">Squama Sacrosancta</b>.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Star Veil`,
      content: `At the start of the battle, immediately regenerates <span class="text-desc">15</span> Energy.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Aqua Reign`,
      content: `Increases the chance to resist Crowd Control debuffs by <span class="text-desc">35%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Jolt Anew`,
      content: `When dealing DMG to enemy targets with <b class="text-hsr-imaginary">Imaginary</b> Weakness, CRIT DMG increases by <span class="text-desc">24%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Tethered to Sky`,
      content: `Increases the stackable <b class="text-orange-300">Righteous Heart</b> count by <span class="text-desc">4</span>, and gains <span class="text-desc">1</span> extra stack of <b class="text-orange-300">Righteous Heart</b> for each hit during an attack.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Imperium On Cloud Nine`,
      content: `After using his Ultimate, Dan Heng • Imbibitor Lunae's <u>action advances</u> by <span class="text-desc">100%</span> and gains <span class="text-desc">1</span> extra <b class="text-hsr-imaginary">Squama Sacrosancta</b>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Clothed in Clouds`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Zephyr's Bliss`,
      content: `The buff effect granted by <b class="text-amber-500">Outroar</b> lasts until the end of this unit's next turn.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Fall is the Pride`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Reign, Returned`,
      content: `After another ally character uses their Ultimate, the <b class="text-hsr-imaginary">Imaginary RES PEN</b> of Dan Heng • Imbibitor Lunae's next <b>Fulgurant Leap</b> attack increases by <span class="text-desc">20%</span>. This effect can stack up to <span class="text-desc">3</span> time(s).`,
    },
    ex: {
      trace: 'Affinitive Eidolon',
      title: `Moonset Stills the Deep`,
      content: `The upper limit of <b class="text-hsr-imaginary">Squama Sacrosancta</b> increases by <span class="text-desc">1</span>. For every <span class="text-desc">5</span> Skill Point(s) consumed by allies, Dan Heng • Imbibitor Lunae launches <u>Follow-Up ATK</u> and increases own DMG dealt by <span class="text-desc">240%</span>, lasting for <span class="text-desc">3</span> turns. Then, he uses a <span class="text-desc">6</span>-hit attack, dealing <b class="text-hsr-imaginary">Imaginary DMG</b> equal to <span class="text-desc">500%</span> of Dan Heng • Imbibitor Lunae's ATK to all enemies, and this unit gains <span class="text-desc">1</span> <b class="text-hsr-imaginary">Squama Sacrosancta</b>. When this instance of <u>Follow-Up ATK</u> deals DMG, it is considered as dealing <b>Basic ATK</b> DMG.`,
      image: `SkillIcon_1213_ExRank01.png`,
    },
  }
}
