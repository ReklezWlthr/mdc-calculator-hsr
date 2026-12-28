import { MainStatValueMap, SpdSubStatQuality, SubStatMap, SubStatQuality } from '@src/domain/artifact'
import { Element, IArtifactEquip, ICharacter, ITeamChar, PathType, Stats, SummonName } from '@src/domain/constant'
import _ from 'lodash'
import { findCharacter } from './finder'
import { TraceScaling } from '@src/domain/scaling'
import { ITalentDisplay } from '@src/domain/conditional'
import { calcScaling } from './calculator'

export const escapeRegex = (string: string) => {
  return string.replace(/[/\-\\^$*+?.()|[\]{}]/g, '\\$&')
}

export const findBaseLevel = (ascension: number) => {
  if (ascension < 0 || ascension > 6) return 0
  if (ascension === 0) return 1
  return (ascension + 1) * 10
}

export const findMaxLevel = (ascension: number) => {
  if (ascension < 0 || ascension > 6) return 0
  if (ascension === 0) return 20
  return findBaseLevel(ascension) + 10
}

export const isLevelInRange = (ascension: number, level: number) => {
  const low = findBaseLevel(ascension)
  const high = findMaxLevel(ascension)
  return level >= low && level <= high
}

export const findMaxTalentLevel = (ascension: number) => {
  if (ascension < 0 || ascension > 6) return 0
  if (ascension <= 3) return ascension + 1
  return (ascension - 1) * 2
}

export const getBaseStat = (base: number, level: number = 1, ascension: number = 0) => {
  const growth = base / 20
  return base * (1 + 0.4 * ascension) + growth * (level - 1)
}

export const getWeaponBase = (base: number, level: number = 0, ascension: number = 0) => {
  if (!base) return 0
  const growth = base * (3 / 20)
  return base * (1 + (ascension >= 1 ? 1.2 : 0) + 1.6 * _.max([ascension - 1, 0])) + growth * (level - 1)
}

export const getWeaponBonus = (base: number, level: number) => {
  // const index = _.floor(level / 5)
  // const scaling = WeaponSecondaryScaling[index]
  // return base * scaling
}

export const getMainStat = (main: Stats, quality: number, level: number) => {
  const entry = MainStatValueMap[quality]?.[main]
  return entry?.base + entry?.growth * level
}

export const findCoefficient = (x: number, y: number, z: number, d: number, precision: number) => {
  const minSum = 1
  const maxSum = 6

  const results: { value: number; co: { a: number; b: number; c: number } }[] = []
  // a total that only matches once rounded or cut off, kept in case nothing matches exactly
  let floored: { a: number; b: number; c: number }
  let rounded: { a: number; b: number; c: number }

  for (let a = 0; a <= maxSum; a++) {
    for (let b = 0; b <= maxSum; b++) {
      for (let c = 0; c <= maxSum; c++) {
        if (a + b + c >= minSum && a + b + c <= maxSum) {
          const rd = _.round(d, precision)
          const total = a * x + b * y + c * z
          const rs = _.round(total, precision)
          const fs = _.floor(total + 1e-9, precision)
          results.push({ value: fs, co: { a, b, c } })
          if (Math.abs(total - d) < 1e-6) return { a, b, c }
          if (fs === rd) floored ||= { a, b, c }
          if (rs === rd) rounded ||= { a, b, c }
        }
      }
    }
  }

  if (floored || rounded) return floored || rounded

  results.sort((a, b) => a.value - b.value)

  return _.find(results, (v) => v.value >= d)?.co || { a: 0, b: 0, c: 0 }
}

/** The low, medium and high rolls of a substat on a relic of this rarity. Percentages are fractions. */
export const getSubStatTiers = (stat: Stats, quality: number = 5) => {
  const base = _.find(SubStatMap, (item) => item.stat === stat)
  const scale = SubStatQuality[quality] || 1
  const { min, bonus } =
    stat === Stats.SPD
      ? SpdSubStatQuality[quality] || SpdSubStatQuality[5]
      : { min: base.min * scale, bonus: base.bonus * scale }
  return [min, min + bonus, min + bonus * 2]
}

const isFlat = (stat: Stats) => _.includes([Stats.ATK, Stats.HP, Stats.DEF, Stats.SPD], stat)

export const getRolls = (stat: Stats, value: number, quality?: number) => {
  const [low, med, high] = getSubStatTiers(stat, quality)

  const roundValue = value / (isFlat(stat) ? 1 : 100)

  return findCoefficient(low, med, high, roundValue, isFlat(stat) ? (stat === Stats.SPD ? 1 : 0) : 3)
}

export const correctSubStat = (stat: Stats, value: number, quality?: number) => {
  const [low, med, high] = getSubStatTiers(stat, quality)
  const { a, b, c } = getRolls(stat, value, quality)

  // more than six rolls cannot be read back, so the entered value stands
  if (!(a + b + c)) return (value || 0) / (isFlat(stat) ? 1 : 100)

  return low * a + med * b + high * c
}

