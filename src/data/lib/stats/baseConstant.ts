import { IScaling } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { Element, Stats, TalentProperty, PathType, TalentType } from '@src/domain/constant'
import { BaseStatsType, StatsArray } from '@src/domain/stats'
import _ from 'lodash'

export type { StatsArray }

export const baseStatsObject: BaseStatsType = {
  // Base Stats
  BASE_ATK_C: 0,
  BASE_HP_C: 0,
  BASE_DEF_C: 0,

  BASE_ATK_L: 0,
  BASE_HP_L: 0,
  BASE_DEF_L: 0,

  BASE_ATK: 0,
  BASE_HP: 0,
  BASE_DEF: 0,
  BASE_SPD: 0,

  NAME: '',
  PATH: null,
  ELEMENT: null,
  ID: '',

  SUMMON_STATS: null,

  // Basic Stats
  [Stats.ATK]: [],
  [Stats.HP]: [],
  [Stats.DEF]: [],
  [Stats.P_ATK]: [],
  [Stats.P_HP]: [],
  [Stats.P_DEF]: [],
  [Stats.CRIT_RATE]: [{ name: 'Base Value', source: 'Self', value: 0.05 }],
  [Stats.CRIT_DMG]: [{ name: 'Base Value', source: 'Self', value: 0.5 }],
  [Stats.BE]: [],
  [Stats.ERR]: [{ name: 'Base Value', source: 'Self', value: 1 }],
  [Stats.HEAL]: [],
  [Stats.SPD]: [],
  [Stats.P_SPD]: [],
  [Stats.EHR]: [],
  [Stats.E_RES]: [],
  [Stats.ELATION]: [],

  X_HP: [], // Fu Xuan and Lynx
  X_CRIT_DMG: [], // Sparkle, Bronya, Sunday and Aventurine
  X_ATK: [], // Robin, Aglaea
  X_ELATION: [], // Yao Guang

  ELATION_MERRYMAKE: [],

  // DMG Bonuses
  [Stats.PHYSICAL_DMG]: [],
  [Stats.FIRE_DMG]: [],
  [Stats.ICE_DMG]: [],
  [Stats.LIGHTNING_DMG]: [],
  [Stats.QUANTUM_DMG]: [],
  [Stats.IMAGINARY_DMG]: [],
  [Stats.WIND_DMG]: [],
  [Stats.ALL_DMG]: [],

  SKILL_HEAL: [],
  ULT_HEAL: [],

  // Hidden Stats
  DEF_PEN: [],
  SHIELD: [],
  BREAK_EFF: [],
  I_HEAL: [],

  SUMMON_DEF_PEN: [],

  ENEMY_DMG_REDUCTION: [],

  //DEBUFFS
  ATK_REDUCTION: [],
  DEF_REDUCTION: [],
  SPD_REDUCTION: [],
  E_RES_RED: [],
  EHR_RED: [],
  VULNERABILITY: [],
  WEAKEN: [],

  FIRE_VUL: [],
  PHYSICAL_VUL: [],
  ICE_VUL: [],
  LIGHTNING_VUL: [],
  WIND_VUL: [],
  QUANTUM_VUL: [],
  IMAGINARY_VUL: [],
  BREAK_VUL: [],
  DOT_VUL: [],
  FUA_VUL: [],
  BASIC_VUL: [],
  SKILL_VUL: [],
  ULT_VUL: [],
  SUPER_BREAK_VUL: [],
  SUMMON_VUL: [],
  ELATION_VUL: [],

  ULT_RES_PEN: [],
  SKILL_RES_PEN: [],

  // RES PEN
  ALL_TYPE_RES_PEN: [],
  PHYSICAL_RES_PEN: [],
  FIRE_RES_PEN: [],
  ICE_RES_PEN: [],
  LIGHTNING_RES_PEN: [],
  WIND_RES_PEN: [],
  QUANTUM_RES_PEN: [],
  IMAGINARY_RES_PEN: [],

  ALL_TYPE_RES_RED: [],
  PHYSICAL_RES_RED: [],
  FIRE_RES_RED: [],
  ICE_RES_RED: [],
  LIGHTNING_RES_RED: [],
  WIND_RES_RED: [],
  QUANTUM_RES_RED: [],
  IMAGINARY_RES_RED: [],

  // RES
  ALL_TYPE_RES: [],

  // Talent Boosts
  BASIC_DMG: [],
  SKILL_DMG: [],
  ULT_DMG: [],
  TALENT_DMG: [],
  TECHNIQUE_DMG: [],
  DOT_DMG: [],
  FUA_DMG: [],
  ADD_DMG: [],
  SUMMON_DMG: [],
  ASSIST_DMG: [],

  BASIC_F_DMG: [],
  SKILL_F_DMG: [],
  ULT_F_DMG: [],

  BASIC_CR: [],
  SKILL_CR: [],
  ULT_CR: [],
  DOT_CR: [],
  FUA_CR: [],

  BASIC_CD: [],
  SKILL_CD: [],
  ULT_CD: [],
  TALENT_CD: [],
  TALENT_CR: [],
  TALENT_DEF_PEN: [],
  ELATION_SKILL_CR: [],
  ELATION_SKILL_CD: [],
  ELATION_SKILL_DEF_PEN: [],
  ELATION_CR: [],
  ELATION_CD: [],
  DOT_CD: [],
  FUA_CD: [],
  ADD_CD: [],

  CONTRA_TIME_CD: [],

  BASIC_DEF_PEN: [],
  SKILL_DEF_PEN: [],
  ULT_DEF_PEN: [],
  DOT_DEF_PEN: [],
  ON_TURN_DOT_DEF_PEN: [],
  FUA_DEF_PEN: [],
  BREAK_DEF_PEN: [],
  SUPER_BREAK_DEF_PEN: [],
  ELATION_DEF_PEN: [],

  CONTRA_TIME_DEF_PEN: [],
  CONTRA_BREAK_DEF_PEN: [],

  BREAK_DMG: [],
  SUPER_BREAK_DMG: [],

  SUPER_BREAK_MULT: [],
  BREAK_MULT: [],
  SUMMON_MULT: [],
  BASIC_SUPER_BREAK: [],
  TALENT_SUPER_BREAK: [],
  TECHNIQUE_SUPER_BREAK: [],
  CONTRA_BREAK_MULT: [],

  NATURAL_C_BREAK_MULT: [],

  CONTRA_AMP: [],
  FINAL_DMG: [],
  CONTRA_TIME_BOOST: [],
  CONTRA_BREAK_BOOST: [],

  CONTRA_TIME_VUL: [],

  CONTRA_BREAK_OVERRIDE: false,
  // the unit's own kit put it in Finality: Contra-Break, which also converts its Super Break DMG
  CONTRA_BREAK_STATE: false,
  CONTRA_TIME_OVERRIDE: false,

  SUPER_BREAK_SCALING: [],
  ULT_SUPER_BREAK_SCALING: [],

  // Mitigation
  DMG_REDUCTION: [],
  AGGRO: [],
  BASE_AGGRO: [],

  MAX_ENERGY: 0,
  SUMMON: false,

  // Multipliers
  BASIC_SCALING: [],
  SKILL_SCALING: [],
  MEMO_SKILL_SCALING: [],
  MEMO_TALENT_SCALING: [],
  ULT_SCALING: [],
  TALENT_SCALING: [],
  ASSIST_SCALING: [],
  TECHNIQUE_SCALING: [],

  ADD_DEBUFF: [],

  DOT_SCALING: [],
  BREAK_TICKS: [],
  WIND_SHEAR_STACK: 0,

  DOT_MULT: [],
  ELATION_SKILL_MULT: [],
  SKILL_MULT: [],
  ASSIST_MULT: [],
  ULT_MULT: [],

  CONTRA_MODE: 'none',
  FINALITY_TRACE: false, // the kit has a Finality-type Innate Trace
  BASE_CONTRA_BREAK: [],
  BASE_CONTRA_TIME: [],

  WEAKNESS: [],
  WEAKNESS_BYPASS: [],
  DAHLIA_BYPASS: false,
  SPD_LOCKED: false,

  getAtk: function (exclude?: boolean, statBonus?: number) {
    return (
      this.BASE_ATK * (1 + _.sumBy(this[Stats.P_ATK], 'value') + (statBonus || 0)) +
      _.sumBy(this[Stats.ATK], 'value') +
      (exclude ? 0 : this.getValue('X_ATK'))
    )
  },
  getHP: function (exclude?: boolean, statBonus?: number) {
    return (
      this.BASE_HP * (1 + this.getValue(Stats.P_HP) + (statBonus || 0)) +
      this.getValue(Stats.HP) +
      (exclude ? 0 : this.getValue('X_HP'))
    )
  },
  // for reading CRIT DMG into another stat. X_CRIT_DMG also holds enemy-side bonuses, which have no multiplier.
  getConvertibleCritDmg: function () {
    return this.getValue(Stats.CRIT_DMG) + _.sumBy(_.filter(this.X_CRIT_DMG, 'multiplier'), 'value')
  },
  getDef: function (statBonus?: number) {
    return (
      this.BASE_DEF * (1 + _.sumBy(this[Stats.P_DEF], 'value') + (statBonus || 0)) + _.sumBy(this[Stats.DEF], 'value')
    )
  },
  getSpd: function () {
    if (this.SPD_LOCKED) return this.BASE_SPD
    return this.BASE_SPD * (1 + _.sumBy(this[Stats.P_SPD], 'value')) + _.sumBy(this[Stats.SPD], 'value')
  },
  getTotalElation: function () {
    return (_.sumBy(this[Stats.ELATION], 'value') || 0) + (_.sumBy(this[StatsObjectKeys.X_ELATION], 'value') || 0)
  },
  getOFCSpd: function () {
    if (this.SPD_LOCKED) return this.BASE_SPD
    const flat = _.filter(this[Stats.SPD], (item) =>
      _.includes(['2-Piece', '4-Piece', 'Minor Traces', 'Main Stat', 'Sub Stat', 'Passive'], item.name),
    )
    const percentage = _.filter(this[Stats.P_SPD], (item) =>
      _.includes(['2-Piece', '4-Piece', 'Minor Traces', 'Main Stat', 'Sub Stat', 'Passive'], item.name),
    )
    return this.BASE_SPD * (1 + _.sumBy(percentage, 'value')) + _.sumBy(flat, 'value')
  },
  // Max HP as the battle starts: what the unit brings in, plus Techniques. A Technique's HP buff must be named 'Technique'
  getStartHP: function () {
    const sources = ['2-Piece', '4-Piece', 'Minor Traces', 'Main Stat', 'Sub Stat', 'Passive', 'Technique']
    const flat = _.filter(this[Stats.HP], (item) => _.includes(sources, item.name))
    const percentage = _.filter(this[Stats.P_HP], (item) => _.includes(sources, item.name))
    return this.BASE_HP * (1 + _.sumBy(percentage, 'value')) + _.sumBy(flat, 'value')
  },
  getValue: function (key: string, exclude?: StatsArray[]) {
    return _.sumBy(
      _.size(exclude)
        ? _.filter(this[key], (item) => _.every(exclude, (e) => !(e.source === item.source && e.name === item.name)))
        : this[key],
      'value',
    )
  },
  getDmgRed: function () {
    return _.min([1 - _.reduce(this.DMG_REDUCTION, (acc, curr) => acc * (1 - curr.value), 1), 0.99])
  },
  getEnemyDmgRed: function () {
    return _.min([1 - _.reduce(this.ENEMY_DMG_REDUCTION, (acc, curr) => acc * (1 - curr.value), 1), 0.99])
  },

  CALLBACK: [],

  BA_ALT: false,
  SKILL_ALT: false,
  ULT_ALT: false,
  TALENT_ALT: false,
  MEMO_SKILL_ALT: false,

  SUPER_BREAK: false,

  COUNTDOWN: 0,
  EXTRA_C_TURN: 0,

  SUMMON_ID: '',

  MAX_SP: 5,
  CYRENE_SKILL_LEVEL: 1,
}

