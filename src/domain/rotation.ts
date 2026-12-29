/*
 * A rotation: what one character does, line by line, and the settings each line has.
 * See docs/specs/2026-12-27-rotation-design.md.
 */
import { StatsObjectKeysT } from '@src/data/lib/stats/baseConstant'
import { TalentType } from './constant'

/**
 * Settings changed from the layer below, by setting key (see core/engine/rotation/settings.ts). Characters are named
 * by ID inside keys and values, so reordering the team keeps the rotation.
 */
export type SettingChanges = Record<string, any>

export interface CustomEntry {
  owner: string // character ID; empty for an enemy debuff
  memo: boolean
  name: StatsObjectKeysT
  value: number
  toggled: boolean
  debuff: boolean
}

/** A target selector's value: the character it points at, or its memosprite. */
export interface TargetValue {
  target: string
  memo: boolean
}

export interface RotationState {
  id: string
  name: string
  changes: SettingChanges
}

export interface RotationLine {
  id: string
  type?: 'cast' | 'dot' | 'break' // absent for an ability, which is every line saved before the others
  effect?: string // cast lines: the snapshot it casts again
  group: TalentType
  count: number
  state: string | null
  changes: SettingChanges
  rows: Record<string, boolean> // row key to ticked, where it differs from the default
}

export interface Rotation {
  character: string | null // the one being totalled
  base: 'defaults' | 'off'
  normal: SettingChanges
  states: RotationState[]
  lines: RotationLine[]
  others?: Record<string, RotationBody> // the rotations of the team's other characters, by ID
}

export type RotationBody = Pick<Rotation, 'base' | 'normal' | 'states' | 'lines'>

export interface SavedRotation {
  id: string
  name: string
  rotation: Rotation // never with `others`
}

export const createDefaultRotation = (): Rotation => ({
  character: null,
  base: 'defaults',
  normal: {},
  states: [],
  lines: [],
})
