import { RotationPresets } from '@src/data/db/rotation_presets'
import { TalentType } from '@src/domain/constant'
import _ from 'lodash'

interface SupportRule {
  /** How many of their turns go on the Skill. The rest are Basic ATKs. */
  skills: number
  /** Basic ATKs, where they are not just the rest. */
  basics?: number
  /** Those that act once for every turn of their owner. */
  each?: TalentType[]
  /** Its Basic ATK, Skill and Ultimate were set by hand, and stand over a preset. */
  byHand?: boolean
}

/** How long every support is filled for, which is how long most of their buffs last. */
const SUPPORT_TURNS = 3

/** Drafted from each kit's durations, for those with no preset. Anyone listed here starts marked as a support. */
export const SupportRules: Record<string, SupportRule> = {
  '1001': { skills: 1 }, // March 7th (Preservation)
  '1004': { skills: 3 }, // Welt
  '1006': { skills: 1 }, // Silver Wolf
  '1009': { skills: 1 }, // Asta
  '1101': { skills: 3 }, // Bronya
  '1104': { skills: 0 }, // Gepard
  '1105': { skills: 1 }, // Natasha
  '1106': { skills: 1 }, // Pela
  '1110': { skills: 1 }, // Lynx
  '1202': { skills: 1 }, // Tingyun
  '1203': { skills: 1 }, // Luocha
  '1207': { skills: 1 }, // Yukong
  '1208': { skills: 1 }, // Fu Xuan
  '1211': { skills: 1 }, // Bailu
  '1215': { skills: 1 }, // Hanya
  '1217': { skills: 1 }, // Huohuo
  '1218': { skills: 1 }, // Jiaoqiu
  '1222': { skills: 1, each: [TalentType.TALENT] }, // Lingsha, with Fuyuan
  '1225': { skills: 1, basics: 3, byHand: true }, // Fugue
  '1301': { skills: 1 }, // Gallagher
  '1303': { skills: 1 }, // Ruan Mei
  '1304': { skills: 1 }, // Aventurine
  '1306': { skills: 3 }, // Sparkle
  '1309': { skills: 1 }, // Robin
  '1313': { skills: 3 }, // Sunday
  '1321': { skills: 1 }, // The Dahlia
  '1403': { skills: 1 }, // Tribbie
  '1406': { skills: 1, byHand: true }, // Cipher
  '1409': { skills: 1, each: [TalentType.SERVANT] }, // Hyacine
  '1412': { skills: 3 }, // Cerydra
  '1414': { skills: 1 }, // Dan Heng Permansor Terrae
  '1415': { skills: 3, basics: 3, byHand: true }, // Cyrene: Skills up to her Ultimate, only Basic ATKs after it
  '1502': { skills: 1 }, // Yao Guang
  '1503': { skills: 0, byHand: true }, // Pearl
  '1512': { skills: 1 }, // Robin Summeretto
  '1515': { skills: 0, byHand: true }, // Astra: the Technique casts her Skill
  '1602': { skills: 1 }, // Hearthlorn
  '8003': { skills: 2 }, // Trailblazer (Preservation)
  '8005': { skills: 2 }, // Trailblazer (Harmony)
  '8007': { skills: 1, each: [TalentType.SERVANT] }, // Trailblazer (Remembrance)
  '8011': { skills: 1 }, // Trailblazer (Finality)
}

/** Single counts set by hand, over whatever else gives them. */
const HandCounts: Record<string, Partial<Record<TalentType, number>>> = {
  '1512': { [TalentType.BA]: 0 }, // Robin Summeretto
  // Firefly Afterflare, a DPS with no preset who spends her turns on the Skill
  '1601': { [TalentType.BA]: 0, [TalentType.SKILL]: 4 },
  '1602': { [TalentType.TALENT]: 2 }, // Hearthlorn
}

/** A character's preset combo where they have one, and 3 turns of support play where they do not. */
export const startCount = (cId: string, group: TalentType) => {
  const hand = HandCounts[cId]?.[group]
  if (hand !== undefined) return hand
  const preset = RotationPresets[cId]
  const rule = SupportRules[cId] || { skills: 1 }
  const main = group === TalentType.BA || group === TalentType.SKILL || group === TalentType.ULT
  if (preset && !rule.byHand) return preset.counts[group] || 0
  if (group === TalentType.ULT) return 1
  if (group === TalentType.SKILL) return rule.skills
  if (group === TalentType.BA) return rule.basics ?? SUPPORT_TURNS - rule.skills
  if (_.includes(rule.each, group)) return SUPPORT_TURNS
  // one set by hand still takes its follow-ups and memosprites from the preset, fitted to 3 turns
  return !main && preset ? Math.round(((preset.counts[group] || 0) * SUPPORT_TURNS) / preset.turns) : 0
}
