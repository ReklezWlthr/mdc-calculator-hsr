import { HeldValue, TriggerReason } from '@src/core/engine/rotation/calculate'
import { ActiveSnapshot } from '@src/core/engine/snapshots'
import { toPercentage } from '@src/core/utils/data_format'
import { findCharacter } from '@src/core/utils/finder'
import { CustomConditionalMap, isFlatStat, Stats, SummonName, TalentType, PathType } from '@src/domain/constant'
import _ from 'lodash'

const GROUP_LABELS: Partial<Record<TalentType, string>> = {
  [TalentType.BA]: 'Basic ATK',
  [TalentType.SKILL]: 'Skill',
  [TalentType.ULT]: 'Ultimate',
  [TalentType.TALENT]: 'Talent',
  [TalentType.ASSIST]: 'Assist Skill',
  [TalentType.TECH]: 'Technique',
  [TalentType.SERVANT_T]: 'Memosprite Talent',
}

/**
 * An ability list's name on a character. `SERVANT` holds a memosprite's Skill for Remembrance, the Elation Skill for
 * Elation, and an enhanced Skill for anyone else, such as Mydei and Phainon.
 */
export const groupLabel = (group: TalentType, cId: string) => {
  if (group !== TalentType.SERVANT) return GROUP_LABELS[group]
  const path = findCharacter(cId)?.path
  if (path === PathType.REMEMBRANCE) return 'Memosprite Skill'
  return path === PathType.ELATION ? 'Elation Skill' : 'Enhanced Skill'
}

/** Who casts a snapshot, and with what. */
export const snapshotName = (effect: ActiveSnapshot) =>
  `${findCharacter(effect.id.split(':')[0])?.name}: ${effect.source || effect.label}`

export const REASON_LABELS: Record<TriggerReason, string> = {
  first: 'first use',
  setting: 'setting changed',
  target: 'target changed',
  again: 'turned back on',
}

// parts of a stat that are kept apart so that other buffs do not read them
const STAT_PARTS: Record<string, string> = {
  X_ATK: Stats.ATK,
  X_HP: Stats.HP,
  X_CRIT_DMG: Stats.CRIT_DMG,
  X_ELATION: Stats.ELATION,
}

/** "+842 ATK" for each stat, adding up the entries that make it. */
export const statTexts = (values: HeldValue[]) =>
  _.compact(
    _.map(
      _.groupBy(
        _.filter(values, (item) => _.isFinite(item.value)),
        (item) => STAT_PARTS[item.stat] || item.stat,
      ),
      (entries, stat) => {
        const total = _.sumBy(entries, 'value')
        if (!total) return null
        const size = Math.abs(total)
        const amount = isFlatStat(stat) ? _.floor(size).toLocaleString() : toPercentage(size)
        const name = (CustomConditionalMap[stat] || stat).replace(/%$/, '')
        const capped = _.some(entries, 'max') ? ' (max)' : ''
        return `${total < 0 ? '-' : '+'}${amount} ${name}${capped}`
      },
    ),
  )

export const holderName = ({ cId, memo }: HeldValue) => (memo ? SummonName[cId] : findCharacter(cId)?.name)

export const newId = () => crypto.randomUUID()
