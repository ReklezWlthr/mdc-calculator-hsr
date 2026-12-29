import { useStore } from '@src/data/providers/app_store_provider'
import { useCallback, useEffect, useMemo } from 'react'
import { getTeamOutOfCombat } from '../utils/calculator'
import ConditionalsObject from '@src/data/lib/stats/conditionals/conditionals'
import OldConditionalsObject, { usesBaseKit } from '@src/data/lib/stats/conditionals/conditionals_base'
import _ from 'lodash'
import { Element, GlobalModifiers, ITeamChar } from '@src/domain/constant'
import { StatsObjectKeysT } from '@src/data/lib/stats/baseConstant'
import { computeTeamStats } from '../engine/computeStats'
import { EffectList } from '../engine/effectQueue'
import {
  buildArtifactConditionals,
  buildBreakContents,
  buildInitialForms,
  buildWeaponConditionals,
} from '../engine/conditionalSetup'

interface CalculatorOptions {
  enabled?: boolean
  teamOverride?: ITeamChar[]
  formOverride?: Record<string, any>[]
  customOverride?: {
    name: StatsObjectKeysT
    value: number
    debuff: boolean
    toggled: boolean
    memo: boolean
  }[][]
  customDebuffOverride?: {
    name: StatsObjectKeysT
    value: number
    debuff: boolean
    toggled: boolean
  }[]
  doNotSaveStats?: boolean
  indexOverride?: number
  talentOverride?: ITeamChar
  weaknessOverride?: Element[]
  buffedOverride?: Record<string, boolean>
  exOverride?: Record<string, boolean>
  globalOverride?: GlobalModifiers
  ahaOverride?: (value: number[]) => void
  initFormFunction?: (f: Record<string, any>[], exclude: string[]) => void
  effectOrderOverride?: string[]
  effectsOverride?: (effects: EffectList) => void
}

/** Each character's kit for this team, or null for an empty slot. */
export const buildCharacterConditionals = (
  team: ITeamChar[],
  settings: { buffed: Record<string, boolean>; exEidolon: Record<string, boolean>; liveOnly: boolean },
  talentOverride?: ITeamChar,
) =>
  _.map(team, (item) => {
    if (!item) return null
    const data = talentOverride?.cId === item?.cId ? talentOverride : item
    const exToggled = settings.exEidolon[item?.cId]

    const baseKit = usesBaseKit(item?.cId, settings.buffed[item?.cId], settings.liveOnly)

    return _.find(baseKit ? OldConditionalsObject : ConditionalsObject, ['id', item.cId])?.conditionals(
      data.cons,
      data.major_traces,
      data.talents,
      team,
      exToggled,
    )
  })

