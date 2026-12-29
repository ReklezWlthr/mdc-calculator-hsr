import { AllRelicSets, RelicSets } from '@src/data/db/artifacts'
import { Characters } from '@src/data/db/characters'
import { Enemies } from '@src/data/db/enemies'
import { LightCones } from '@src/data/db/lightcone'
import { baseStatsObject, StatsArray } from '@src/data/lib/stats/baseConstant'
import { DebuffTypes, PathType } from '@src/domain/constant'
import { Element } from '@src/domain/constant'
import _ from 'lodash'

const lightConeById = new Map(LightCones.map((item) => [item.id, item]))
const characterById = new Map(Characters.map((item) => [item.id, item]))
const artifactSetById = new Map(AllRelicSets.map((item) => [item.id, item]))
const enemyByName = new Map(Enemies.map((item) => [item.name, item]))

export const findLightCone = (wId: string) => lightConeById.get(wId)

export const findCharacter = (cId: string) => characterById.get(cId)

// the Finality Leader is the first Finality character in the lineup, and cannot be chosen
export const findFinalityLeader = (team: { cId: string }[]) =>
  _.find(team, (item) => findCharacter(item.cId)?.path === PathType.FINALITY)?.cId || null

export const findArtifactSet = (id: string) => artifactSetById.get(id)

export const findEnemy = (name: string) => enemyByName.get(name)

export const findContentById = (content: any[], id: string) => _.find(content, ['id', id])

export const isSubsetOf = (a: any[], b: any[]) => _.every(a, (item) => _.includes(b, item))

export const addDebuff = (debuffs: { type: DebuffTypes; count: number }[], type: DebuffTypes, count: number = 1) => {
  const entry = _.find(debuffs, (item) => item.type === type)
  if (entry) entry.count += count
}

export const countDot = (debuffs: { type: DebuffTypes; count: number }[], type?: DebuffTypes) =>
  _.sumBy(
    _.filter(debuffs, (d) =>
      _.includes(
        type
          ? [DebuffTypes.DOT, type]
          : _.map([DebuffTypes.DOT, DebuffTypes.BURN, DebuffTypes.BLEED, DebuffTypes.WIND_SHEAR, DebuffTypes.SHOCKED]),
        d.type
      )
    ),
    (item) => item.count
  )

export const countDebuff = (debuffs: { type: DebuffTypes; count: number }[], type?: DebuffTypes) =>
  _.sumBy(type ? _.filter(debuffs, (d) => d.type === type) : debuffs, (item) => item.count)

export const checkBuffExist = (array: StatsArray[], predicate: Partial<StatsArray>) =>
  _.size(_.filter(array, (item) => _.every(predicate, (value, key) => item[key] === value))) >= 1

export const checkIsDoT = (element: Element) =>
  _.includes([Element.FIRE, Element.PHYSICAL, Element.LIGHTNING, Element.WIND], element)

export const findValidName = (names: string[], name: string, count: number = 0) => {
  if (_.some(names, (n) => (count > 0 ? n === `${name} (${count})` : n === name))) {
    return findValidName(names, name, count + 1)
  } else {
    return count > 0 ? `${name} (${count})` : name
  }
}

export const checkInclusiveKey = (form: Record<string, any>, id: string) =>
  _.some(form, (value, key) => !!value && _.startsWith(key, id))

export const countOwnDebuffs = (own: typeof baseStatsObject, index: number) => {
  if (!own) return 0

  const base = _.size(
    _.filter(
      _.concat(
        own.EHR_RED,
        own.ATK_REDUCTION,
        own.DEF_REDUCTION,
        own.SPD_REDUCTION,
        own.ICE_RES_RED,
        own.FIRE_RES_RED,
        own.WIND_RES_RED,
        own.PHYSICAL_RES_RED,
        own.QUANTUM_RES_RED,
        own.IMAGINARY_RES_RED,
        own.WEAKEN,
        own.VULNERABILITY,
        own.DOT_VUL,
        own.FIRE_VUL,
        own.BREAK_VUL,
        own.FUA_VUL,
        own.ULT_VUL,
        own.ADD_DEBUFF
      ),
      (item) => item.source === 'Self'
    )
  )
  const dot = _.size(_.filter([...own.DOT_SCALING, ...own.BREAK_TICKS], (item) => item.overrideIndex === index))

  return base + dot
}
