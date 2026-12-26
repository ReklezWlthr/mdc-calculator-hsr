import { useStore } from '@src/data/providers/app_store_provider'
import { EnemyHpScaling } from '@src/domain/scaling'
import _ from 'lodash'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { formatMinorTrace } from '../utils/data_format'
import { findCharacter } from '../utils/finder'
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
    json?.artifacts && artifactStore.hydrateArtifacts(json?.artifacts)
    json?.builds && buildStore.hydrateBuilds(json?.builds)
    json?.characters && charStore.hydrateCharacters(json?.characters)
    json?.setup && setupStore.hydrateTeams(json?.setup)
    setData(data)
  }

  const updateSettings = (data: string) => {
    const json = safeParse(data)
    if (!json) return
    settingStore.setSettingValue(json)
    calculatorStore.setValue('level', json?.defaultEnemyLevel || 1)
    setupStore.setValue('level', json?.defaultEnemyLevel || 1)
    calculatorStore.setValue('hp', _.round(EnemyHpScaling[1][(json?.defaultEnemyLevel || 1) - 1]))
    setupStore.setValue('hp', _.round(EnemyHpScaling[1][(json?.defaultEnemyLevel || 1) - 1]))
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
          artifacts: artifactStore.artifacts,
          builds: buildStore.builds,
          characters,
          setup: setupStore.team,
        }),
      )
    }
  }, [
    ...teamStore.characters,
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
      calculatorStore.setValue('level', settingStore?.settings?.defaultEnemyLevel || 1)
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

  useEffect(() => {
    const data = localStorage.getItem(key)
    const settings = localStorage.getItem(settingKey)

    if (safeParse(settings)?.storeData) updateData(data)
    updateSettings(settings)

    setHydrated(true)
  }, [router.asPath, settingStore.settings.liveOnly])

  return { data, updateData, hydrated }
}
