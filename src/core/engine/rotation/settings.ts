/*
 * What a rotation line's settings are: the starting point, then Normal, then the line's state, then the line's own
 * changes. A setting is kept under a key that does not depend on team order.
 *
 *   f|<character ID>|<0 or 1 for the memosprite>|<form key>
 *   g|<global modifier>
 *   c|<entry id>   custom modifier or enemy debuff
 */
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { mergeConditionalForms } from '@src/data/stores/store_helpers'
import { createDefaultGlobalMod, GlobalModifiers, ITeamChar, PathType, SummonName } from '@src/domain/constant'
import { CustomEntry, Rotation, RotationLine, SettingChanges, TargetValue } from '@src/domain/rotation'
import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import {
  buildArtifactConditionals,
  buildBreakContents,
  buildInitialForms,
  buildWeaponConditionals,
} from '../conditionalSetup'

/** A toggle as one team slot's form holds it. */
export interface SettingContent {
  id: string
  type: string
  text?: string
  short?: string
  sub?: string
  wearer?: string
  auto?: boolean
  trace?: string
  min?: number
  owner?: number
  options?: { name: string; value: string }[]
}

export interface SettingSchema {
  team: ITeamChar[]
  forms: Record<string, any>[] // the built-in defaults, by slot
  contents: Record<string, SettingContent>[] // by slot, then form key
}

export const formKey = (cId: string, memo: boolean, key: string) => `f|${cId}|${memo ? 1 : 0}|${key}`
export const globalKey = (key: string) => `g|${key}`
export const customKey = (id: string) => `c|${id}`

/** Gathers every toggle each slot can hold, the way the Calculator builds its forms. */
export const buildSchema = (
  team: ITeamChar[],
  artifacts: Parameters<typeof buildArtifactConditionals>[1],
  conditionals: any[],
  baseStats: StatsObject[],
): SettingSchema => {
  const artifactConditionals = buildArtifactConditionals(team, artifacts)
  const weapons = buildWeaponConditionals(team, 0)
  const breaks = buildBreakContents(baseStats)
  const allyContents = (i: number) =>
    _.flatMap(conditionals, (item, owner) =>
      owner === i ? [] : _.map(item?.allyContent, (content) => ({ ...content, owner })),
    )
  const { forms, excluded } = buildInitialForms({
    conditionals,
    artifactConditionals,
    weaponSelectable: weapons.weaponSelectable,
    breakContents: breaks,
    allyContents,
    formMode: 'default',
  })
  const contents = _.map(conditionals, (item, i) =>
    _.keyBy(
      _.filter(
        _.compact([
          ..._.concat<any>(
            item?.content,
            item?.teammateContent,
            allyContents(i),
            artifactConditionals[i]?.content,
            artifactConditionals[i]?.teamContent,
            weapons.weaponSelectable(i),
            breaks[i],
          ),
        ]),
        'show',
      ),
      'id',
    ),
  )
  return { team, forms: mergeConditionalForms([], forms, excluded), contents }
}

/** Gear toggles from an ally carry the wearer's slot; the stored key names the wearer instead. */
const storedKey = (schema: SettingSchema, slot: number, key: string) => {
  const owner = schema.contents[slot]?.[key]?.owner
  if (!_.isNumber(owner) || !key.endsWith(`_${owner}`)) return key
  return `${key.slice(0, -`_${owner}`.length)}@${schema.team[owner]?.cId}`
}

const formKeyIn = (schema: SettingSchema, stored: string) => {
  const [base, wearer] = stored.split('@')
  if (!wearer) return stored
  const owner = _.findIndex(schema.team, (member) => member?.cId === wearer)
  return owner < 0 ? null : `${base}_${owner}`
}

/** A selector whose options are the team's characters and memosprites, so its value is a slot number. */
export const isTargetContent = (schema: SettingSchema, content: SettingContent) =>
  content?.type === 'element' &&
  _.size(content.options) > 1 &&
  _.every(content.options, ({ name, value }) => {
    if (value === '0') return true
    const n = +value
    const cId = schema.team[n > 10 ? n - 11 : n - 1]?.cId
    return !!cId && name === (n > 10 ? SummonName[cId] : findCharacter(cId)?.name)
  })