export const useCalculator = ({
  enabled = true,
  teamOverride,
  formOverride,
  customOverride,
  customDebuffOverride,
  indexOverride,
  talentOverride,
  weaknessOverride,
  doNotSaveStats,
  initFormFunction,
  buffedOverride,
  exOverride,
  globalOverride,
  ahaOverride,
  effectOrderOverride,
  effectsOverride,
}: CalculatorOptions) => {
  const { teamStore, artifactStore, calculatorStore, settingStore } = useStore()

  const selected = indexOverride ?? calculatorStore?.selected
  const forms = formOverride || calculatorStore.form
  const team = teamOverride || teamStore.characters
  const custom = customOverride || calculatorStore.custom
  const customDebuff = customDebuffOverride || calculatorStore.customDebuff
  const buffer = buffedOverride || settingStore.settings.buffed
  const exEidolon = exOverride || settingStore.settings.exEidolon
  const globalMod = globalOverride || calculatorStore.globalMod
  const weakness = weaknessOverride || calculatorStore.weakness
  const effectOrder = effectOrderOverride || teamStore.effectOrder
  const ahaSetter = (value: number[]) => (ahaOverride ? ahaOverride(value) : calculatorStore.setValue('ahaSpd', value))

  // 1. Derive base stats & conditional definitions for the team
  const baseStats = useMemo(() => getTeamOutOfCombat(team, artifactStore.artifacts), [team, artifactStore.artifacts])

  const conditionals = useMemo(
    () => buildCharacterConditionals(team, { ...settingStore.settings, buffed: buffer, exEidolon }, talentOverride),
    [team, buffer, exEidolon, talentOverride, settingStore.settings.liveOnly],
  )

  const artifactConditionals = useMemo(
    () => buildArtifactConditionals(team, artifactStore.artifacts),
    [team, artifactStore.artifacts],
  )

  const weaponConds = useMemo(() => buildWeaponConditionals(team, selected), [team, selected])
  const breakContents = useMemo(() => buildBreakContents(baseStats), [baseStats])

  const allyContents = useCallback(
    (i: number) =>
      _.flatten(
        _.filter(
          _.map(conditionals, (item, index) => _.map(item?.allyContent, (content) => ({ ...content, owner: index }))),
          (_, index) => index !== i,
        ),
      ),
    [conditionals],
  )

  // 2. Initialize conditional forms when team/conditionals/mode change
  useEffect(() => {
    if (!enabled) return
    const { forms: nextForms, excluded } = buildInitialForms({
      conditionals,
      artifactConditionals,
      weaponSelectable: weaponConds.weaponSelectable,
      breakContents,
      allyContents,
      formMode: settingStore.settings.formMode,
    })
    if (initFormFunction) initFormFunction(nextForms, excluded)
    else calculatorStore.initForm(nextForms, excluded)
  }, [team, conditionals, settingStore.settings.formMode, enabled])

  // 3. Run pure stat pipeline & sync store outputs
  const computedResult = useMemo(() => {
    if (!_.some(forms) || !enabled) return null
    return computeTeamStats({
      team,
      artifacts: artifactStore.artifacts,
      conditionals,
      forms,
      custom,
      customDebuff,
      weakness,
      globalMod,
      weaponConditionals: weaponConds.weaponConditionals,
      weaponTeamConditionals: weaponConds.weaponTeamConditionals,
      weaponAllyConditionals: weaponConds.weaponAllyConditionals,
      effectOrder,
    })
  }, [
    enabled,
    team,
    artifactStore.artifacts,
    conditionals,
    forms,
    custom,
    customDebuff,
    weakness,
    globalMod,
    weaponConds,
    effectOrder,
  ])

  const finalStats = computedResult?.finalStats ?? null
  const finalDebuff = computedResult?.debuffs ?? []
  const main = conditionals[selected]
  const mainComputed = finalStats?.[selected]

  useEffect(() => {
    if (!computedResult || !enabled) return
    ahaSetter(computedResult.elationSpd)
    if (effectsOverride) effectsOverride(computedResult.effects)
    else if (!doNotSaveStats) calculatorStore.setValue('effects', computedResult.effects)
    if (!doNotSaveStats) {
      calculatorStore.setValue('computedStats', computedResult.finalStats)
      calculatorStore.setValue('debuffs', computedResult.debuffs)
    }
  }, [computedResult, enabled, doNotSaveStats])

  // 4. Mapped contents for UI selectors
  const customMapped = (target: number) =>
    _.flatMap(
      _.map(conditionals, (item, index) => (index === target ? item?.content : item?.teammateContent) || []),
      (item, index) => _.map(item, (inner) => ({ ...inner, index })),
    )

  const customMain = (target: number) => _.filter(customMapped(target), ['index', target])
  const customTeam = (target: number) => [
    ..._.filter(customMapped(target), (item) => target !== item.index),
    ..._.map(allyContents(target), (item) => ({ ...item, index: target })),
  ]

  // a Break DoT is on the enemy, so it is listed once for the team, whoever is selected
  const breakList = _.flatMap(breakContents, (items, index) => _.map(items, (item) => ({ ...item, index })))

  const artifactContents = (target: number) =>
    _.flatMap(
      _.map(conditionals, (_item, index) =>
        index === target ? artifactConditionals[index]?.content : artifactConditionals[index]?.teamContent,
      ),
      (item, index) => _.map(item, (inner) => ({ ...inner, index })),
    )

  return {
    main,
    mainComputed,
    finalStats,
    finalDebuff,
    contents: {
      main: customMain(selected),
      team: customTeam(selected),
      break: breakList,
      weapon: weaponConds.weaponSelectable,
      artifact: artifactContents,
      customMain,
      customTeam,
    },
  }
}
