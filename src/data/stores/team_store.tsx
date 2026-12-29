import {
  createDefaultBuild,
  createDefaultWeapon,
  DefaultBuild,
  DefaultWeapon,
  Element,
  IArtifactEquip,
  IBuild,
  ITalentLevel,
  ITeamChar,
  IWeapon,
  IWeaponEquip,
  PathType,
  Stats,
} from '@src/domain/constant'
import { createDefaultRotation, Rotation, SavedRotation } from '@src/domain/rotation'
import _ from 'lodash'
import { makeAutoObservable } from 'mobx'
import { enableStaticRendering } from 'mobx-react-lite'
import { assignTeamMemberWithSwap } from './store_helpers'

enableStaticRendering(typeof window === 'undefined')

export { DefaultWeapon }

export const createDefaultCharacter = (): ITeamChar => ({
  level: 1,
  ascension: 0,
  cons: 0,
  cId: null,
  equipments: {
    weapon: createDefaultWeapon(),
    artifacts: Array(6).fill(null),
  },
  talents: {
    basic: 1,
    skill: 1,
    ult: 1,
    talent: 1,
    memo_talent: 1,
    memo_skill: 1,
    elation: 1,
    finality: 1,
  },
  minor_traces: Array(10),
  major_traces: {
    a2: false,
    a4: false,
    a6: false,
  },
})

export const DefaultCharacter: ITeamChar = createDefaultCharacter()

export interface TeamStoreType {
  characters: ITeamChar[]
  effectOrder: string[]
  rotation: Rotation
  rotations: SavedRotation[]
  selected: number
  hydrated: boolean
  setValue: <k extends keyof this>(key: k, value: this[k]) => void
  setMember: (index: number, character: ITeamChar) => void
  equipBuild: (index: number, build: IBuild) => void
  setTalentLevel: (index: number, type: keyof ITalentLevel, level: number) => void
  setMemberInfo: (index: number, info: Partial<ITeamChar>) => void
  toggleMajorTrace: (index: number, traceKey: string) => void
  toggleMinorTrace: (index: number, traceIndex: number) => void
  updateMinorTrace: (
    index: number,
    newTrace: {
      stat: Stats
      value: any
      toggled: boolean
    }[],
  ) => void
  setWeapon: (index: number, info: Partial<IWeaponEquip>) => void
  setArtifact: (index: number, type: number, aId: string | null) => void
  unequipAll: (index: number) => void
  hydrateCharacters: (data: ITeamChar[]) => void
  hydrate: (data: TeamStoreType) => void
}

export class Team {
  characters: ITeamChar[]
  effectOrder: string[]
  rotation: Rotation
  rotations: SavedRotation[] // saved by name, for any team
  selected: number
  hydrated: boolean = false

  constructor() {
    this.characters = Array.from({ length: 4 }, () => createDefaultCharacter())
    this.effectOrder = []
    this.rotation = createDefaultRotation()
    this.rotations = []
    this.selected = 0

    makeAutoObservable(this)
  }

  setValue = <k extends keyof this>(key: k, value: this[k]) => {
    this[key] = value
  }

  setMember = (index: number, character: ITeamChar) => {
    if (index < 0 || index >= this.characters.length) return
    this.characters[index] = character === DefaultCharacter ? createDefaultCharacter() : character
  }

  setMemberInfo = (index: number, info: Partial<ITeamChar>) => {
    if (index < 0 || index >= this.characters.length) return
    this.characters = assignTeamMemberWithSwap(this.characters, index, info)
  }

  equipBuild = (index: number, build: IBuild) => {
    if (!build || index < 0 || index >= this.characters.length) return
    this.characters[index].equipments = { weapon: build.weapon, artifacts: build.artifacts }
    this.characters[index] = { ...this.characters[index] }
  }

  setTalentLevel = (index: number, type: keyof ITalentLevel, level: number) => {
    if (!type || index < 0 || index >= this.characters.length) return
    this.characters[index].talents = { ...this.characters[index].talents, [type]: level }
    this.characters[index] = { ...this.characters[index] }
  }

  toggleMajorTrace = (index: number, traceKey: string) => {
    if (index < 0 || index >= this.characters.length) return
    const v = this.characters[index].major_traces[traceKey]
    this.characters[index].major_traces[traceKey] = !v
    this.characters[index] = { ...this.characters[index] }
  }

  toggleMinorTrace = (index: number, traceIndex: number) => {
    if (index < 0 || index >= this.characters.length || !this.characters[index].minor_traces?.[traceIndex]) return
    const v = this.characters[index].minor_traces[traceIndex].toggled
    this.characters[index].minor_traces[traceIndex].toggled = !v
    this.characters[index] = { ...this.characters[index] }
  }

  updateMinorTrace = (
    index: number,
    newTrace: {
      stat: Stats
      value: any
      toggled: boolean
    }[],
  ) => {
    if (index < 0 || index >= this.characters.length) return
    this.characters[index].minor_traces = newTrace
    this.characters[index] = { ...this.characters[index] }
  }

  unequipAll = (index: number) => {
    if (index < 0 || index >= this.characters.length) return
    this.characters[index].equipments = createDefaultBuild()
    this.characters[index] = { ...this.characters[index] }
  }

  setWeapon = (index: number, info: Partial<IWeaponEquip>) => {
    if (index < 0 || index >= this.characters.length) return
    this.characters[index].equipments.weapon = { ...this.characters[index].equipments.weapon, ...info }
    this.characters[index] = { ...this.characters[index] }
  }

  setArtifact = (index: number, type: number, aId: string | null) => {
    if (index < 0 || index >= this.characters.length) return
    _.forEach(this.characters, (character, i) => {
      const relics = [...character.equipments.artifacts]
      if (i === index) {
        relics[type - 1] = aId
      } else {
        const i = _.findIndex(relics, (item) => item === aId)
        if (i >= 0) relics[i] = null
      }
      character.equipments.artifacts = relics
    })
    this.characters[index] = { ...this.characters[index] }
  }

  hydrateCharacters = (data: ITeamChar[]) => {
    this.characters = data || Array.from({ length: 4 }, () => createDefaultCharacter())
  }

  hydrate = (data: TeamStoreType) => {
    if (!data) return

    this.characters = data.characters || Array.from({ length: 4 }, () => createDefaultCharacter())
  }
}
