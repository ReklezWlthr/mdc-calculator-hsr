import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const yukongText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Arrowslinger`,
      content: `Deals {{0}}% of Yukong's ATK as <b class="text-hsr-imaginary">Imaginary DMG</b> to a target enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Emboldening Salvo`,
      content: `Obtains <span class="text-desc">2</span> stack(s) of <b class="text-hsr-imaginary">Roaring Bowstrings</b> (to a maximum of <span class="text-desc">2</span> stacks). When <b class="text-hsr-imaginary">Roaring Bowstrings</b> is active, the ATK of all allies increases by {{0}}%, and every time an ally's turn (including Yukong's) ends, Yukong loses <span class="text-desc">1</span> stack of <b class="text-hsr-imaginary">Roaring Bowstrings</b>.
      <br />When it's the turn where Yukong gains <b class="text-hsr-imaginary">Roaring Bowstrings</b> by using Skill, <b class="text-hsr-imaginary">Roaring Bowstrings</b> will not be removed.`,
      value: [{ base: 40, growth: 4, style: 'curved' }],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Diving Kestrel',
      content: `If <b class="text-hsr-imaginary">Roaring Bowstrings</b> is active on Yukong when her Ultimate is used, additionally increases all allies' CRIT Rate by {{0}}% and CRIT DMG by {{1}}%. At the same time, deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{2}}% of Yukong's ATK to one designated enemy.`,
      value: [
        { base: 21, growth: 0.7, style: 'curved' },
        { base: 39, growth: 2.6, style: 'curved' },
        { base: 228, growth: 15.2, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      trace: 'Talent',
      title: `Seven Layers, One Arrow`,
      content: `Basic ATK additionally deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Yukong's ATK, and increases the Toughness Reduction of this attack by <span class="text-desc">100%</span>. This effect can be triggered again after <span class="text-desc">1</span> turn(s).`,
      value: [{ base: 40, growth: 4, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Chasing the Wind`,
      content: `After using her Technique, Yukong enters Sprint mode for <span class="text-desc">20</span> seconds. In Sprint mode, her movement speed increases by <span class="text-desc">35%</span>, and Yukong gains <span class="text-desc">2</span> stack(s) of <b class="text-hsr-imaginary">Roaring Bowstrings</b> when she enters combat by attacking enemies.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Archerion`,
      content: `Yukong can resist <span class="text-desc">1</span> debuff application for <span class="text-desc">1</span> time. This effect can be triggered again after <span class="text-desc">2</span> turn(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Bowmaster`,
      content: `When Yukong is on the field, <b class="text-hsr-imaginary">Imaginary DMG</b> dealt by all allies increases by <span class="text-desc">12%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Majestas`,
      content: `When <b class="text-hsr-imaginary">Roaring Bowstrings</b> is active, Yukong regenerates <span class="text-desc">2</span> additional Energy every time an ally takes action.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Aerial Marshal`,
      content: `At the start of battle, increases the SPD of all allies by <span class="text-desc">10%</span> for <span class="text-desc">2</span> turn(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Skyward Command`,
      content: `When any ally's current energy is equal to its energy limit, Yukong regenerates an additional <span class="text-desc">5</span> energy. This effect can only be triggered once for each ally. The trigger count is reset after Yukong uses her Ultimate.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Torrential Fusillade`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Zephyrean Echoes`,
      content: `When <b class="text-hsr-imaginary">Roaring Bowstrings</b> is active, Yukong deals <span class="text-desc">30%</span> more DMG to enemies.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `August Deadshot`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Bowstring Thunderclap`,
      content: `When Yukong uses her Ultimate, she immediately gains <span class="text-desc">1</span> stack(s) of <b class="text-hsr-imaginary">Roaring Bowstrings</b>.`,
    },
  }
}
