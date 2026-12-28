import { ActiveSnapshot } from '@src/core/engine/snapshots'
import { findCharacter } from '@src/core/utils/finder'
import { TalentType } from '@src/domain/constant'

export const GROUP_LABELS: Partial<Record<TalentType, string>> = {
  [TalentType.BA]: 'Basic ATK',
  [TalentType.SKILL]: 'Skill',
  [TalentType.ULT]: 'Ultimate',
  [TalentType.TALENT]: 'Talent',
  [TalentType.TECH]: 'Technique',
  [TalentType.SERVANT]: 'Memosprite Skill',
  [TalentType.SERVANT_T]: 'Memosprite Talent',
}

/** Who casts a snapshot, and with what. */
export const snapshotName = (effect: ActiveSnapshot) =>
  `${findCharacter(effect.id.split(':')[0])?.name}: ${effect.source || effect.label}`

export const newId = () => crypto.randomUUID()
