import { Element, GlobalModifiers, PathType, Stats, DebuffTypes } from './constant'
import { IScaling, ISuperBreakScaling } from './conditional'

export interface StatsArray {
  max?: boolean // the value has reached its cap
  name: string
  source: string
  value: number
  original?: boolean // a MULT entry worded "X% of the original DMG": multiplies instead of adding
  base?: string | number
  multiplier?: number
  flat?: number | string
}

export interface RawBaseStatType {
  BASE_ATK_C: number
  BASE_HP_C: number
  BASE_DEF_C: number

  BASE_ATK_L: number
  BASE_HP_L: number
  BASE_DEF_L: number

  BASE_ATK: number
  BASE_HP: number
  BASE_DEF: number
  BASE_SPD: number

  NAME: string
  PATH: PathType
  ELEMENT: Element | null
  ID: string

  // Basic Stats
  [Stats.ATK]: StatsArray[]
  [Stats.HP]: StatsArray[]
  [Stats.DEF]: StatsArray[]
  [Stats.P_ATK]: StatsArray[]
  [Stats.P_HP]: StatsArray[]
  [Stats.P_DEF]: StatsArray[]
  [Stats.CRIT_RATE]: StatsArray[]
  [Stats.CRIT_DMG]: StatsArray[]
  [Stats.BE]: StatsArray[]
  [Stats.ERR]: StatsArray[]
  [Stats.HEAL]: StatsArray[]
  [Stats.SPD]: StatsArray[]
  [Stats.P_SPD]: StatsArray[]
  [Stats.EHR]: StatsArray[]
  [Stats.E_RES]: StatsArray[]
  [Stats.ELATION]: StatsArray[]

  X_HP: StatsArray[] // Fu Xuan and Lynx
  X_CRIT_DMG: StatsArray[] // Sparkle, Bronya, Sunday and Aventurine
  X_ATK: StatsArray[] // Robin, Aglaea
  X_ELATION: StatsArray[] // Yao Guang

  ELATION_MERRYMAKE: StatsArray[]

  // DMG Bonuses
  [Stats.PHYSICAL_DMG]: StatsArray[]
  [Stats.FIRE_DMG]: StatsArray[]
  [Stats.ICE_DMG]: StatsArray[]
  [Stats.LIGHTNING_DMG]: StatsArray[]
  [Stats.QUANTUM_DMG]: StatsArray[]
  [Stats.IMAGINARY_DMG]: StatsArray[]
  [Stats.WIND_DMG]: StatsArray[]
  [Stats.ALL_DMG]: StatsArray[]

  SKILL_HEAL: StatsArray[]
  ULT_HEAL: StatsArray[]

  // Hidden Stats
  DEF_PEN: StatsArray[]
  SHIELD: StatsArray[]
  BREAK_EFF: StatsArray[]
  I_HEAL: StatsArray[]

  SUMMON_DEF_PEN: StatsArray[]

  //DEBUFFS
  ATK_REDUCTION: StatsArray[]
  DEF_REDUCTION: StatsArray[]
  SPD_REDUCTION: StatsArray[]
  E_RES_RED: StatsArray[]
  EHR_RED: StatsArray[]
  VULNERABILITY: StatsArray[]
  WEAKEN: StatsArray[]

  FIRE_VUL: StatsArray[]
  PHYSICAL_VUL: StatsArray[]
  ICE_VUL: StatsArray[]
  LIGHTNING_VUL: StatsArray[]
  WIND_VUL: StatsArray[]
  QUANTUM_VUL: StatsArray[]
  IMAGINARY_VUL: StatsArray[]
  BREAK_VUL: StatsArray[]
  DOT_VUL: StatsArray[]
  FUA_VUL: StatsArray[]
  ULT_VUL: StatsArray[]
  BASIC_VUL: StatsArray[]
  SKILL_VUL: StatsArray[]
  SUPER_BREAK_VUL: StatsArray[]
  SUMMON_VUL: StatsArray[]
  ELATION_VUL: StatsArray[]

  ULT_RES_PEN: StatsArray[]
  SKILL_RES_PEN: StatsArray[]

  // RES PEN
  ALL_TYPE_RES_PEN: StatsArray[]
  PHYSICAL_RES_PEN: StatsArray[]
  FIRE_RES_PEN: StatsArray[]
  ICE_RES_PEN: StatsArray[]
  LIGHTNING_RES_PEN: StatsArray[]
  WIND_RES_PEN: StatsArray[]
  QUANTUM_RES_PEN: StatsArray[]
  IMAGINARY_RES_PEN: StatsArray[]

