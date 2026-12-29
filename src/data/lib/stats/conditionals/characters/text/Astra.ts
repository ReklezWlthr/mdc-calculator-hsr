import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'

export const astraText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Pirouette Pianissimo`,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Astra Yao's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      image: 'SkillIcon_1515_Normal.png',
    },
    normal_alt: {
      energy: 30,
      trace: 'Enhanced Basic ATK [1]',
      title: `Cadenza Cascade`,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Astra Yao's ATK to all enemies.`,
      value: [{ base: 80, growth: 16, style: 'linear' }],
      level: basic,
      tag: AbilityTag.AOE,
      sp: 1,
      image: 'SkillIcon_1515_Normal02.png',
    },
    normal_alt2: {
      energy: 10,
      trace: 'Enhanced Basic ATK [2]',
      title: `Minuet Pianissimo`,
      repeatIcon: true,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Astra Yao's ATK to one designated enemy, and <b class="text-hsr-quantum">Quantum DMG</b> equal to {{1}}% of Astra Yao's ATK to adjacent targets.`,
      value: [
        { base: 90, growth: 18, style: 'linear' },
        { base: 45, growth: 9, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      sp: 1,
      image: 'SkillIcon_1515_Normal.png',
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Shine for You in Every Hue`,
      content: `Increases all ally targets' ATK by an amount equal to {{0}}% of Astra Yao's ATK plus {{1}}, and enhances Astra Yao's Basic ATK into <b>Cadenza Cascade</b>, lasting for <span class="text-desc">3</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of this unit's every turn.`,
      value: [
        { base: 12, growth: 1.2, style: 'curved' },
        { base: 150, growth: 15, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
      image: 'SkillIcon_1515_BP.png',
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Astral Encore`,
      content: `Deploys a Zone and deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Astra Yao's ATK to all enemies. The Zone lasts for <span class="text-desc">4</span> turn(s). At the start of this unit's every turn, the Zone's duration decreases by <span class="text-desc">1</span>. While the Zone is active, DMG taken by all enemies increases by {{1}}%. After an ally character uses a Basic ATK to attack enemies, Astra Yao deals <span class="text-desc">1</span> instance of <b class="text-hsr-quantum">Quantum Additional DMG</b> equal to {{2}}% of her ATK to the target hit by this Basic ATK.`,
      value: [
        { base: 160, growth: 16, style: 'curved' },
        { base: 16, growth: 1.6, style: 'curved' },
        { base: 20, growth: 2, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_1515_Ultra.png',
    },
    talent: {
      trace: 'Talent',
      title: `Play the Galaxy's Message`,
      content: `When an ally target attacks an enemy, Astra Yao gains <span class="text-desc">1</span> <b class="text-pink-400">Syncopation</b>. Each <b class="text-pink-400">Syncopation</b> increases DMG dealt by all ally targets' Basic ATK by {{0}}%. This effect lasts for <span class="text-desc">3</span> turn(s), and its duration decreases by <span class="text-desc">1</span> at the start of this unit's every turn. Astra Yao can gain a maximum of <span class="text-desc">10</span> <b class="text-pink-400">Syncopation</b>.
      <br />
      <br /><b>Zoned In on Zero</b>
      <br />When Ellen is in the team:
      <br />After Astra Yao uses Ultimate, dispels Crowd Control debuffs on Ellen, then triggers <b>Zoned In on Zero</b> and automatically uses <span class="text-desc">1</span> instance of <b>Cadenza Cascade</b>. After that, immediately triggers Ellen's <b>Saw Teeth Trimming</b> and additionally grants Ellen <span class="text-desc">1</span> <b class="text-indigo-300">Shark's Gotta Bite</b>. After this <b>Saw Teeth Trimming</b> attack ends, triggers Ellen's <b>Ice Sea Diving</b> <span class="text-desc">1</span> more time.
      <br />After Ellen uses Ultimate, dispels Crowd Control debuffs on Astra Yao, then triggers <b>Zoned In on Zero</b> and automatically uses <span class="text-desc">1</span> instance of <b>Ice Sea Diving</b>. After that, immediately triggers Astra Yao's <b>Minuet Pianissimo</b> and grants Astra Yao <span class="text-desc">1</span> extra turn in which she can insert the use of Ultimate.
      <br />When Ellen is not in the team: After Astra Yao uses her Ultimate, she additionally regenerates <span class="text-desc">40</span> Energy.`,
      value: [{ base: 2.5, growth: 0.25, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1515_Passive.png',
      parts: [{ title: 'Zoned In on Zero', tag: AbilityTag.ENHANCE }],
    },
    technique: {
      trace: 'Technique',
      title: `An Overture in Reverie`,
      content: `After using Technique, automatically triggers Skill <span class="text-desc">1</span> time at the start of the next battle. This trigger does not consume Skill Points.`,
      tag: AbilityTag.SUPPORT,
      image: 'SkillIcon_1515_Maze.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Fantasia Scale`,
      content: `Increases CRIT Rate by <span class="text-desc">50%</span>. When Astra Yao's ATK exceeds <span class="text-desc">2,000</span>, for every <span class="text-desc">200</span> ATK beyond that threshold, increases this unit's CRIT DMG by <span class="text-desc">20%</span>, up to a max increase of <span class="text-desc">200%</span>.`,
      image: 'SkillIcon_1515_SkillTree1.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Filigree Aria`,
      content: `When using <b>Cadenza Cascade</b>, additionally regenerates <span class="text-desc">10</span> Energy.`,
      image: 'SkillIcon_1515_SkillTree2.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Nevernight Tour`,
      content: `When an ally target uses Basic ATK, Astra Yao additionally gains <span class="text-desc">1</span> <b class="text-pink-400">Syncopation</b>. While holding <b class="text-pink-400">Syncopation</b>, increases DMG dealt by all ally targets by <span class="text-desc">40%</span>.`,
      image: 'SkillIcon_1515_SkillTree3.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Her Drumbeat Moves the Stars`,
      content: `While the Zone is active, after an ally character uses an attack that deals Basic ATK DMG, they additionally deal <span class="text-desc">1</span> instance of <b class="text-true">True DMG</b> equal to <span class="text-desc">24%</span> of this attack's the total DMG to the hit target with the highest current HP. The Energy regeneration effect of the Trace <b>Filigree Aria</b> increases to <span class="text-desc">20</span>.`,
      image: 'SkillIcon_1515_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: `The Sun Sets in Her Eyes`,
      content: `Skill additionally increases all ally targets' ATK by an amount equal to <span class="text-desc">12%</span> of Astra Yao's ATK. Each <b class="text-pink-400">Syncopation</b> additionally increases all ally targets' CRIT DMG by <span class="text-desc">4%</span>, up to a max increase of <span class="text-desc">40%</span>.`,
      image: 'SkillIcon_1515_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Shh, the Wind Has Ears`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1515_BP.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Toasted Alone on Both Sides`,
      content: `The DMG multiplier of <b>Cadenza Cascade</b> increases by <span class="text-desc">60%</span> of the original multiplier, and the DMG multiplier of the Ultimate increases by <span class="text-desc">100%</span> of the original multiplier.`,
      image: 'SkillIcon_1515_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: `The Stylus Scripts Her Soul`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
      image: 'SkillIcon_1515_Ultra.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Until the Footlights Flare`,
      content: `While the Zone is active, all ally targets' <b>All-Type RES PEN</b> increases by <span class="text-desc">20%</span>. After Astra Yao uses Ultimate, regenerates a fixed amount of <span class="text-desc">240</span> Energy. This effect can be triggered again after every <span class="text-desc">4</span> instance(s) of Ultimate used. When combat starts, Astra Yao gains <span class="text-desc">10</span> <b class="text-pink-400">Syncopation</b>.`,
      image: 'SkillIcon_1515_Rank6.png',
    },
  }
}
