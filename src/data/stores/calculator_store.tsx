import { EffectList } from '@src/core/engine/effectQueue'
import {
  createDefaultGlobalMod,
  DebuffTypes,
  Element,
  GlobalModifiers,
  ICharStore,
  ITeamChar,
  TalentType,
} from '@src/domain/constant'
import _ from 'lodash'
import { makeAutoObservable } from 'mobx'
import { StatsObject, StatsObjectKeysT } from '../lib/stats/baseConstant'
import { enableStaticRendering } from 'mobx-react-lite'
import { createDefaultTotal, TotalT } from './setup_store'
import { calcDefMult, calcEffRes, calcResMult } from '@src/core/engine/enemyMath'
import {
  createDefaultResMap,
  mergeConditionalForms,
  removeArrayItem,
  upsertArrayItem,
} from './store_helpers'

enableStaticRendering(typeof window === 'undefined')

export interface CalculatorStoreType {
  tab: string
  team: ITeamChar[]
  total: TotalT[]
  form: Record<string, any>[]
  computedStats: StatsObject[]
  selected: number
  res: Record<Element, number>
  weakness: Element[]
  debuffs: { type: DebuffTypes; count: number }[]
  enemy: string
  hp: number
  scaling: string
  toughness: number
  effRes: number
  level: number | string
  custom: { name: StatsObjectKeysT; value: number; debuff: boolean; toggled: boolean; memo: boolean }[][]
  customDebuff: { name: StatsObjectKeysT; value: number; debuff: boolean; toggled: boolean }[]
  globalMod: GlobalModifiers
  ahaSpd: number[]
  effects: EffectList
  setValue: <k extends keyof this>(key: k, value: this[k]) => void
  initForm: (initData: Record<string, any>[], exclude: string[]) => void
  setFormValue: (index: number, key: string, value: any, memo: boolean) => void
  setCustomValue: (
    innerIndex: number,
    key: StatsObjectKeysT,
    value: any,
    toggled: boolean,
    debuff?: boolean,
    memo?: boolean,
  ) => void
  removeCustomValue: (index: number, innerIndex: number) => void
  setTotal: (key: TalentType, index: number, name: string, value: number) => void
  getTotal: (key: TalentType, index: number) => number
  setRes: (element: Element, value: number) => void
  getEffRes: (reduction?: number) => number
  getDefMult: (level: number, defPen: number, defRed: number) => number
  getResMult: (element: Element, resPen: number) => number
  hydrate: (data: CalculatorStoreType) => void
}

export class CalculatorStore {
  tab: string
  team: ITeamChar[]
  total: TotalT[]
  form: Record<string, any>[]
  computedStats: StatsObject[]
  res: Record<Element, number>
  weakness: Element[]
  hp: number
  scaling: string
  effRes: number
  toughness: number
  debuffs: { type: DebuffTypes; count: number }[]
  enemy: string
  level: number | string
  selected: number
  custom: { name: StatsObjectKeysT; value: number; debuff: boolean; toggled: boolean; memo: boolean }[][]
  customDebuff: { name: StatsObjectKeysT; value: number; debuff: boolean; toggled: boolean }[]
  globalMod: GlobalModifiers
  ahaSpd: number[]
  effects: EffectList

  constructor() {
    this.tab = 'mod'
    this.total = Array.from({ length: 3 }, () => createDefaultTotal())
    this.team = Array(4)
    this.form = Array(4)
    this.computedStats = Array(4)
    this.selected = 0
    this.level = 1
    this.weakness = []
    this.enemy = ''
    this.scaling = '1'
    this.res = createDefaultResMap()
    this.custom = Array.from({ length: 4 }, () => [])
    this.debuffs = []
    this.customDebuff = []
    this.hp = 1
    this.toughness = 30
    this.effRes = 0
    this.globalMod = createDefaultGlobalMod()
    this.ahaSpd = []
    this.effects = null

    makeAutoObservable(this)
  }

  setValue = <k extends keyof this>(key: k, value: this[k]) => {
    this[key] = value
  }

  initForm = (initData: Record<string, any>[], exclude: string[]) => {
    this.form = mergeConditionalForms(this.form, initData, exclude)
  }

  setFormValue = (index: number, key: string, value: any, memo: boolean) => {
    if (memo) {
      this.form[index].memo[key] = value
    } else {
      this.form[index][key] = value
    }
    this.form = [...this.form]
  }

  setCustomValue = (
    innerIndex: number,
    key: StatsObjectKeysT,
    value: any,
    toggled: boolean,
    debuff: boolean = false,
    memo: boolean = false,
  ) => {
    if (debuff) {
      this.customDebuff = upsertArrayItem(this.customDebuff, innerIndex, { name: key, value, debuff, toggled })
    } else {
      const index = this.selected
      this.custom[index] = upsertArrayItem(this.custom[index], innerIndex, { name: key, value, debuff, toggled, memo })
      this.custom = [...this.custom]
    }
  }

  removeCustomValue = (index: number, innerIndex: number, debuff: boolean = false) => {
    if (debuff) {
      this.customDebuff = removeArrayItem(this.customDebuff, innerIndex)
    } else {
      this.custom[index] = removeArrayItem(this.custom[index], innerIndex)
      this.custom = [...this.custom]
    }
  }

  setTotal = (key: TalentType, index: number, name: string, value: number) => {
    _.assign(this.total[index][key], { [name]: value })
  }

  getTotal = (key: TalentType, index: number) => {
    return _.sum(_.map(this.total[index][key]))
  }

  setRes = (element: Element, value: number) => {
    this.res[element] = value
  }

  getDefMult = (level: number, defPen: number = 0, defRed: number = 0) =>
    calcDefMult(this.enemy, this.level, level, defPen, defRed)

  getResMult = (element: Element, resPen: number) =>
    calcResMult(
      this.res,
      element,
      resPen,
      Boolean(_.find(this.debuffs, (v) => v.type === DebuffTypes.ABSOLUTE)?.count),
    )

  getEffRes = (reduction?: number) => calcEffRes(this.effRes, this.level, reduction)

  hydrate = (data: CalculatorStoreType) => {
    if (!data) return

    this.form = data.form || []
  }
}
