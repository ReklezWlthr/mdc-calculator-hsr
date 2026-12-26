import { Element, ICharStore } from '@src/domain/constant'
import _ from 'lodash'
import { makeAutoObservable } from 'mobx'
import { enableStaticRendering } from 'mobx-react-lite'
import { StatsObject } from '../lib/stats/baseConstant'
import { buffedList, exList } from '../lib/stats/conditionals/conditionals_base'

enableStaticRendering(typeof window === 'undefined')

interface ISetting {
  defaultEnemyLevel: number
  travelerGender: 'PlayerBoy' | 'PlayerGirl'
  storeData: boolean
  variant: boolean
  formMode: 'default' | 'min' | 'max'
  liveOnly: boolean
  buffed: Record<string, boolean>
  exEidolon: Record<string, boolean>
}

const defaultSetting: ISetting = {
  defaultEnemyLevel: 1,
  travelerGender: 'PlayerBoy',
  storeData: false,
  variant: false,
  formMode: 'default',
  liveOnly: true,
  buffed: _.reduce(
    buffedList,
    (acc, key) => {
      acc[key] = true
      return acc
    },
    {},
  ),
  exEidolon: _.reduce(
    exList,
    (acc, key) => {
      acc[key] = false
      return acc
    },
    {},
  ),
}

export interface SettingStoreType {
  settings: ISetting
  setValue: <k extends keyof this>(key: k, value: this[k]) => void
  setSettingValue: (setting: Partial<ISetting>) => void
  hydrate: (data: SettingStoreType) => void
}

export class SettingStore {
  settings: ISetting
  appliedEnemyLevel: number = null

  constructor() {
    this.settings = _.cloneDeep(defaultSetting)

    makeAutoObservable(this)
  }

  setValue = <k extends keyof this>(key: k, value: this[k]) => {
    this[key] = value
  }

  setSettingValue = (setting: Partial<ISetting>) => {
    this.settings = { ...this.settings, ...setting }
  }

  hydrate = (data: SettingStoreType) => {
    if (!data) return

    this.settings = data.settings || defaultSetting
  }
}
