/*
 * A rotation: what the team does, line by line, and the settings each line has.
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
  // absent for an ability, which is every line saved before the others. An `aha` line has nobody acting: every
  // Elation character in the team does, at the Punchline in its changes. A `dot` line has nobody acting either: every
  // DoT on the enemy ticks once
  type?: 'cast' | 'dot' | 'break' | 'aha'
  effect?: string // cast lines: the snapshot it casts again
  character?: string // who acts, by ID; buff trigger, DoT and Aha lines have nobody acting
  memo?: boolean // a Break line: the actor's memosprite broke the enemy, not the actor
  group: TalentType
  count: number
  state: string | null
  changes: SettingChanges
  rows: Record<string, boolean> // row key to ticked, where it differs from the default
  target?: string // whom the line's buff goes to, by character ID, when it goes to one
  ended?: string[] // buffs that have run out as of this line, as `<caster ID>:<form key>`
}

export interface Rotation {
  base: 'defaults' | 'off'
  normal: SettingChanges
  states: RotationState[]
  lines: RotationLine[] // the whole team's, in the order they happen
}

export interface SavedRotation {
  id: string
  name: string
  rotation: Rotation
}

export const createDefaultRotation = (): Rotation => ({
  base: 'defaults',
  normal: {},
  states: [],
  lines: [],
})
