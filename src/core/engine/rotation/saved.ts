/*
 * Keeping rotations: the team's current one, and named ones that can be loaded on any team.
 */
import { TalentType } from '@src/domain/constant'
import { createDefaultRotation, Rotation, RotationLine, SavedRotation, SettingChanges } from '@src/domain/rotation'
import _ from 'lodash'

/** A rotation as it was kept before lines named who acts: one character's, with the others' set aside. */
type Stored = Rotation & { character?: string; others?: unknown }

/**
 * A DoT line used to tick one character's DoTs, and now ticks the team's. Lines in a row that only differ in whose they
 * were are one tick, so they become one line.
 */
const teamTicks = (lines: RotationLine[]): RotationLine[] => {
  const result: RotationLine[] = []
  let merged: string[] = [] // whose lines went into the last one
  const settingsOf = (line: RotationLine) => [line.state, line.count, line.changes, line.ended || []]
  _.forEach(lines, (line) => {
    if (line.type !== 'dot' || !line.character) {
      merged = []
      return result.push(line)
    }
    const { character, ...rest } = line
    const rows = _.mapKeys(line.rows, (_v, key) => `${character}:${key}`)
    const last = _.last(result)
    if (merged.length && !_.includes(merged, character) && _.isEqual(settingsOf(last), settingsOf(line))) {
      result[result.length - 1] = { ...last, rows: { ...last.rows, ...rows } }
      merged.push(character)
    } else {
      result.push({ ...rest, rows })
      merged = [character]
    }
  })
  return result
}

/** Himeko • Nova's hits were listed under her Talent, the allies' without a name for who casts. */
const assistSkill = (line: RotationLine): RotationLine => {
  if (line.type || line.character !== '1510' || line.group !== TalentType.TALENT) return line
  const rows = _.mapKeys(line.rows, (_v, key) =>
    key.replace(/^(?=(Total Single Target DMG|AoE|DMG per Bounce)(_SB)?$)/, 'Ally - '),
  )
  return { ...line, group: TalentType.ASSIST, rows }
}

const SOULDRAGON = /^((A6 )?Souldragon (Follow-up ATK|Additional DMG)|Ode - Bondmate Additional DMG)/

/**
 * Dan Heng • Permansor Terrae's Souldragon hits were listed under his Ultimate, and unticked. A line that had ticked
 * any gets a Talent line after it, where they all count.
 */
const souldragon = (line: RotationLine): RotationLine[] => {
  if (line.type || line.character !== '1414' || line.group !== TalentType.ULT) return [line]
  const moved = (_v: boolean, key: string) => SOULDRAGON.test(key)
  if (!_.some(_.pickBy(line.rows, moved))) return [line]
  return [
    { ...line, rows: _.omitBy(line.rows, moved) },
    { ...line, id: `${line.id}-souldragon`, group: TalentType.TALENT, rows: {} },
  ]
}

/** The Bondmate's Eidolon 6 hit was named for Souldragon, which does not deal it. */
const bondmateHit = (line: RotationLine): RotationLine => ({
  ...line,
  rows: _.mapKeys(line.rows, (_v, key) => key.replace(/^E6 Souldragon /, 'E6 ')),
})

/** Brings a stored rotation to today's shape. The ones set aside for other characters are dropped. */
export const migrate = (stored: Stored): Rotation => {
  if (!stored) return createDefaultRotation()
  const { character, others: _others, ...rotation } = stored
  return {
    ...rotation,
    lines: _.flatMap(
      teamTicks(
        _.map(rotation.lines, (line) =>
          line.type === 'cast' || line.character || !character ? line : { ...line, character },
        ),
      ),
      (line) => souldragon(bondmateHit(assistSkill(line))),
    ),
  }
}

export const rotationToSave = (rotation: Rotation): Rotation =>
  _.cloneDeep(_.pick(rotation, ['base', 'normal', 'states', 'lines']))

/** `defaults` pins target selectors to the team's characters, under whatever the rotation has set. */
export const loadRotation = (saved: Rotation, defaults: SettingChanges): Rotation => {
  const next = rotationToSave(saved)
  return { ...next, normal: { ...defaults, ...next.normal } }
}

const FILE_TYPE = 'mdc-rotation'
const FILE_VERSION = 1

/** One saved rotation on its own, to move or share. A full backup is a different shape, and each refuses the other. */
export const toRotationFile = (item: SavedRotation) => ({
  type: FILE_TYPE,
  version: FILE_VERSION,
  name: item.name,
  rotation: rotationToSave(item.rotation),
})

// absent and null both mean unset: JSON keeps a null
const isText = (value: unknown) => value == null || typeof value === 'string'

const isState = (state: any) =>
  _.isPlainObject(state) && _.every([state.id, state.name], _.isString) && _.isPlainObject(state.changes)

const isLine = (line: any) =>
  _.isPlainObject(line) &&
  typeof line.id === 'string' &&
  _.isFinite(line.count) &&
  _.isPlainObject(line.changes) &&
  _.isPlainObject(line.rows) &&
  _.every([line.character, line.effect, line.target, line.state], isText) &&
  (line.ended == null || (_.isArray(line.ended) && _.every(line.ended, _.isString)))

/**
 * The name and rotation in a file, or null if it is not a rotation file. A file can come from anyone, and what is read
 * from it is kept, so what the app relies on is checked here.
 */
export const readRotationFile = (file: any): Omit<SavedRotation, 'id'> | null => {
  if (file?.type !== FILE_TYPE || file.version !== FILE_VERSION) return null
  const name = typeof file.name === 'string' ? file.name.trim() : ''
  const { rotation } = file
  const valid =
    !!name &&
    _.includes(['defaults', 'off'], rotation?.base) &&
    _.isPlainObject(rotation.normal) &&
    _.isArray(rotation.states) &&
    _.every(rotation.states, isState) &&
    _.isArray(rotation.lines) &&
    _.every(rotation.lines, isLine)
  return valid ? { name, rotation: rotationToSave(migrate(rotation)) } : null
}

/** Who acts in a rotation. */
export const actorsOf = (lines: RotationLine[]): string[] =>
  _.uniq(_.compact(_.map(lines, (line) => (line.type === 'cast' ? null : line.character))))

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
    ...actorsOf(rotation.lines),
    ..._.flatMap(rotation.states, (state) => fromChanges(state.changes)),
    ..._.flatMap(rotation.lines, (line) => [
      // an effect ID starts with the character whose kit it is
      line.type === 'cast' ? line.effect?.split(':')[0] : null,
      line.target,
      ...fromChanges(line.changes),
    ]),
  ]
  return _.difference(_.uniq(_.compact(needed)), team)
}