  ALL_TYPE_RES_RED: StatsArray[]
  PHYSICAL_RES_RED: StatsArray[]
  FIRE_RES_RED: StatsArray[]
  ICE_RES_RED: StatsArray[]
  LIGHTNING_RES_RED: StatsArray[]
  WIND_RES_RED: StatsArray[]
  QUANTUM_RES_RED: StatsArray[]
  IMAGINARY_RES_RED: StatsArray[]

  // RES
  ALL_TYPE_RES: StatsArray[]

  // Talent Boosts
  BASIC_DMG: StatsArray[]
  SKILL_DMG: StatsArray[]
  ULT_DMG: StatsArray[]
  TALENT_DMG: StatsArray[]
  TECHNIQUE_DMG: StatsArray[]
  DOT_DMG: StatsArray[]
  FUA_DMG: StatsArray[]
  ADD_DMG: StatsArray[]
  SUMMON_DMG: StatsArray[]
  ASSIST_DMG: StatsArray[]

  BASIC_F_DMG: StatsArray[]
  SKILL_F_DMG: StatsArray[]
  ULT_F_DMG: StatsArray[]

  BASIC_CR: StatsArray[]
  SKILL_CR: StatsArray[]
  ULT_CR: StatsArray[]
  DOT_CR: StatsArray[]
  FUA_CR: StatsArray[]

  BASIC_CD: StatsArray[]
  SKILL_CD: StatsArray[]
  ULT_CD: StatsArray[]
  TALENT_CD: StatsArray[]
  TALENT_CR: StatsArray[]
  TALENT_DEF_PEN: StatsArray[]
  ELATION_SKILL_CR: StatsArray[]
  ELATION_SKILL_CD: StatsArray[]
  ELATION_SKILL_DEF_PEN: StatsArray[]
  ELATION_CR: StatsArray[]
  ELATION_CD: StatsArray[]
  DOT_CD: StatsArray[]
  FUA_CD: StatsArray[]
  ADD_CD: StatsArray[]

  CONTRA_TIME_CD: StatsArray[]

  BASIC_DEF_PEN: StatsArray[]
  SKILL_DEF_PEN: StatsArray[]
  ULT_DEF_PEN: StatsArray[]
  DOT_DEF_PEN: StatsArray[]
  ON_TURN_DOT_DEF_PEN: StatsArray[]
  FUA_DEF_PEN: StatsArray[]
  BREAK_DEF_PEN: StatsArray[]
  SUPER_BREAK_DEF_PEN: StatsArray[]
  ELATION_DEF_PEN: StatsArray[]

  CONTRA_TIME_DEF_PEN: StatsArray[]
  CONTRA_BREAK_DEF_PEN: StatsArray[]

  BREAK_DMG: StatsArray[]
  SUPER_BREAK_DMG: StatsArray[]

  SUPER_BREAK_MULT: StatsArray[]
  BREAK_MULT: StatsArray[]
  SUMMON_MULT: StatsArray[]
  BASIC_SUPER_BREAK: StatsArray[]
  TALENT_SUPER_BREAK: StatsArray[]
  TECHNIQUE_SUPER_BREAK: StatsArray[]

  SUPER_BREAK_SCALING: ISuperBreakScaling[]
  ULT_SUPER_BREAK_SCALING: ISuperBreakScaling[]

  // Mitigation
  DMG_REDUCTION: StatsArray[]
  AGGRO: StatsArray[]
  BASE_AGGRO: StatsArray[]

  ENEMY_DMG_REDUCTION: StatsArray[]

  MAX_ENERGY: number
  SUMMON: boolean

  // Multipliers
  BASIC_SCALING: IScaling[]
  SKILL_SCALING: IScaling[]
  MEMO_SKILL_SCALING: IScaling[]
  MEMO_TALENT_SCALING: IScaling[]
  ULT_SCALING: IScaling[]
  TALENT_SCALING: IScaling[]
  ASSIST_SCALING: IScaling[]
  TECHNIQUE_SCALING: IScaling[]

  ADD_DEBUFF: Omit<StatsArray, 'value'>[]

  DOT_SCALING: IScaling[]
  BREAK_TICKS: IScaling[] // Break Freeze and Entanglement, which tick without being DoTs
  WIND_SHEAR_STACK: number

  DOT_MULT: StatsArray[]
  ELATION_SKILL_MULT: StatsArray[]
  SKILL_MULT: StatsArray[]
  ULT_MULT: StatsArray[]
  ASSIST_MULT: StatsArray[]
  CONTRA_BREAK_MULT: StatsArray[]