export const TalentTypeMap = {
  [TalentType.BA]: 'BASIC',
  [TalentType.SKILL]: 'SKILL',
  [TalentType.ULT]: 'ULT',
  [TalentType.TALENT]: 'TALENT',
  // an Assist Skill counts as Skill
  [TalentType.ASSIST]: 'SKILL',
  [TalentType.TECH]: 'TECHNIQUE',
  [TalentType.SERVANT]: 'SUMMON_SKILL',
  [TalentType.SERVANT_T]: 'SUMMON_TALENT',
  [TalentType.ELATION]: 'ELATION_SKILL',
}

export const TalentPropertyMap = {
  [TalentProperty.BREAK]: 'BREAK',
  [TalentProperty.DOT]: 'DOT',
  [TalentProperty.BREAK_DOT]: 'DOT',
  [TalentProperty.SUPER_BREAK]: 'SUPER_BREAK',
  [TalentProperty.FUA]: 'FUA',
  [TalentProperty.SERVANT]: 'SUMMON',
  [TalentProperty.ELATION]: 'ELATION',
}

export type StatsObject = typeof baseStatsObject
export type StatsObjectKeysT = keyof typeof baseStatsObject

export const StatsObjectKeys = _.mapValues(baseStatsObject, (_, key) => key) as { [K in StatsObjectKeysT]: K }
