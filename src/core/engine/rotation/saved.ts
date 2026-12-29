/*
 * Keeping rotations: one per character on a team, and named ones that can be loaded on any team.
 */
import { Rotation, RotationBody, SettingChanges } from '@src/domain/rotation'
import _ from 'lodash'

const bodyOf = (rotation: Rotation): RotationBody =>
  _.cloneDeep(_.pick(rotation, ['base', 'normal', 'states', 'lines']))

/** The rotations of the team's other characters, with the current one among them unless it is `cId`'s. */
const parkFor = (rotation: Rotation, cId: string) => {
  const others: Record<string, RotationBody> = { ...rotation.others }
  if (rotation.character) others[rotation.character] = bodyOf(rotation)
  const own = others[cId]
  delete others[cId]
  return { own, others }
}

/**
 * Turns to another character's rotation. One who has none yet starts with the Normal settings, states and buff triggers
 * of the last one. `defaults` pins target selectors to the team's characters, under whatever the rotation has set.
 */
export const switchCharacter = (rotation: Rotation, cId: string, defaults: SettingChanges): Rotation => {
  if (cId === rotation.character) return rotation
  const { own, others } = parkFor(rotation, cId)
  const next = own || { ...bodyOf(rotation), lines: _.filter(bodyOf(rotation).lines, { type: 'cast' as const }) }
  return { ...next, normal: { ...defaults, ...next.normal }, character: cId, others }
}

/** What a named rotation keeps: one character's rotation, without the rest of the team's. */
export const rotationToSave = (rotation: Rotation): Rotation => ({
  ...bodyOf(rotation),
  character: rotation.character,
})

/** Makes a named rotation the current one. It takes the place of the one its character had. */
export const loadRotation = (current: Rotation, saved: Rotation, defaults: SettingChanges): Rotation => {
  const { others } = parkFor(current, saved.character)
  const next = bodyOf(saved)
  return { ...next, normal: { ...defaults, ...next.normal }, character: saved.character, others }
}

/**
 * Teammates a rotation's lines and states rely on who are not in the team. Normal is left out: a copy of the Calculator
 * holds every teammate's settings there, needed or not.
 */
export const missingCharacters = (rotation: Rotation, team: string[]): string[] => {
  const fromChanges = (changes: SettingChanges) =>
    _.map(changes, (value, key) => {
      const [kind, cId] = key.split('|')
      if (kind === 'f') return cId
      return kind === 'c' ? value?.owner : null
    })
  const needed = [
    ..._.flatMap(rotation.states, (state) => fromChanges(state.changes)),
    ..._.flatMap(rotation.lines, (line) => [
      // an effect ID starts with the character whose kit it is
      line.type === 'cast' ? line.effect?.split(':')[0] : null,
      ...fromChanges(line.changes),
    ]),
  ]
  return _.difference(_.uniq(_.compact(needed)), team, [rotation.character])
}