  NATURAL_C_BREAK_MULT: StatsArray[]

  CONTRA_AMP: StatsArray[]
  FINAL_DMG: StatsArray[]
  CONTRA_TIME_BOOST: StatsArray[]
  CONTRA_BREAK_BOOST: StatsArray[]
  CONTRA_TIME_VUL: StatsArray[]

  CONTRA_MODE: 'none' | 'time' | 'break'
  FINALITY_TRACE: boolean
  CONTRA_BREAK_OVERRIDE: boolean
  CONTRA_BREAK_STATE: boolean
  CONTRA_TIME_OVERRIDE: boolean

  BASE_CONTRA_TIME: StatsArray[]
  BASE_CONTRA_BREAK: StatsArray[]

  WEAKNESS: Element[]
  WEAKNESS_BYPASS: number[]
  DAHLIA_BYPASS: boolean
  SPD_LOCKED: boolean // SPD bonuses were cleared, and later ones must not be added

  getAtk: (exclude?: boolean, statBonus?: number) => number
  getHP: (exclude?: boolean, statBonus?: number) => number
  getConvertibleCritDmg: () => number
  getDef: (statBonus?: number) => number
  getSpd: () => number
  getTotalElation: () => number
  getOFCSpd: () => number
  getStartHP: () => number
  getValue: (key: string, exclude?: StatsArray[]) => number
  getDmgRed: () => number
  getEnemyDmgRed: () => number

  CALLBACK: CallbackType[]

  BA_ALT: boolean | number
  SKILL_ALT: boolean
  ULT_ALT: boolean
  TALENT_ALT: boolean
  MEMO_SKILL_ALT: boolean

  SUPER_BREAK: boolean

  COUNTDOWN: number
  EXTRA_C_TURN: number

  SUMMON_ID: string

  MAX_SP: number
  CYRENE_SKILL_LEVEL: number
}

export interface BaseStatsType extends RawBaseStatType {
  SUMMON_STATS?: RawBaseStatType
}

export type CallbackType = ((
  base: BaseStatsType,
  debuffs: { type: DebuffTypes; count: number }[],
  weakness: Element[],
  all: BaseStatsType[],
  battle: boolean,
  globalMod: GlobalModifiers,
) => any) & { weight?: number; output?: boolean; rows?: number } & Partial<EffectMeta>

/**
 * Describes a conversion or threshold, the entries that read a calculated stat. Snapshots and auras can be reordered.
 * See docs/specs/2026-12-26-buff-order-design.md.
 */
export interface EffectMeta {
  id: string // <owner character ID>:<kit, relic or lc>:<key>, stable across recalculation
  label: string // what it does, without the character's name
  source?: string // the abilities it comes from; relics and Light Cones are named by their label instead
  kind: 'snapshot' | 'aura' | 'threshold' // calculated once; live from its place in the order; always live
  rows?: number // order of the damage rows, where it differs from the stat order
  cross?: boolean // reads a teammate's stats, so it runs after the conversions that only read their owner's
  reads?: string[] // settings that change how much it gives: the rotation casts it again when one changes
}

// Effects at this weight or below form an early band, ahead of every other conversion, which may count what
// they grant. Inside the band: character effects, then memosprite ones, each by weight and then team order.
export const EARLY_WEIGHT = -10
// the band's default for thresholds
export const THRESHOLD_WEIGHT = -25
// where `final` buffs are cast
export const FINAL_WEIGHT = 10000

export const effect = (meta: EffectMeta & { weight?: number }, callback: CallbackType) => Object.assign(callback, meta)

/**
 * Callbacks run from the lowest weight to the highest, unweighted ones at 0.
 * The weight is a property because the production minifier strips function names.
 */
export const ordered = (weight: number, callback: CallbackType) => Object.assign(callback, { weight })

/** Marks a callback that only builds or rewrites damage rows. It runs after every stat callback. */
export const output = (callback: CallbackType) => Object.assign(callback, { output: true })

let deferred: (() => void)[] = null

/** The damage-row part of a callback that also changes stats. It runs with the output callbacks, in place of its owner. */
export const deferRows = (build: () => void) => (deferred ? deferred.push(build) : build())

/** Runs a callback and returns the damage-row parts it put off. */
export const collectRows = (run: () => void): (() => void)[] => {
  deferred = []
  run()
  const rows = deferred
  deferred = null
  return rows
}

export const compareWeight = (a: CallbackType, b: CallbackType) => (a?.weight || 0) - (b?.weight || 0)
