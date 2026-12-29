import { ICharStore } from '@src/domain/constant'
import _ from 'lodash'
import { makeAutoObservable } from 'mobx'
import { enableStaticRendering } from 'mobx-react-lite'
import { formatMinorTrace } from '../../core/utils/data_format'
import { findCharacter } from '@src/core/utils/finder'

enableStaticRendering(typeof window === 'undefined')

export const DefaultCharacterStore: ICharStore = {
  level: 1,
  ascension: 0,
  cons: 0,
  cId: null,
  talents: {
    basic: 1,
    skill: 1,
    ult: 1,
    talent: 1,
    memo_skill: 1,
    memo_talent: 1,
    elation: 1,
    finality: 1,
  },
  minor_traces: Array(10),
  major_traces: {
    a2: false,
    a4: false,
    a6: false,
  },
}

export const MaxedCharacterStore: ICharStore = {
  level: 80,
  ascension: 6,
  cons: 0,
  cId: null,
  talents: {
    basic: 6,
    skill: 10,
    ult: 10,
    talent: 10,
    memo_skill: 6,
    memo_talent: 6,
    elation: 10,
    finality: 10,
  },
  minor_traces: Array(10),
  major_traces: {
    a2: true,
    a4: true,
    a6: true,
  },
}

export const DefaultAccount = _.map(['8001', '1001', '1002'], (item) => ({
  ..._.cloneDeep(DefaultCharacterStore),
  cId: item,
  minor_traces: formatMinorTrace(findCharacter(item)?.trace, Array(10).fill(false), findCharacter(item)?.overwrite),
}))

export type CharacterSort = 'name' | 'rarity' | 'id'

/** My Characters search and filters: kept for the session, never saved. */
export const DefaultCharacterFilters = {
  searchWord: '',
  element: [] as string[],
  path: [] as string[],
  owned: false,
  notOwned: false,
  sort: 'id' as CharacterSort,
}

export interface CharacterStoreType {
  filters: typeof DefaultCharacterFilters
  setFilters: (value: Partial<typeof DefaultCharacterFilters>) => void
  characters: ICharStore[]
  selected: string
  loading: boolean
  hydrated: boolean
  setValue: <k extends keyof this>(key: k, value: this[k]) => void
  addChar: (char: ICharStore) => boolean
  editChar: (id: string, char: ICharStore) => boolean
  deleteChar: (id: string) => boolean
  hydrateCharacters: (data: ICharStore[]) => void
  hydrate: (data: CharacterStoreType) => void
}

export class CharacterStore {
  characters: ICharStore[]
  selected: string
  loading: boolean
  hydrated: boolean = false
  filters = DefaultCharacterFilters

  constructor() {
    this.characters = DefaultAccount
    // set by My Characters to the first in its list, which depends on the sort and on settings
    this.selected = null
    this.loading = true

    makeAutoObservable(this)
  }

  setValue = <k extends keyof this>(key: k, value: this[k]) => {
    this[key] = value
  }

  setFilters = (value: Partial<typeof DefaultCharacterFilters>) => {
    this.filters = { ...this.filters, ...value }
  }

  addChar = (char: ICharStore) => {
    if (!char) return false
    this.characters = [char, ...this.characters]
    return true
  }

  editChar = (id: string, char: ICharStore) => {
    if (!char || !id) return false
    const index = _.findIndex(this.characters, ['cId', id])
    if (index < 0) return false
    this.characters[index] = char
    this.characters = [...this.characters]
    return true
  }

  deleteChar = (id: string) => {
    if (!id) return false
    const index = _.findIndex(this.characters, ['cId', id])
    if (index < 0) return false
    this.characters.splice(index, 1)
    this.characters = [...this.characters]
    return true
  }

  hydrateCharacters = (data: ICharStore[]) => {
    this.characters = data || DefaultAccount
  }

  hydrate = (data: CharacterStoreType) => {
    if (!data) return

    this.characters = data.characters || DefaultAccount
  }
}
