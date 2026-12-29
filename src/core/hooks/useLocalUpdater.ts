import { useStore } from '@src/data/providers/app_store_provider'
import { EnemyHpScaling } from '@src/domain/scaling'
import { migrate } from '@src/core/engine/rotation/saved'
import _ from 'lodash'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { formatMinorTrace } from '../utils/data_format'
import { findCharacter, findEnemy } from '../utils/finder'
import { buffedList } from '@src/data/lib/stats/conditionals/conditionals_base'

export const useLocalUpdater = (game: string) => {
  const router = useRouter()
  const { teamStore, artifactStore, buildStore, charStore, settingStore, calculatorStore, setupStore } = useStore()
  const [data, setData] = useState(null)
  const [hydrated, setHydrated] = useState(false)

  const key = `${game}_local_storage`
  const settingKey = 'mdc_settings'

  const safeParse = (raw: string | null) => {
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }

  const updateData = (data: string) => {
    const json = safeParse(data)
    if (!json) return
    json?.team && teamStore.hydrateCharacters(json?.team)
    // data saved before buff ordering has no order, which means the default
    json?.team && teamStore.setValue('effectOrder', json?.effectOrder || [])
    json?.team && teamStore.setValue('rotation', migrate(json?.rotation))
    // a scanner or UID import has no saved rotations, and must not wipe them
    json?.rotations &&
      teamStore.setValue(
        'rotations',
        _.map(json.rotations, (item) => ({ ...item, rotation: migrate(item.rotation) })),
      )
    json?.artifacts && artifactStore.hydrateArtifacts(json?.artifacts)
    json?.builds && buildStore.hydrateBuilds(json?.builds)
    json?.characters && charStore.hydrateCharacters(json?.characters)
    json?.setup &&
      setupStore.hydrateTeams(
        _.map(json.setup, (item) => (item.rotation ? { ...item, rotation: migrate(item.rotation) } : item)),
      )
    setData(data)
  }

  const updateSettings = (data: string) => {
    const json = safeParse(data)
    if (!json) return
    settingStore.setSettingValue(json)
  }

  const applyDefaultEnemyLevel = (level: number) => {
    _.forEach([calculatorStore, setupStore], (store) => {
      const enemy = findEnemy(store.enemy)
      const hp = (enemy?.baseHp ?? 1) * EnemyHpScaling[enemy ? store.scaling : 1][level - 1]
      // The two stores' generic setValue signatures cannot be called through their union.
      const setValue = store.setValue as (key: 'level' | 'hp', value: number) => void
      setValue('level', level)
      setValue('hp', _.round(hp))
    })
  }

  useEffect(() => {
    window.onbeforeunload = function () {
      return 'Your changes may not be saved. You can turn on Auto Save in Settings'
    }
  }, [])

  useEffect(() => {
    calculatorStore.setValue('team', _.cloneDeep(teamStore?.characters))
  }, [...teamStore.characters])

  useEffect(() => {
    if (hydrated && settingStore.settings.storeData) {
      const team = _.map(teamStore.characters, (c) => {
        if (!c?.cId) return c
        const charData = findCharacter(c.cId)
        const buffed = _.includes(buffedList, c.cId) && !(settingStore.settings.liveOnly && charData.novaBeta)
        return {
          ...c,
          minor_traces: formatMinorTrace(
            buffed && settingStore.settings.buffed[c.cId]
              ? findCharacter(c.cId)?.novaTrace || findCharacter(c.cId)?.trace
              : findCharacter(c.cId)?.trace,
            _.map(c.minor_traces, (v) => v?.toggled || false),
            findCharacter(c.cId)?.overwrite,
          ),
        }
      })
      const characters = _.map(charStore.characters, (c) => {
        const charData = findCharacter(c.cId)
        const buffed = _.includes(buffedList, c.cId) && !(settingStore.settings.liveOnly && charData.novaBeta)
        return {
          ...c,
          minor_traces: formatMinorTrace(
            buffed && settingStore.settings.buffed[c.cId]
              ? findCharacter(c.cId)?.novaTrace || findCharacter(c.cId)?.trace
              : findCharacter(c.cId)?.trace,
            _.map(c.minor_traces, (v) => v?.toggled || false),
            findCharacter(c.cId)?.overwrite,
          ),
        }
      })
      // teamStore.setValue('characters', team)
      // charStore.setValue('characters', characters)
      localStorage.setItem(
        key,
        JSON.stringify({
          team,
          effectOrder: teamStore.effectOrder,
          rotation: teamStore.rotation,
          rotations: teamStore.rotations,
          artifacts: artifactStore.artifacts,
          builds: buildStore.builds,
          characters,
          setup: setupStore.team,
        }),
      )
    }
  }, [
    ...teamStore.characters,
    teamStore.effectOrder,
    teamStore.rotation,
    teamStore.rotations,
    artifactStore.artifacts,
    buildStore.builds,
    charStore.characters,
    settingStore.settings.storeData,
    settingStore.settings.liveOnly,
    setupStore.team,
  ])

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(settingKey, JSON.stringify(settingStore.settings))
      if (!settingStore.settings.storeData)
        localStorage.setItem(
          key,
          JSON.stringify({
            team: [],
            artifacts: [],
            builds: [],
            characters: [],
            setup: [],
          }),
        )
    }
  }, [settingStore.settings])

  // Only a new default level may overwrite the enemy level the user is working with.
  useEffect(() => {
    if (!hydrated) return
    // EnemyHpScaling covers levels 1 to 100.
    const level = _.clamp(settingStore.settings.defaultEnemyLevel || 1, 1, EnemyHpScaling[1].length)
    if (level === settingStore.appliedEnemyLevel) return
    applyDefaultEnemyLevel(level)
    settingStore.setValue('appliedEnemyLevel', level)
  }, [hydrated, settingStore.settings.defaultEnemyLevel])

  useEffect(() => {
    const data = localStorage.getItem(key)
    const settings = localStorage.getItem(settingKey)

    if (safeParse(settings)?.storeData) updateData(data)
    updateSettings(settings)

    setHydrated(true)
  }, [router.asPath, settingStore.settings.liveOnly])

  return { data, updateData, hydrated }
}