const toTarget = (schema: SettingSchema, value: any): TargetValue | string => {
  const n = +value
  if (!n) return '0'
  const memo = n > 10
  return { target: schema.team[memo ? n - 11 : n - 1]?.cId, memo }
}

const fromTarget = (schema: SettingSchema, value: any) => {
  if (!_.isPlainObject(value)) return value
  const { target, memo } = value as TargetValue
  const slot = _.findIndex(schema.team, (member) => member?.cId === target)
  return slot < 0 ? undefined : String(slot + (memo ? 11 : 1))
}

/** The key and stored value of a change made in one slot's form. */
export const storeSetting = (schema: SettingSchema, slot: number, key: string, value: any, memo: boolean) => {
  const content = schema.contents[slot]?.[key]
  return {
    key: formKey(schema.team[slot]?.cId, memo, storedKey(schema, slot, key)),
    value: isTargetContent(schema, content) ? toTarget(schema, value) : value,
  }
}

// Current HP inputs have no "off" value: their minimum is not one
const isCurrentHp = (content: SettingContent) =>
  content.id === 'arlan_hp' || content.id === 'ff_talent' || /current hp/i.test(content.text || '')

const off = (content: SettingContent, value: any) => {
  if (!content) return value
  if (content.type === 'toggle') return false
  if (content.type === 'number') return isCurrentHp(content) ? value : content.min || 0
  if (content.type === 'multiple') return []
  return value
}

export const isTechniqueSetting = (content: SettingContent) => /technique/i.test(content?.trace || '')

export interface ResolvedSettings {
  forms: Record<string, any>[]
  globalMod: GlobalModifiers
  custom: (CustomEntry & { id: string })[][]
  customDebuff: (CustomEntry & { id: string })[]
}

/** The layers that apply to a line, or to a state or Normal when there is no line. */
export const layers = (rotation: Rotation, stateId?: string | null, line?: RotationLine): SettingChanges[] => [
  rotation.normal,
  _.find(rotation.states, ['id', stateId])?.changes || {},
  line?.changes || {},
]

export const resolveSettings = (
  schema: SettingSchema,
  base: Rotation['base'],
  [normal, ...above]: SettingChanges[],
): ResolvedSettings => {
  const forms = _.cloneDeep(schema.forms)
  const globalMod = createDefaultGlobalMod()

  if (base === 'off') {
    _.forEach(forms, (form, slot) => {
      _.forEach([form, form?.memo], (values) =>
        _.forEach(values, (value, key) => {
          if (key !== 'memo') values[key] = off(schema.contents[slot]?.[key], value)
        }),
      )
    })
    Object.assign(globalMod, { broken: false, frozen: false, finality: false })
  }

  // Technique toggles are settled before the battle starts, so only Normal can change them
  const technique = (key: string) => {
    const [kind, cId, , stored] = key.split('|')
    if (kind !== 'f') return false
    const slot = _.findIndex(schema.team, (member) => member?.cId === cId)
    return isTechniqueSetting(schema.contents[slot]?.[formKeyIn(schema, stored)])
  }
  const changes: SettingChanges = Object.assign(
    {},
    normal,
    ..._.map(above, (layer) => _.omitBy(layer, (_value, key) => technique(key))),
  )

  const custom: ResolvedSettings['custom'] = _.map(schema.team, () => [])
  const customDebuff: ResolvedSettings['customDebuff'] = []
  _.forEach(changes, (value, key) => {
    const [kind, ...rest] = key.split('|')
    if (kind === 'g') globalMod[rest[0]] = value
    if (kind === 'c') {
      const entry = { ...(value as CustomEntry), id: rest[0] }
      if (entry.debuff) return customDebuff.push(entry)
      const slot = _.findIndex(schema.team, (member) => member?.cId === entry.owner)
      if (slot >= 0) custom[slot].push(entry)
    }
    if (kind === 'f') {
      const [cId, memo, stored] = rest
      const slot = _.findIndex(schema.team, (member) => member?.cId === cId)
      const name = formKeyIn(schema, stored)
      const values = +memo ? forms[slot]?.memo : forms[slot]
      // a change for a character, or a toggle, that is no longer there waits for it
      const next = fromTarget(schema, value)
      if (values && name && name in values && next !== undefined) values[name] = next
    }
  })

  return { forms, globalMod, custom, customDebuff }
}

