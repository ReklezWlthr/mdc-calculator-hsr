import _ from 'lodash'
import { Element } from '@src/domain/constant'

export const calcDefMult = (
  enemyName: string,
  enemyLevel: number | string,
  charLevel: number,
  defPen: number = 0,
  defRed: number = 0,
) => {
  const isTrotter = _.includes(enemyName, 'Trot')
  const base = isTrotter ? 300 : 200
  const growth = isTrotter ? 15 : 10
  const def = (base + growth * (+enemyLevel || 1)) * _.max([1 - defPen - defRed, 0])

  return 1 - def / (def + 200 + 10 * charLevel)
}

export const calcResMult = (
  resMap: Record<Element, number>,
  element: Element,
  resPen: number,
  absolute?: boolean,
) => {
  if (resMap[element] === Infinity) return 0
  let baseRes = resMap[element] / 100
  // Absolute Weakness lowers Base RES to 0, or by 20% if it is already 0. A negative RES is not raised
  if (absolute) baseRes = baseRes === 0 ? -0.2 : Math.min(baseRes, 0)
  const res = baseRes - resPen
  return 1 - res
}

export const calcEffRes = (baseEffRes: number, enemyLevel: number | string, reduction: number = 0) => {
  return baseEffRes + (+enemyLevel >= 51 ? _.min([0.1, 0.004 * (+enemyLevel - 50)]) : 0) - reduction
}

export const calcEhr = (enemyLevel: number | string, reduction: number = 0) => {
  return (+enemyLevel >= 51 ? _.min([0.36, 0.008 * (+enemyLevel - 50)]) : 0) - reduction
}

