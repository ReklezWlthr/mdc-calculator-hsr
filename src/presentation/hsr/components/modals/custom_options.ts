/*
 * What the two custom modifier modals offer. Every key here has to be a stat the damage formulas read, as an entry
 * under any other name is lost, or stops the calculation.
 */
import { StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { Element, Stats } from '@src/domain/constant'
import _ from 'lodash'

interface Option {
  name: string
  value: string
}
interface FilteredOption extends Option {
  excludes?: string[]
}

export const ELEMENTS = _.filter(Element, (item) => item !== Element.NONE)

export const STAT_OPTIONS: Option[] = [
  ..._.map(
    [
      Stats.HP,
      Stats.P_HP,
      Stats.ATK,
      Stats.P_ATK,
      Stats.DEF,
      Stats.P_DEF,
      Stats.SPD,
      Stats.P_SPD,
      Stats.CRIT_RATE,
      Stats.CRIT_DMG,
      Stats.BE,
      Stats.EHR,
      Stats.E_RES,
      Stats.ALL_DMG,
      Stats.ELATION,
      Stats.HEAL,
      Stats.ERR,
    ],
    (stat) => ({ name: stat, value: stat }),
  ),
  { name: 'All-Type RES PEN', value: StatsObjectKeys.ALL_TYPE_RES_PEN },
  { name: 'All-Type DEF PEN', value: StatsObjectKeys.DEF_PEN },
  { name: 'DMG of the Original', value: StatsObjectKeys.FINAL_DMG },
  { name: 'Weakness Break Efficiency', value: StatsObjectKeys.BREAK_EFF },
  { name: 'Shield Bonus', value: StatsObjectKeys.SHIELD },
  { name: 'DMG Reduction', value: StatsObjectKeys.DMG_REDUCTION },
  { name: 'Percentage Aggro Bonus', value: StatsObjectKeys.AGGRO },
]

export const ELEMENT_OPTIONS: Option[] = [
  { name: 'Percentage Bonus', value: 'percentage' },
  { name: 'RES PEN', value: 'pen' },
]

export const elementKey = (element: Element, option: string) =>
  option === 'pen' ? `${element.toUpperCase()}_RES_PEN` : `${element} DMG%`

export const TALENTS: Option[] = [
  { name: 'Basic ATK', value: 'BASIC' },
  { name: 'Skill', value: 'SKILL' },
  { name: 'Ultimate', value: 'ULT' },
  { name: 'Talent', value: 'TALENT' },
  { name: 'Elation Skill', value: 'ELATION_SKILL' },
  { name: 'Assist Skill', value: 'ASSIST' },
]

// an Assist Skill's CRIT and DEF PEN are the Skill's, and an Elation Skill only deals Elation DMG, which takes no DMG%
const TALENT_OPTIONS: FilteredOption[] = [
  { name: 'Percentage Bonus', value: '_DMG', excludes: ['ELATION_SKILL'] },
  { name: 'DEF PEN', value: '_DEF_PEN', excludes: ['ASSIST'] },
  { name: 'CRIT Rate', value: '_CR', excludes: ['ASSIST'] },
  { name: 'CRIT DMG', value: '_CD', excludes: ['ASSIST'] },
]

export const talentOptions = (talent: string) => _.filter(TALENT_OPTIONS, (o) => !_.includes(o.excludes, talent))

export const PROPERTIES: Option[] = [
  { name: 'Follow-Up DMG', value: 'FUA' },
  { name: 'DoT', value: 'DOT' },
  { name: 'Break DMG', value: 'BREAK' },
  { name: 'Super Break DMG', value: 'SUPER_BREAK' },
  { name: 'Elation DMG', value: 'ELATION' },
  { name: 'Contra-Time DMG', value: 'CONTRA_TIME' },
  { name: 'Contra-Break DMG', value: 'CONTRA_BREAK' },
]

const PROPERTY_OPTIONS: FilteredOption[] = [
  { name: 'Percentage Bonus', value: '_DMG', excludes: ['ELATION'] },
  { name: 'DEF PEN', value: '_DEF_PEN' },
  { name: 'CRIT Rate', value: '_CR', excludes: ['DOT', 'BREAK', 'SUPER_BREAK', 'CONTRA_TIME', 'CONTRA_BREAK'] },
  { name: 'CRIT DMG', value: '_CD', excludes: ['DOT', 'BREAK', 'SUPER_BREAK', 'CONTRA_BREAK'] },
  {
    name: 'Merrymake',
    value: '_MERRYMAKE',
    excludes: ['FUA', 'DOT', 'BREAK', 'SUPER_BREAK', 'CONTRA_TIME', 'CONTRA_BREAK'],
  },
  { name: 'Final Amplification', value: '_AMP', excludes: ['FUA', 'DOT', 'BREAK', 'SUPER_BREAK', 'ELATION'] },
]

// a Contra DMG bonus is a multiplier of its own, not DMG%
export const propertyOptions = (property: string) =>
  _.map(
    _.filter(PROPERTY_OPTIONS, (o) => !_.includes(o.excludes, property)),
    (o) => (o.value === '_DMG' && _.startsWith(property, 'CONTRA_') ? { ...o, name: 'DMG Boost' } : o),
  )

// the Contra DMG bonuses are kept under other names, and both kinds share one Final Amplification
export const propertyKey = (property: string, option: string) => {
  const key = property + option
  if (key === 'CONTRA_TIME_DMG') return StatsObjectKeys.CONTRA_TIME_BOOST
  if (key === 'CONTRA_BREAK_DMG') return StatsObjectKeys.CONTRA_BREAK_BOOST
  if (option === '_AMP') return StatsObjectKeys.CONTRA_AMP
  return key
}

export const ENEMY_OPTIONS: Record<'buff' | 'red' | 'vul' | 'res', Option[]> = {
  buff: [{ name: 'DMG Reduction', value: StatsObjectKeys.ENEMY_DMG_REDUCTION }],
  red: [
    { name: 'DEF Reduction', value: StatsObjectKeys.DEF_REDUCTION },
    { name: 'Effect RES Reduction', value: StatsObjectKeys.E_RES_RED },
  ],
  vul: [
    { name: 'All-Type Vulnerability', value: StatsObjectKeys.VULNERABILITY },
    { name: 'Basic ATK Vulnerability', value: StatsObjectKeys.BASIC_VUL },
    { name: 'Skill Vulnerability', value: StatsObjectKeys.SKILL_VUL },
    { name: 'Ultimate Vulnerability', value: StatsObjectKeys.ULT_VUL },
    { name: 'DoT Vulnerability', value: StatsObjectKeys.DOT_VUL },
    { name: 'Follow-Up DMG Vulnerability', value: StatsObjectKeys.FUA_VUL },
    { name: 'Break DMG Vulnerability', value: StatsObjectKeys.BREAK_VUL },
    { name: 'Super Break DMG Vulnerability', value: StatsObjectKeys.SUPER_BREAK_VUL },
    { name: 'Memosprite DMG Vulnerability', value: StatsObjectKeys.SUMMON_VUL },
    { name: 'Elation DMG Vulnerability', value: StatsObjectKeys.ELATION_VUL },
    { name: 'Contra-Time DMG Vulnerability', value: StatsObjectKeys.CONTRA_TIME_VUL },
    ..._.map(ELEMENTS, (item) => ({ name: `${item} DMG Vulnerability`, value: `${item.toUpperCase()}_VUL` })),
  ],
  res: [
    { name: 'All-Type RES Reduction', value: StatsObjectKeys.ALL_TYPE_RES_RED },
    ..._.map(ELEMENTS, (item) => ({ name: `${item} RES Reduction`, value: `${item.toUpperCase()}_RES_RED` })),
  ],
}
