import classNames from 'classnames'
import _ from 'lodash'
import { useLocalUpdater } from '@src/core/hooks/useLocalUpdater'
import { fromEnka, fromScanner } from '@src/core/utils/converter'
import { useGetData } from '@src/data/api/hsr'
import { useStore } from '@src/data/providers/app_store_provider'
import { CommonModal } from '@src/presentation/components/common_modal'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { observer } from 'mobx-react-lite'
import { useCallback, useEffect, useState } from 'react'
import { findCharacter } from '@src/core/utils/finder'
import { CharacterSelect } from '../components/character_select'
import { CharacterBlock } from '../components/character_block'
import { TalentIcon } from '../components/tables/scaling_wrapper'
import ConditionalsObject from '@src/data/lib/stats/conditionals/conditionals'
import OldConditionalsObject, { usesBaseKit } from '@src/data/lib/stats/conditionals/conditionals_base'
import { StatBlock } from '../components/stat_block'
import { calculateFinal, calculateOutOfCombat } from '@src/core/utils/calculator'
import { baseStatsObject } from '@src/data/lib/stats/baseConstant'
import { RelicBlock } from '../components/relic_block'
import { LCBlock } from '../components/lc_block'
import { SetToolTip } from './team_setup'
import { getSetCount } from '@src/core/utils/data_format'
import { ImportModal } from '@src/presentation/hsr/components/modals/import_modal'
import dayjs from 'dayjs'
import { AbilityBlock } from '../components/ability_block'
import { DefaultCharacter } from '@src/data/stores/team_store'
import { BonusAbilityBlock } from '../components/bonus_ability_block'
import { TraceBlock } from '../components/trace_block'
import { Tooltip } from '@src/presentation/components/tooltip'