/** Toggles that now follow Enemy HP %, which rotations saved before then may still hold. */
const RETIRED = 'dh_c1 himeko_c2 seele_c1 herta_skill herta_c1 arg_a6 ash_c1 castorice_c1'.split(' ')

/** The changes in a layer that differ from what the layers below already give. */
export const realChanges = (
  schema: SettingSchema,
  base: Rotation['base'],
  below: SettingChanges[],
  layer: SettingChanges,
): SettingChanges => {
  const under = resolveSettings(schema, base, below)
  const stored: SettingChanges = Object.assign({}, ...below)
  return _.pickBy(layer, (value, key) => {
    const [kind, cId, memo, name] = key.split('|')
    if (kind === 'g') return under.globalMod[cId] !== value
    if (kind !== 'f') return !_.isEqual(stored[key], value)
    const slot = _.findIndex(schema.team, (member) => member?.cId === cId)
    const values = +memo ? under.forms[slot]?.memo : under.forms[slot]
    const form = formKeyIn(schema, name)
    // nothing reads these, and there is no row to change them on
    if (_.includes(RETIRED, form) || schema.contents[slot]?.[form]?.auto) return false
    // one that cannot be compared, for a character or a toggle that is not there, is kept
    if (!values || !(form in values)) return true
    const next = fromTarget(schema, value)
    // a number input can give back text
    return _.isObject(next) ? !_.isEqual(values[form], next) : String(values[form]) !== String(next)
  })
}

/** Every setting of a team as changes, for copying the Calculator's values or keeping targets on a character. */
export const captureSettings = (
  schema: SettingSchema,
  settings: {
    forms: Record<string, any>[]
    globalMod?: GlobalModifiers
    custom?: Omit<CustomEntry, 'owner'>[][]
    customDebuff?: Omit<CustomEntry, 'owner' | 'memo'>[]
  },
  newId: () => string,
): SettingChanges => {
  const changes: SettingChanges = {}
  _.forEach(schema.team, (member, slot) => {
    if (!member?.cId) return
    _.forEach([false, true], (memo) => {
      const defaults = memo ? schema.forms[slot]?.memo : schema.forms[slot]
      const values = memo ? settings.forms[slot]?.memo : settings.forms[slot]
      _.forEach(defaults, (_default, key) => {
        if (key === 'memo' || values?.[key] === undefined) return
        const stored = storeSetting(schema, slot, key, _.cloneDeep(values[key]), memo)
        changes[stored.key] = stored.value
      })
    })
    _.forEach(settings.custom?.[slot], (entry) => {
      changes[customKey(newId())] = { ...entry, owner: member.cId, memo: !!entry.memo }
    })
  })
  _.forEach(settings.customDebuff, (entry) => {
    changes[customKey(newId())] = { ...entry, owner: '', memo: false, debuff: true }
  })
  _.forEach(_.omit(settings.globalMod, 'finality_leader'), (value, key) => {
    changes[globalKey(key)] = value
  })
  return changes
}

/** Target selectors at their default, so that reordering the team never points a buff at someone else. */
export const defaultTargets = (schema: SettingSchema): SettingChanges => {
  const changes: SettingChanges = {}
  _.forEach(schema.contents, (contents, slot) =>
    _.forEach(contents, (content, key) => {
      if (!isTargetContent(schema, content) || !(key in (schema.forms[slot] || {}))) return
      const stored = storeSetting(schema, slot, key, schema.forms[slot][key], false)
      changes[stored.key] = stored.value
    }),
  )
  return changes
}

export const hasMemosprite = (member: ITeamChar) => findCharacter(member?.cId)?.path === PathType.REMEMBRANCE
