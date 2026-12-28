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

export const newId = () => crypto.randomUUID()