export const getNearestSpd = (value: number, quality?: number) => correctSubStat(Stats.SPD, value, quality)

/** The value the game would show after one more roll of the given tier (0 low, 1 medium, 2 high). */
export const addSubStatRoll = (stat: Stats, value: number, tier: number, quality?: number) => {
  const unit = isFlat(stat) ? 1 : 100
  const current = +value ? correctSubStat(stat, +value, quality) : 0
  const total = (current + getSubStatTiers(stat, quality)[tier]) * unit
  return _.floor(total + 1e-9, isFlat(stat) && stat !== Stats.SPD ? 0 : 1)
}

export const getSetCount = (artifacts: IArtifactEquip[]) => {
  const setBonus: Record<string, number> = _.reduce(
    artifacts,
    (acc, curr) => {
      if (!curr) return acc
      acc[curr.setId] ? (acc[curr.setId] += 1) : (acc[curr.setId] = 1)
      return acc
    },
    {},
  )
  return setBonus
}

export const getResonanceCount = (chars: ITeamChar[]) => {
  if (_.size(chars) < 4) return {}
  const charData = _.map(chars, (item) => findCharacter(item.cId))
  const setBonus: Record<string, number> = _.reduce(
    charData,
    (acc, curr) => {
      if (!curr) return acc
      acc[curr.element] ? (acc[curr.element] += 1) : (acc[curr.element] = 1)
      return acc
    },
    {},
  )
  return setBonus
}

export const calcRefinement = (base: number, growth: number, refinement: number) => {
  return base + growth * (refinement - 1)
}

export const formatIdIcon = (id: string, gender: 'PlayerBoy' | 'PlayerGirl') => {
  const isTb = _.head(id) === '8'
  if (isTb) return (parseInt(id) + (gender === 'PlayerBoy' ? 0 : 1)).toString()
  return id
}

export const formatMinorTrace = (
  stats: Stats[],
  defaultValue: boolean[],
  overwrite?: { index: number; stat: Stats }[],
) => {
  const statOrder = [0, 0, 0, 0, 0, 1, 1, 2, 2, 2]
  const magnitudeOrder = [0, 0, 1, 1, 2, 0, 1, 0, 1, 2]

  return _.map(defaultValue, (toggled, i) => {
    const stat = _.find(overwrite, (o) => o.index === i)?.stat || stats?.[statOrder[i]]
    return {
      stat,
      value: TraceScaling[stat]?.[magnitudeOrder[i]],
      toggled,
    }
  }).sort((a, b) => {
    const ia = _.indexOf(stats, a.stat)
    const ib = _.indexOf(stats, b.stat)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
  })
}

export const formatScaleString = (talent: ITalentDisplay, level: number) =>
  _.reduce(
    Array.from(talent?.content?.matchAll(/{{\d+}}\%?/g) || []),
    (acc, curr) => {
      const index = curr?.[0]?.match(/\d+/)?.[0]
      const isPercentage = !!curr?.[0]?.match(/\%$/)
      const raw = calcScaling(
        talent?.value?.[index]?.base,
        talent?.value?.[index]?.growth,
        level,
        talent?.value?.[index]?.style,
      )
      return _.replace(
        acc,
        curr[0],
        `<span class="text-desc">${
          isPercentage ? toPercentage(raw / 100, 2) : _.floor(_.round(raw, 3), 2).toLocaleString()
        }</span>`,
      )
    },
    talent?.content,
  )

export const getTurnWithinCycle = (cycle: number, spd: number) => _.floor((50 + 100 * (cycle + 1)) / (10000 / spd))

export const swapElement = (array: any[], index1: number, index2: number) => {
  ;[array[index1], array[index2]] = [array[index2], array[index1]]
  return array
}

export const padArray = (array: any[], length: number, fill: any) => {
  return length > array.length ? array.concat(Array(length - array.length).fill(fill)) : array
}

export const teamOptionGenerator = (team: ITeamChar[], includeSummon?: boolean) => [
  { name: 'None', value: '0' },
  ..._.filter(
    _.flatMap(team, (item, i) => {
      const char = findCharacter(item?.cId)
      if (!char) return null
      const result = [{ name: char?.name, value: (i + 1).toString() }]
      if (char?.path === PathType.REMEMBRANCE && includeSummon)
        result.push({ name: SummonName[item?.cId], value: (i + 11).toString() })
      return result
    }),
    (item) => !!item,
  ),
]

export const toPercentage = (value: number, precision: number = 1, round?: boolean) => {
  return (
    (round
      ? _.round(value * 100, precision)
      : _.floor(_.round(value * 100, precision + 1), precision)
    ).toLocaleString() + '%'
  )
}