export const ImportExport = observer(() => {
  const { modalStore, settingStore, importStore, toastStore } = useStore()

  const { updateData, snapshot } = useLocalUpdater('hsr')

  const [selected, setSelected] = useState(0)
  const [uid, setUid] = useState('')
  const { data: accountData, refetch, isFetching, error } = useGetData(uid.trim(), { enabled: false, retry: false })

  useEffect(() => {
    if (accountData) {
      const date = new Date()
      localStorage.setItem(
        'enka_cache',
        JSON.stringify({ ...JSON.parse(localStorage.getItem('enka_cache')), [uid]: { data: accountData, date } }),
      )
      console.log(accountData)
      const { charData, artifactData } = fromEnka(accountData)
      importStore.setValue('characters', charData)
      importStore.setValue('artifacts', artifactData)
      setSelected(0)
    }
  }, [accountData])

  useEffect(() => {
    if (error?.response?.status === 400)
      modalStore.openModal(
        <CommonModal
          icon="fa-solid fa-circle-xmark text-red"
          title="Wrong UID Format"
          desc="Please check the entered UID again."
          onConfirm={() => modalStore.closeModal()}
        />,
      )
    else if (error?.response?.status === 404)
      modalStore.openModal(
        <CommonModal
          icon="fa-solid fa-circle-xmark text-red"
          title="Account Not Found"
          desc="This account does not exist, or the owner chooses not to display the characters."
          onConfirm={() => modalStore.closeModal()}
        />,
      )
    else if (error?.response?.status === 424)
      modalStore.openModal(
        <CommonModal
          icon="fa-solid fa-circle-xmark text-red"
          title="Game Server is Under Maintenance"
          desc="Please try again after the maintenance ends."
          onConfirm={() => modalStore.closeModal()}
        />,
      )
    else if (error?.message)
      modalStore.openModal(
        <CommonModal
          icon="fa-solid fa-circle-xmark text-red"
          title="An Error Occurred"
          desc={`An error occurred with the following message:
          \n"${error?.message}"
          \nPlease use this to as a reference for inquiry or report.`}
          onConfirm={() => modalStore.closeModal()}
        />,
      )
  }, [error])

  const char = importStore.characters[selected]
  const charData = findCharacter(char?.cId)
  const baseKit = usesBaseKit(char?.cId, settingStore.settings.buffed[char?.cId], settingStore.settings.liveOnly)
  const talent = _.find(baseKit ? OldConditionalsObject : ConditionalsObject, ['id', char?.cId])?.conditionals(
    char?.cons,
    char?.major_traces,
    char?.talents,
    [],
    false,
  )
  const equippedArtifacts = _.filter(importStore.artifacts, (item) => _.includes(char?.equipments?.artifacts, item.id))
  const raw = calculateOutOfCombat(_.cloneDeep(baseStatsObject), selected, importStore.characters, equippedArtifacts)
  const stats = calculateFinal(raw)
  const set = getSetCount(equippedArtifacts)

  const saveFile = async (blob: Blob, suggestedName: string) => {
    const blobURL = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = blobURL
    a.download = suggestedName
    a.style.display = 'none'
    document.body.append(a)
    a.click()
    // Revoke the blob URL and remove the element.
    setTimeout(() => {
      URL.revokeObjectURL(blobURL)
      a.remove()
    }, 1000)
  }

  const onOpenConfirmModal = useCallback((char: number, build: number, artifact: number, onConfirm: () => void) => {
    modalStore.openModal(
      <CommonModal
        icon="fa-solid fa-circle-question text-yellow"
        title="Overwrite Data?"
        desc={`The file contains ${char} characters, ${build} builds and ${artifact} relics.\nAre you sure you want to overwrite the current data with this?`}
        onConfirm={onConfirm}
      />,
    )
  }, [])

  // hands over a chosen file's contents, and says so when they cannot be read
  const readFile = (input: HTMLInputElement, onRead: (text: string, json: any) => void) => {
    const file = input.files[0]
    // emptied, so that choosing the same file again is still a change
    input.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.addEventListener('load', (event) => {
      const text = event.target.result.toString()
      try {
        onRead(text, JSON.parse(text))
      } catch {
        modalStore.openModal(
          <CommonModal
            icon="fa-solid fa-circle-xmark text-red"
            title="Cannot Read File"
            desc="This file is not the kind of data this button imports. Nothing has been changed."
            onConfirm={() => modalStore.closeModal()}
            oneButton
          />,
        )
      }
    })
    reader.readAsText(file)
  }

  const onOpenImportModal = useCallback(() => {
    modalStore.openModal(<ImportModal char={char} artifacts={equippedArtifacts} />)
  }, [char, equippedArtifacts])

  const onFetchUID = useCallback(() => {
    if (uid) {
      const cache = localStorage.getItem('enka_cache')
      if (cache) {
        const json = JSON.parse(cache)[uid]
        const now = dayjs()
        if (!json || now.diff(json?.date, 's') > 60) {
          refetch()
        } else {
          const { charData, artifactData } = fromEnka(json?.data)
          importStore.setValue('characters', charData)
          importStore.setValue('artifacts', artifactData)
          // the last account's selection may be past the end of this one
          setSelected(0)
        }
      } else {
        refetch()
      }
    }
  }, [uid])

  return (
    <div className="w-full h-full pb-5 customScrollbar">
      <div
        className={classNames(
          'flex flex-col w-full gap-5 p-5 text-white max-w-[1200px] mx-auto',
          _.size(importStore.characters) ? 'h-fit' : 'h-full',
        )}
      >
        <div className="flex gap-4">
          <div className="w-2/3 p-4 space-y-3 rounded-lg bg-primary-darker">
            <p className="text-lg font-bold">Import</p>
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <p className="font-bold">UID</p>
                <p className="text-xs font-normal text-gray">
                  Loads the characters on your in-game profile, to import one at a time.
                </p>
                <div className="flex gap-2">
                  <TextInput value={uid} onChange={(v) => setUid(v)} placeholder="Enter Your UID" />
                  <PrimaryButton title="Submit" onClick={onFetchUID} loading={isFetching} />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  Scanner File
                  <Tooltip
                    title="Import Data from Scanner"
                    body={
                      <span className="text-sm font-normal">
                        This method supports any output files that has the same format as{' '}
                        <span className="text-blue">Kel-Z's HSR Scanner</span>.
                        <br />- The resulting data includes owned characters and relics. Builds are also automatically
                        created with currently equipped Light Cone and relics. Builds will not be created for characters
                        without Light Cone equipped.
                        <br />
                        - To download the scanner, use the Download button below.
                        <br />
                        <br />
                        <b className="text-red">IMPORTANT</b>: Since this method allows for a full data import of your
                        account, the imported data will overwrite <span className="text-red">EVERYTHING</span> you have
                        saved in this calculator, and the size of the data might affect the calculator's performance.
                        Please proceed with caution.
                      </span>
                    }
                    style="w-[550px]"
                  >
                    <i className="fa-regular fa-question-circle" />
                  </Tooltip>
                </div>
                <p className="text-xs font-normal text-gray">
                  Replaces your team, saved teams, characters, builds and relics with a scan of your account. Saved
                  rotations are kept.
                </p>
                <div className="flex gap-x-2">
                  <PrimaryButton
                    title="Upload Data File"
                    onClick={() => {
                      document.getElementById('scanner').click()
                    }}
                  />
                  <PrimaryButton
                    title="Download Scanner"
                    onClick={() => {
                      window.open('https://github.com/kel-z/HSR-Scanner/tree/main', '_blank')
                    }}
                  />
                </div>
                <input
                  id="scanner"
                  className="hidden"
                  type="file"
                  multiple={false}
                  accept=".json"
                  onChange={(event) =>
                    readFile(event.target, (_text, json) => {
                      if (!json?.metadata || !_.some([json.characters, json.relics, json.light_cones], _.isArray))
                        throw new Error('not scanner data')
                      const { charData, artifactData, buildData } = fromScanner(json)
                      onOpenConfirmModal(
                        charData?.length || 0,
                        buildData?.length || 0,
                        artifactData?.length || 0,
                        () => {
                          const dataString = JSON.stringify({
                            characters: charData,
                            artifacts: artifactData,
                            builds: buildData,
                            team: Array(4).fill(DefaultCharacter),
                            setup: [],
                          })
                          localStorage.setItem(`hsr_local_storage`, dataString)
                          updateData(dataString)
                          toastStore.openNotification({
                            title: 'Data Imported Successfully',
                            icon: 'fa-solid fa-circle-check',
                            color: 'green',
                          })
                        },
                      )
                    })
                  }
                />
              </div>
            </div>
          </div>
          <div className="w-1/3 p-4 space-y-3 rounded-lg bg-primary-darker">
            <p className="text-lg font-bold">Backup</p>
            <div className="space-y-2">
              <p className="font-bold">Calculator Data</p>
              <p className="text-xs font-normal text-gray">
                Save what is in this calculator to a file, or bring it back.
              </p>
              <div className="flex gap-x-2">
                <PrimaryButton
                  title="Export to File"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(snapshot())], { type: 'text/json;charset=utf-8' })
                    saveFile(blob, `mdc_export.json`)
                  }}
                />
                <PrimaryButton
                  title="Restore from File"
                  onClick={() => {
                    document.getElementById('importer').click()
                  }}
                />
              </div>
              <input
                id="importer"
                className="hidden"
                type="file"
                multiple={false}
                accept=".json"
                onChange={(event) =>
                  readFile(event.target, (text, data) => {
                    if (!_.some(['team', 'characters', 'artifacts', 'builds'], (key) => _.isArray(data?.[key])))
                      throw new Error('not calculator data')
                    onOpenConfirmModal(
                      data.characters?.length || 0,
                      data.builds?.length || 0,
                      data.artifacts?.length || 0,
                      () => {
                        localStorage.setItem(`hsr_local_storage`, text)
                        updateData(text)
                        toastStore.openNotification({
                          title: 'Data Imported Successfully',
                          icon: 'fa-solid fa-circle-check',
                          color: 'green',
                        })
                      },
                    )
                  })
                }
              />
            </div>
          </div>
        </div>
        <p className="flex justify-center gap-2 mb-1 text-2xl font-bold">
          <span className="text-desc">✦</span> Character Data <span className="text-desc">✦</span>
        </p>
        {_.size(importStore.characters) ? (
          <>
            <div className="flex items-center justify-between px-3">
              <div className="flex justify-center w-full gap-4">
                {_.map(importStore.characters, (item, index) => {
                  return (
                    <CharacterSelect
                      key={`char_select_${index}`}
                      onClick={() => setSelected(index)}
                      isSelected={index === selected}
                      id={item.cId}
                    />
                  )
                })}
              </div>
              <PrimaryButton title="Import Character" onClick={onOpenImportModal} style="shrink-0" />
            </div>
            <div className="flex justify-center w-full gap-5">
              <div className="w-1/3 space-y-3">
                <CharacterBlock index={selected} override={importStore.characters} disabled />
                <LCBlock
                  {...char?.equipments?.weapon}
                  index={0}
                  teamOverride={[{ ...DefaultCharacter, cId: char.cId }]}
                  disabled
                />
                <StatBlock stat={stats} />
              </div>
              <div className="w-1/5 space-y-5">
                <div className="grid items-center justify-center grid-cols-2 gap-5 py-3">
                  <p className="-mb-2 text-lg font-bold text-center text-white col-span-full">Traces</p>
                  <AbilityBlock
                    char={char}
                    talents={talent?.talents}
                    upgrade={talent?.upgrade}
                    onChange={null}
                    disabled
                  />
                  <p className="-mb-2 font-bold text-center text-white col-span-full">Ascension Passives</p>
                  <BonusAbilityBlock char={char} talents={talent?.talents} onChange={null} disabled />
                  <div className="col-span-full">
                    <TraceBlock id={char?.cId} data={char?.minor_traces} onClick={null} disabled />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="w-full px-3 py-2 space-y-1 rounded-lg bg-primary-dark">
                    {_.some(set, (item, key) => item >= 2 && _.head(key) === '1') ? (
                      _.map(set, (item, key) => <SetToolTip item={item} set={key} type="relic" key={key} />)
                    ) : (
                      <p className="text-xs text-white">No Relic Set Bonus</p>
                    )}
                  </div>
                  <div className="w-full px-3 py-2 space-y-1 rounded-lg bg-primary-dark">
                    {_.some(set, (item, key) => item >= 2 && _.head(key) === '3') ? (
                      _.map(set, (item, key) => <SetToolTip item={item} set={key} type="planar" key={key} />)
                    ) : (
                      <p className="text-xs text-white">No Planar Ornament Bonus</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="w-1/5 space-y-5">
                {_.map([1, 3, 5], (ii) => (
                  <RelicBlock
                    index={selected}
                    piece={ii}
                    aId={char?.equipments?.artifacts?.[ii - 1]}
                    override={importStore.artifacts}
                    canEdit={false}
                    charData={charData}
                    key={ii}
                  />
                ))}
              </div>
              <div className="w-1/5 space-y-5">
                {_.map([2, 4, 6], (ii) => (
                  <RelicBlock
                    index={selected}
                    piece={ii}
                    aId={char?.equipments?.artifacts?.[ii - 1]}
                    override={importStore.artifacts}
                    canEdit={false}
                    charData={charData}
                    key={ii}
                  />
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center w-full h-full gap-1 rounded-lg bg-primary-darker">
            <p className="text-2xl font-bold">Enter your UID to display your characters.</p>
            <p className="text-sm text-gray">A scanner file or a backup loads straight into the calculator instead.</p>
            <p className="text-sm text-gray">If the data is not up-to-date, please log out from the game to refresh.</p>
            <p className="text-sm text-red">
              ✦ Data is automatically cached in your browser. You can clear them in Settings. ✦
            </p>
          </div>
        )}
      </div>
    </div>
  )
})
