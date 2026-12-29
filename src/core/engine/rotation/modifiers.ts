/* What a rotation's buff tables are written with. It imports nothing else of the rotation's. */
import { TalentType } from '@src/domain/constant'
import _ from 'lodash'

export interface Modifier {
  cId: string // who casts it
  key: string // its form key
  group: TalentType
  /** `team`: the caster's form holds it. `one` and `all`: each ally's form does, and it goes to one of them or all. */
  to: 'team' | 'one' | 'all'
  target?: boolean // a selector of who has it
  needs?: string // the caster's form key for the enhanced ability that casts it
  not?: string[] // who it can never go to
  self?: boolean // the caster's own, listed as running out only on their lines
  heir?: string // an Ode: cast only when the Memosprite Skill is used on this ally
  lasting?: boolean // for the entire battle, so never listed as running out
  ally?: string // cast only with this character in the team
  full?: number // what a counter is at while on, if nothing else says
  element?: { off: string; on: string } // an element setting's values
}

export const on = (cId: string, group: TalentType, ...keys: string[]): Modifier[] =>
  _.map(keys, (key) => ({ cId, key, group, to: 'team' }))
export const one = (cId: string, group: TalentType, key: string): Modifier => ({ cId, key, group, to: 'one' })
export const all = (cId: string, group: TalentType, key: string): Modifier => ({ cId, key, group, to: 'all' })
export const aimed = (cId: string, group: TalentType, key: string): Modifier => ({
  cId,
  key,
  group,
  to: 'team',
  target: true,
})

/** The caster's own states and buffs that an ability turns on. */
export const own = (cId: string, group: TalentType, ...keys: string[]): Modifier[] =>
  _.map(on(cId, group, ...keys), (m) => ({ ...m, self: true }))

/** Kept in Normal; only a Technique that was not used is written down. */
export const techniqueKey = (cId: string) => `t|${cId}`
