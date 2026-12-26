import _ from 'lodash'
import { Element, ITeamChar } from '@src/domain/constant'

export const createDefaultResMap = (): Record<Element, number> => ({
  [Element.PHYSICAL]: 0,
  [Element.FIRE]: 0,
  [Element.ICE]: 0,
  [Element.LIGHTNING]: 0,
  [Element.WIND]: 0,
  [Element.QUANTUM]: 0,
  [Element.IMAGINARY]: 0,
  [Element.NONE]: 0,
})

export const mergeConditionalForms = (
  prevForms: Record<string, any>[],
  initData: Record<string, any>[],
  exclude: string[],
) => {
  const mergedData = _.map(initData, (item, index) =>
    _.mapValues(item, (value, key) => {
      const old = prevForms?.[index]?.[key]
      return _.isUndefined(old) ? value : old
    }),
  )
  const mergedMemo = _.map(initData, (item, index) =>
    _.mapValues(item, (value, key) => {
      if (_.includes(exclude, key)) return null
      const old = prevForms?.[index]?.memo?.[key]
      return _.isUndefined(old) ? value : old
    }),
  )
  return _.map(mergedData, (item, i) => ({
    ...item,
    memo: _.omitBy(mergedMemo[i], (m) => _.isNull(m)),
  }))
}

export const assignTeamMemberWithSwap = (
  characters: ITeamChar[],
  index: number,
  info: Partial<ITeamChar>,
): ITeamChar[] => {
  const dupeIndex = _.findIndex(characters, ['cId', info?.cId])
  const oldData = _.cloneDeep(characters[index]) || null
  if (info?.equipments?.artifacts) {
    _.forEach(info.equipments.artifacts, (aId) =>
      _.forEach(characters, (character, cI) => {
        const i = _.findIndex(character?.equipments?.artifacts, (item) => item === aId)
        if (i >= 0 && cI !== index) character.equipments.artifacts[i] = null
      }),
    )
  }
  characters[index] = { ...characters[index], ...info }
  if (dupeIndex >= 0 && dupeIndex !== index) characters[dupeIndex] = oldData
  return [...characters]
}

export const upsertArrayItem = <T>(arr: T[] | undefined, index: number, item: T): T[] => {
  const next = [...(arr || [])]
  if (index < 0) {
    next.push(item)
  } else {
    next.splice(index, 1, item)
  }
  return next
}

export const removeArrayItem = <T>(arr: T[] | undefined, index: number): T[] => {
  const next = [...(arr || [])]
  if (index >= 0) next.splice(index, 1)
  return next
}

