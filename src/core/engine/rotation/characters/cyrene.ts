/*
 * Cyrene: Demiurge's Memosprite Skill is Minuet or an Ode on one ally. See section 10.5 of
 * docs/specs/2026-12-27-rotation-design.md.
 */
import { TalentType } from '@src/domain/constant'
import { RotationLine } from '@src/domain/rotation'
import _ from 'lodash'
import type { Cast } from '../casts'
import { Modifier, on, one } from '../modifiers'

const { SERVANT } = TalentType
export const CYRENE = '1415'
/** The held buff her Odes' values are kept under. */
export const ODE_EFFECT = `${CYRENE}:kit:ode`

const CHRYSOS_HEIRS = [
  '1402',
  '1403',
  '1404',
  '1405',
  '1406',
  '1407',
  '1408',
  '1409',
  '1410',
  '1412',
  '1413',
  '1414',
  '8007',
]

/** Cyrene's Ode to one of the Chrysos Heirs, from her teammate settings. */
const ode = (heir: string, key: string, more?: Partial<Modifier>): Modifier => ({
  ...on(CYRENE, SERVANT, key)[0],
  heir,
  ...more,
})
const lasting = { lasting: true }
const ODES = [
  ode('8007', 'cyrene_tb', lasting),
  ode('1402', 'cyrene_aglaea'),
  ode('1403', 'cyrene_tribbie', lasting),
  ode('1404', 'cyrene_mydei'),
  ode('1405', 'cyrene_anaxa'),
  ode('1406', 'cyrene_cipher', { ...lasting, element: { off: 'none', on: 'patron' } }),
  ode('1407', 'cyrene_cas', { ...lasting, full: 100 }), // all the overflow it can hold
  ode('1408', 'cyrene_phainon', lasting),
  ode('1410', 'cyrene_hysilens'),
  ode('1412', 'cyrene_cerydra', lasting),
  ode('1413', 'cyrene_evernight', lasting),
]
/** Heirs whose Ode runs out after one use. */
const ONE_TIME = _.map(_.reject(ODES, 'lasting'), 'heir')

/** A line that uses Demiurge's Memosprite Skill, itself or as a buff trigger. */
export const isOdeLine = (line: RotationLine) =>
  line.type === 'cast' ? line.effect === ODE_EFFECT : !line.type && line.character === CYRENE && line.group === SERVANT

/**
 * The ally such a line uses it on, or null for Minuet of Blooms and Plumes, the attack. A line that has not chosen
 * goes to the team's only Heir with a one-time Ode, if there is exactly one.
 */
export const odeTarget = (line: RotationLine, members: string[]): string | null => {
  if (!isOdeLine(line) || !_.includes(members, CYRENE)) return null
  const allies = _.without(members, CYRENE)
  if (line.target !== undefined && line.target !== null) return _.includes(allies, line.target) ? line.target : null
  const once = _.intersection(allies, ONE_TIME)
  return once.length === 1 ? once[0] : null
}

/** What the Memosprite Skill can give, whoever it is used on. */
export const ODE_MODIFIERS: Modifier[] = _.flatten([
  // used on an ally who is not a Chrysos Heir; an Heir gets their own Ode
  [{ ...one('1415', SERVANT, 'cyrene_non_ch'), not: CHRYSOS_HEIRS }],
  ODES,
  // the kit grants this one whenever Demiurge uses the Memosprite Skill, on anyone or no one
  [{ ...on('1415', SERVANT, 'cyrene_dhpt')[0], ally: '1414' }],
])

/** Whom a line uses the Memosprite Skill on, picked once for all that it gives. */
export const odePicker = (line: RotationLine, members: string[]): Cast | null => {
  const allies = _.without(members, CYRENE)
  if (!isOdeLine(line) || !_.includes(members, CYRENE) || !allies.length) return null
  return {
    id: `${CYRENE}:ode`,
    text: 'Memosprite Skill',
    to: 'one',
    target: odeTarget(line, members),
    targets: allies,
    fresh: false,
    idle: line.type === 'cast' ? 'Nobody' : 'Minuet (no target)',
  }
}
