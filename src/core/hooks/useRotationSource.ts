import { calculateRotation } from '@src/core/engine/rotation/calculate'
import { buildSchema, defaultTargets } from '@src/core/engine/rotation/settings'
import { calcResMult } from '@src/core/engine/enemyMath'
import { buildCharacterConditionals } from '@src/core/hooks/useCalculator'
import { getTeamOutOfCombat } from '@src/core/utils/calculator'
import { useStore } from '@src/data/providers/app_store_provider'
import type { RootStore } from '@src/data/stores/root_store'
import { Element, IArtifactEquip, ITeamChar } from '@src/domain/constant'
import { createDefaultRotation, Rotation } from '@src/domain/rotation'
import { useMemo } from 'react'

/** Whose rotation: `null` is the Calculator's team, 0 the Compare Main setup, 1 to 3 its Sub setups. */
export type SetupRef = number | null

export const compareSetup = ({ setupStore }: RootStore, setup: number) =>
  setup === 0 ? setupStore.main : setupStore.comparing[setup - 1]

// shared, so that what is missing does not look like something new on every render
const NO_TEAM: ITeamChar[] = []
const NO_ORDER: string[] = []
const NO_ROTATION: Rotation = createDefaultRotation()

export const readRotation = (store: RootStore, setup: SetupRef): Rotation =>
  setup === null ? store.teamStore.rotation : compareSetup(store, setup)?.rotation || NO_ROTATION

export const writeRotation = (store: RootStore, setup: SetupRef, rotation: Rotation) => {
  const { teamStore, setupStore } = store
  if (setup === null) return teamStore.setValue('rotation', rotation)
  // new objects, as the calculation only notices a new one
  if (setup === 0) return setupStore.setValue('main', { ...setupStore.main, rotation })
  const comparing = [...setupStore.comparing]
  comparing[setup - 1] = { ...comparing[setup - 1], rotation }
  setupStore.setValue('comparing', comparing)
}

interface TargetOptions {
  liveOnly: boolean
  buffed: Record<string, boolean>
  exEidolon: Record<string, boolean>
}

/** A team's own target selectors, to put under a rotation copied to it. */
export const teamTargets = (team: ITeamChar[], artifacts: IArtifactEquip[], options: TargetOptions) =>
  defaultTargets(
    buildSchema(team, artifacts, buildCharacterConditionals(team, options), getTeamOutOfCombat(team, artifacts)),
  )

// The Compare cards and the editor under them ask for the same setup: it is worked out once
const worked = new WeakMap<Rotation, { from: unknown[]; result: ReturnType<typeof calculateRotation> }>()

const workedOut = (rotation: Rotation, from: unknown[], work: () => ReturnType<typeof calculateRotation>) => {
  const known = worked.get(rotation)
  if (known && known.from.every((value, i) => value === from[i])) return known.result
  const result = work()
  worked.set(rotation, { from, result })
  return result
}

/**
 * Everything a setup's rotation is worked out from, and the result. The Rotation page and the Compare totals both use
 * it, so that a setup gives the same numbers in both places. To be called from an observer component.
 */
export const useRotationSource = (setup: SetupRef, calculate = true) => {
  const store = useStore()
  const { teamStore, calculatorStore, artifactStore, settingStore, setupStore } = store
  const isCompare = setup !== null
  const compared = isCompare ? compareSetup(store, setup) : null

  const team = isCompare
    ? compared?.char || NO_TEAM
    : calculatorStore.team?.[0]
      ? calculatorStore.team
      : teamStore.characters
  const { liveOnly } = settingStore.settings
  const buffed = isCompare ? compared?.buffed || settingStore.settings.buffed : settingStore.settings.buffed
  const exEidolon = isCompare ? compared?.exEidolon || settingStore.settings.exEidolon : settingStore.settings.exEidolon
  const effectOrder = (isCompare ? compared?.effectOrder : teamStore.effectOrder) || NO_ORDER
  const rotation = readRotation(store, setup)
  // Compare has its own enemy, shared by all its setups
  const enemyStore = isCompare ? setupStore : calculatorStore
  const { weakness } = enemyStore

  const buildConditionals = () => buildCharacterConditionals(team, { liveOnly, buffed, exEidolon })
  const schema = useMemo(
    () =>
      buildSchema(
        team,
        artifactStore.artifacts,
        buildConditionals(),
        getTeamOutOfCombat(team, artifactStore.artifacts),
      ),
    [team, artifactStore.artifacts, liveOnly, buffed, exEidolon],
  )

  const input = {
    team,
    artifacts: artifactStore.artifacts,
    buildConditionals,
    schema,
    enemy: {
      enemy: enemyStore.enemy,
      hp: enemyStore.hp,
      toughness: enemyStore.toughness,
      getDefMult: enemyStore.getDefMult,
      getResMult: (element: Element, resPen: number, absolute?: boolean) =>
        calcResMult(enemyStore.res, element, resPen, absolute),
      getEffRes: enemyStore.getEffRes,
    },
    weakness,
    effectOrder,
  }
  const enemyKey = JSON.stringify([
    enemyStore.enemy,
    enemyStore.hp,
    enemyStore.toughness,
    enemyStore.level,
    enemyStore.effRes,
    enemyStore.res,
    weakness,
  ])

  const from = [team, artifactStore.artifacts, liveOnly, buffed, exEidolon, enemyKey, effectOrder]
  const result = useMemo(
    () => (calculate ? workedOut(rotation, from, () => calculateRotation(input, rotation)) : null),
    [calculate, rotation, schema, enemyKey, effectOrder],
  )

  return {
    team,
    rotation,
    schema,
    input,
    enemyKey,
    result,
    weakness,
    effectOrder,
    buffed,
    exEidolon,
    read: () => readRotation(store, setup),
    write: (next: Rotation) => writeRotation(store, setup, next),
    /** The values set on the screen the setup comes from. */
    screen: () => ({
      forms: isCompare ? setupStore.forms[setup] : calculatorStore.form,
      globalMod: isCompare ? setupStore.globalMod[setup] : calculatorStore.globalMod,
      custom: isCompare ? setupStore.custom[setup] : calculatorStore.custom,
      customDebuff: isCompare ? setupStore.customDebuff[setup] : calculatorStore.customDebuff,
    }),
  }
}
