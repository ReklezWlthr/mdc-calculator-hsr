import { EffectList } from '@src/core/engine/effectQueue'
import {
  createDefaultGlobalMod,
  DebuffTypes,
  DefaultGlobalMod,
  Element,
  GlobalModifiers,
  ITeamChar,
  TalentType,
} from '@src/domain/constant'
import { Rotation } from '@src/domain/rotation'
import _ from 'lodash'
import { makeAutoObservable } from 'mobx'
import { enableStaticRendering } from 'mobx-react-lite'
import { StatsObjectKeysT } from '../lib/stats/baseConstant'
import { calcDefMult, calcEffRes, calcEhr, calcResMult } from '@src/core/engine/enemyMath'
import {
  assignTeamMemberWithSwap,
  createDefaultResMap,
  mergeConditionalForms,
  removeArrayItem,
  upsertArrayItem,
} from './store_helpers'
import { removeRelicFrom } from '@src/core/utils/relic_usage'

enableStaticRendering(typeof window === 'undefined')

export interface TSetup {
  char: ITeamChar[]
  effectOrder?: string[]
  rotation?: Rotation
  name: string
  id: string
}

export interface TSetupPlus extends TSetup {
  total: TotalT
  buffed: Record<string, boolean>
  exEidolon: Record<string, boolean>
}

export const createDefaultTotal = (): TotalT => ({
  [TalentType.BA]: {},
  [TalentType.SKILL]: {},
  [TalentType.ULT]: {},
  [TalentType.TALENT]: {},
  [TalentType.ASSIST]: {},
  [TalentType.TECH]: {},
  [TalentType.SERVANT]: {},
  [TalentType.SERVANT_T]: {},
})

export const defaultTotal = createDefaultTotal()

export type CustomSetterT = (
  innerIndex: number,
  key: StatsObjectKeysT,
  value: any,
  toggled: boolean,
  debuff?: boolean,
  memo?: boolean,
) => void
export type CustomRemoverT = (_index: number, innerIndex: number) => void

export type TotalT = {
  [TalentType.BA]: Record<string, number>
  [TalentType.SKILL]: Record<string, number>
  [TalentType.ULT]: Record<string, number>
  [TalentType.TALENT]: Record<string, number>
  [TalentType.ASSIST]: Record<string, number>
  [TalentType.TECH]: Record<string, number>
  [TalentType.SERVANT]: Record<string, number>
  [TalentType.SERVANT_T]: Record<string, number>
}

export interface SetupStoreType {
  mode: string
  team: TSetup[]
  tab: string
  selected: number[]
  main: TSetupPlus
  mainChar: string
  comparing: TSetupPlus[]
  custom: {
    name: StatsObjectKeysT
    value: number
    debuff: boolean
    toggled: boolean
    memo: boolean
  }[][][]
  customDebuff: {
    name: StatsObjectKeysT
    value: number
    debuff: boolean
    toggled: boolean
  }[][]
  forms: Record<string, any>[][]
  hydrated: boolean
  res: Record<Element, number>
  level: number | string
  enemy: string
  hp: number
  scaling: string
  toughness: number
  effRes: number
  weakness: Element[]
  globalMod: GlobalModifiers[]
  ahaSpd: number[][]
  effects: EffectList[]
  compareView: 'hit' | 'rotation'
  rotationSetup: number // the Compare setup whose rotation is being edited
  setValue: <k extends keyof this>(key: k, value: this[k]) => void
  setGlobalValue: (setupIndex: number, key: string, value: any) => void
  setEffects: (setupIndex: number, value: EffectList) => void
  initForm: (i: number, initData: Record<string, any>[], exclude: string[]) => void
  setForm: (index: number, value: Record<string, any>[]) => void
  setFormValue: (setupIndex: number, charIndex: number, key: string, value: any, memo: boolean, sync: boolean) => void
  setComparing: (value: Partial<ITeamChar>) => void
  setBuffed: (index: number, cId: string, value: boolean) => void
  setExEidolon: (index: number, cId: string, value: boolean) => void
  setTotal: (key: TalentType, index: number, name: string, value: number) => void
  getTotal: (key: TalentType, index: number) => number
  setRes: (element: Element, value: number) => void
  getEffRes: (reduction?: number) => number
  getEhr: (reduction?: number) => number
  getDefMult: (level: number, defPen: number, defRed: number) => number
  getResMult: (element: Element, resPen: number, absolute?: boolean) => number
  clearTotal: () => void
  clearComparing: () => void
  setCustomValue: CustomSetterT
  removeCustomValue: CustomRemoverT
  saveTeam: (team: TSetup) => boolean
  editTeam: (tId: string, team: Partial<TSetup>) => boolean
  deleteTeam: (tId: string) => boolean
  findTeam: (tId: string) => TSetup
  removeArtifact: (aId: string) => void
  hydrateTeams: (data: TSetup[]) => void
  hydrate: (data: SetupStoreType) => void
}

export class SetupStore {
  mode: string
  selected: number[]
  tab: string
  team: TSetup[]
  main: TSetupPlus
  mainChar: string
  comparing: TSetupPlus[]
  custom: {
    name: StatsObjectKeysT
    value: number
    debuff: boolean
    toggled: boolean
    memo: boolean
  }[][][]
  customDebuff: {
    name: StatsObjectKeysT
    value: number
    debuff: boolean
    toggled: boolean
  }[][]
  hydrated: boolean = false
  forms: Record<string, any>[][]
  res: Record<Element, number>
  level: number | string
  enemy: string
  hp: number
  toughness: number
  effRes: number
  weakness: Element[]
  scaling: string
  globalMod: GlobalModifiers[]
  ahaSpd: number[][]
  effects: EffectList[]
  compareView: 'hit' | 'rotation'
  rotationSetup: number

  constructor() {
    this.mode = 'avg'
    this.team = []
    this.tab = 'mod'
    this.selected = [0, 0]
    this.custom = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => []))
    this.customDebuff = Array.from({ length: 4 }, () => [])
    this.main = null
    this.mainChar = null
    this.comparing = Array(3)
    this.forms = Array(4)
    this.scaling = '1'
    this.res = createDefaultResMap()
    this.level = 1
    this.enemy = ''
    this.hp = 1
    this.toughness = 30
    this.effRes = 0
    this.weakness = []
    this.globalMod = Array.from({ length: 4 }, () => createDefaultGlobalMod())
    this.ahaSpd = Array.from({ length: 4 }, () => [])
    this.effects = Array(4)
    this.compareView = 'hit'
    this.rotationSetup = 0

    makeAutoObservable(this)
  }

  setEffects = (setupIndex: number, value: EffectList) => {
    this.effects[setupIndex] = value
  }

  setGlobalValue = (setupIndex: number, key: string, value: any) => {
    this.globalMod[setupIndex][key] = value
    this.globalMod = _.cloneDeep(this.globalMod)
  }

  setValue = <k extends keyof this>(key: k, value: this[k]) => {
    this[key] = value
  }

  initForm = (i: number, initData: Record<string, any>[], exclude: string[]) => {
    this.forms[i] = mergeConditionalForms(this.forms[i], initData, exclude)
  }

  setForm = (index: number, value: Record<string, any>[]) => {
    this.forms[index] = value
    this.forms = [...this.forms]
  }

  setFormValue = (setupIndex: number, index: number, key: string, value: any, memo: boolean, sync: boolean) => {
    if (memo) {
      this.forms[setupIndex][index].memo[key] = value
    } else {
      this.forms[setupIndex][index][key] = value
    }
    if (sync) {
      for (const form of this.forms) {
        if (!form) continue
        for (const char of form) {
          if (_.has(char, key)) char[key] = value
        }
      }
    }
    // useCalculator watches forms[i] and custom[i], so each changed setup needs a new array.
    this.forms = _.map(this.forms, (form, i) => (form && (sync || i === setupIndex) ? [...form] : form))
  }

  setTotal = (key: TalentType, index: number, name: string, value: number) => {
    if (index === 0) {
      _.assign(this.main.total[key], { [name]: value })
    } else {
      this.comparing[index - 1] && _.assign(this.comparing[index - 1].total[key], { [name]: value })
    }
  }

  setBuffed = (index: number, cId: string, value: boolean) => {
    if (index === 0) {
      this.main.buffed[cId] = value
      this.main.buffed = _.cloneDeep(this.main.buffed)
    } else {
      if (this.comparing[index - 1]) {
        this.comparing[index - 1].buffed[cId] = value
        this.comparing[index - 1].buffed = _.cloneDeep(this.comparing[index - 1].buffed)
      }
    }
  }

  setExEidolon = (index: number, cId: string, value: boolean) => {
    if (index === 0) {
      this.main.exEidolon[cId] = value
      this.main.exEidolon = _.cloneDeep(this.main.exEidolon)
    } else {
      if (this.comparing[index - 1]) {
        this.comparing[index - 1].exEidolon[cId] = value
        this.comparing[index - 1].exEidolon = _.cloneDeep(this.comparing[index - 1].exEidolon)
      }
    }
  }

  clearTotal = () => {
    if (this.main) this.main.total = createDefaultTotal()
    if (this.comparing[0]) this.comparing[0].total = createDefaultTotal()
    if (this.comparing[1]) this.comparing[1].total = createDefaultTotal()
    if (this.comparing[2]) this.comparing[2].total = createDefaultTotal()
  }

  getTotal = (key: TalentType, index: number) => {
    if (index === 0) {
      return _.sum(_.map(this.main.total[key]))
    } else {
      return _.sum(_.map(this.comparing[index - 1]?.total[key]))
    }
  }

  setRes = (element: Element, value: number) => {
    this.res[element] = value
  }

  getDefMult = (level: number, defPen: number = 0, defRed: number = 0) =>
    calcDefMult(this.enemy, this.level, level, defPen, defRed)

  getResMult = (element: Element, resPen: number, absolute?: boolean) =>
    calcResMult(this.res, element, resPen, absolute)

  getEffRes = (reduction?: number) => calcEffRes(this.effRes, this.level, reduction)

  getEhr = (reduction?: number) => calcEhr(this.level, reduction)

  setComparing = (value: Partial<ITeamChar>) => {
    const [setupIndex, charIndex] = this.selected
    if (setupIndex === 0) {
      this.main.char = assignTeamMemberWithSwap(this.main.char, charIndex, value)
      this.main = { ...this.main }
    } else {
      const arr = this.comparing[setupIndex - 1]
      arr.char = assignTeamMemberWithSwap(arr.char, charIndex, value)
      this.comparing = [...this.comparing]
    }
  }

  clearComparing = () => {
    const [setupIndex, charIndex] = this.selected
    if (setupIndex === 0) {
      this.main.char[charIndex] = null
      this.main = { ...this.main }
    } else {
      this.comparing[setupIndex - 1].char[charIndex] = null
      this.comparing = [...this.comparing]
    }
  }

  setCustomValue = (
    innerIndex: number,
    key: StatsObjectKeysT,
    value: any,
    toggled: boolean,
    debuff: boolean = false,
    memo: boolean = false,
  ) => {
    const [setupIndex, charIndex] = this.selected
    if (debuff) {
      this.customDebuff[setupIndex] = upsertArrayItem(this.customDebuff[setupIndex], innerIndex, {
        name: key,
        value,
        debuff,
        toggled,
      })
      this.customDebuff = [...this.customDebuff]
    } else {
      this.custom[setupIndex][charIndex] = upsertArrayItem(this.custom[setupIndex][charIndex], innerIndex, {
        name: key,
        value,
        debuff,
        toggled,
        memo,
      })
      this.custom[setupIndex] = [...this.custom[setupIndex]]
      this.custom = [...this.custom]
    }
  }

  removeCustomValue = (_index: number, innerIndex: number, debuff: boolean = false) => {
    const [setupIndex, charIndex] = this.selected
    if (debuff) {
      this.customDebuff[setupIndex] = removeArrayItem(this.customDebuff[setupIndex], innerIndex)
      this.customDebuff = [...this.customDebuff]
    } else {
      this.custom[setupIndex][charIndex] = removeArrayItem(this.custom[setupIndex][charIndex], innerIndex)
      this.custom[setupIndex] = [...this.custom[setupIndex]]
      this.custom = [...this.custom]
    }
  }

  saveTeam = (team: TSetup) => {
    if (!team) return false
    this.team = [...this.team, team]
    return true
  }

  editTeam = (tId: string, team: Partial<TSetup>) => {
    if (!team || !tId) return false
    const index = _.findIndex(this.team, ['id', tId])
    if (index < 0) return false
    this.team[index] = { ...this.team[index], ...team }
    this.team = [...this.team]
    return true
  }

  deleteTeam = (tId: string) => {
    if (!tId) return false
    const index = _.findIndex(this.team, ['id', tId])
    if (index < 0) return false
    this.team.splice(index, 1)
    this.team = [...this.team]
    return true
  }

  findTeam = (tId: string) => {
    return _.find(this.team, (item) => item.id === tId)
  }

  // new objects throughout, so a Compare setup never edits the saved team it was copied from, and saving notices
  removeArtifact = (aId: string) => {
    const strip = <T extends TSetup>(setup: T): T => {
      if (!setup) return setup
      const char = removeRelicFrom(setup.char, aId)
      return char === setup.char ? setup : { ...setup, char }
    }
    this.team = _.map(this.team, strip)
    this.main = strip(this.main)
    this.comparing = Array.from(this.comparing, strip)
  }

  hydrateTeams = (data: TSetup[]) => {
    this.team = data || []
  }

  hydrate = (data: SetupStoreType) => {
    if (!data) return

    this.team = data.team || []
  }
}
