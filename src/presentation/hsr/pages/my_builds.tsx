import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { useStore } from '@src/data/providers/app_store_provider'
import { useParams } from '@src/core/hooks/useParams'
import { BuildBlock } from '../components/build_block'
import { LCBlock } from '../components/lc_block'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { RelicBlock } from '../components/relic_block'
import { findCharacter } from '@src/core/utils/finder'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { getSetCount } from '@src/core/utils/data_format'
import { SetToolTip } from './team_setup'
import { DefaultCharacter } from '@src/data/stores/team_store'
import { CommonModal } from '@src/presentation/components/common_modal'
import classNames from 'classnames'
import { GhostButton } from '@src/presentation/components/ghost.button'
import { ArtifactListModal, RelicSetterT } from '../components/modals/artifact_list_modal'
import { EditBuildModal } from '../components/modals/edit_build_modal'

export const MyBuilds = observer(() => {
  const { buildStore, artifactStore, modalStore, toastStore } = useStore()
  const { params, setParams } = useParams({
    searchWord: '',
  })

  const builds = params.searchWord
    ? _.filter(
        buildStore.builds,
        (item) =>
          _.includes(findCharacter(item.cId)?.name?.toLowerCase(), params.searchWord.toLowerCase()) ||
          _.includes(item.name.toLowerCase(), params.searchWord.toLowerCase()),
      )
    : buildStore.builds
  const groupedBuild = _.groupBy(builds, 'cId')

  const [selected, setSelected] = useState('')
  const selectedBuild = _.find(buildStore.builds, ['id', selected])
  const charData = findCharacter(selectedBuild?.cId)

  const [note, setNote] = useState(selectedBuild?.note || '')
  const [editing, setEditing] = useState(false)
  useEffect(() => {
    setNote(selectedBuild?.note || '')
    setEditing(false)
  }, [selectedBuild])

  const artifactData = _.filter(artifactStore.artifacts, (item) => _.includes(selectedBuild?.artifacts, item.id))
  const set = getSetCount(artifactData)

  const onOpenDefaultModal = useCallback(() => {
    modalStore.openModal(
      <CommonModal
        icon="fa-solid fa-star text-desc"
        title="Set Build as Default"
        desc="Are you sure you want to set this build as default? Default build will be automatically equipped when selecting a character."
        onConfirm={() => {
          buildStore.setDefault(selected)
          toastStore.openNotification({
            title: 'Set Default Successfully',
            icon: 'fa-solid fa-circle-check',
            color: 'green',
          })
        }}
      />,
    )
  }, [selected])

  const onOpenNoteModal = useCallback(() => {
    modalStore.openModal(
      <CommonModal
        icon="fa-solid fa-question-circle text-desc"
        title="Save Change"
        desc="Are you sure you want to save the change?"
        onConfirm={() => {
          buildStore.editBuild(selected, { note })
          setEditing(false)
          toastStore.openNotification({
            title: 'Note Edited Successfully',
            icon: 'fa-solid fa-circle-check',
            color: 'green',
          })
        }}
      />,
    )
  }, [selected, note])

  const onOpenConfirmModal = useCallback(() => {
    modalStore.openModal(
      <CommonModal
        icon="fa-solid fa-exclamation-circle text-red"
        title="Delete Build"
        desc="Are you sure you want to delete this build? Deleting build will NOT delete designated artifacts."
        onConfirm={() => {
          buildStore.deleteBuild(selected)
          setSelected('')
          toastStore.openNotification({
            title: 'Build Deleted Successfully',
            icon: 'fa-solid fa-circle-check',
            color: 'green',
          })
        }}
      />,
    )
  }, [selected])

  const onOpenEditModal = useCallback(() => {
    modalStore.openModal(<EditBuildModal id={selected} oldName={selectedBuild.name} />)
  }, [selected])

  const setRelic: RelicSetterT = (_i, type, value) => {
    const clone = _.cloneDeep(selectedBuild.artifacts)
    clone.splice(type - 1, 1, value)
    buildStore.editBuild(selected, { artifacts: clone })
  }

  const onOpenRelicModal = (type: number) =>
    modalStore.openModal(<ArtifactListModal type={type} index={undefined} setRelic={setRelic} charData={charData} />)

  return (
    <div className="flex flex-col items-center w-full gap-5 p-5 max-w-[1200px] mx-auto">
      <div className="flex w-full h-full gap-x-5">
        <div className="flex flex-col w-[320px] h-full gap-2 shrink-0">
          <div className="flex items-center gap-6">
            <p className="text-2xl font-bold text-white shrink-0">My Builds</p>
            <TextInput
              value={params.searchWord}
              onChange={(v) => setParams({ searchWord: v })}
              placeholder="Search Build or Owner"
            />
          </div>
          <div className="flex flex-col w-full h-full gap-2 pr-1 overflow-y-auto rounded-lg customScrollbar">
            {_.size(builds) ? (
              _.map(groupedBuild, (build, owner) => (
                <BuildBlock
                  key={_.join(_.map(build, 'id'), '_')}
                  owner={owner}
                  build={build}
                  onClick={setSelected}
                  selected={selected}
                  searching={!!params.searchWord}
                />
              )).sort((a, b) => findCharacter(a.props.owner)?.name?.localeCompare(findCharacter(b.props.owner)?.name))
            ) : (
              <div className="flex items-center justify-center w-full h-full rounded-lg bg-primary-darker text-gray">
                {params.searchWord ? 'Build Not Found' : 'No Saved Build'}
              </div>
            )}
          </div>
        </div>
        {selected ? (
          <div className="flex flex-col w-full gap-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-primary-lighter">{charData?.name}</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold text-white">{selectedBuild.name}</p>
                  <i
                    className="flex items-center justify-center w-5 h-5 text-xs rounded-md cursor-pointer text-gray bg-primary-light fa-regular fa-pen-to-square shrink-0"
                    onClick={onOpenEditModal}
                  />
                </div>
              </div>
              <div className="flex items-center gap-x-2 shrink-0">
                {/* filled while this is the default, an outline until then */}
                <button
                  className={classNames(
                    'w-11 py-2 border rounded-lg duration-200',
                    selectedBuild.isDefault
                      ? 'border-yellow bg-yellow/20 text-desc cursor-default'
                      : 'border-primary-light text-gray hover:border-yellow hover:text-desc active:scale-95',
                  )}
                  title={selectedBuild.isDefault ? 'Default Build' : 'Set as Default'}
                  disabled={selectedBuild.isDefault}
                  onClick={(event) => {
                    event.stopPropagation()
                    onOpenDefaultModal()
                  }}
                >
                  <i className={classNames('fa-star', selectedBuild.isDefault ? 'fa-solid' : 'fa-regular')} />
                </button>
                <button
                  className="py-2 duration-200 border rounded-lg w-11 border-primary-light text-primary-lighter hover:border-red hover:text-red active:scale-95"
                  title="Delete Build"
                  onClick={(event) => {
                    event.stopPropagation()
                    onOpenConfirmModal()
                  }}
                >
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <LCBlock
                {...selectedBuild.weapon}
                index={0}
                teamOverride={[{ ...DefaultCharacter, cId: selectedBuild.cId }]}
                setWeapon={(_i, value) =>
                  buildStore.editBuild(selected, { weapon: { ...selectedBuild.weapon, ...value } })
                }
                noClear
              />
              <div className="flex flex-col gap-3">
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
                <div className="flex-1 p-3 space-y-1.5 text-xs rounded-lg text-gray bg-primary-darker">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-white">Note:</p>
                    {editing ? (
                      <div className="flex gap-1">
                        <i
                          className="flex items-center justify-center w-5 h-5 text-xs rounded-sm cursor-pointer fa-solid fa-times text-red bg-primary"
                          onClick={() => {
                            setNote(selectedBuild?.note || '')
                            setEditing(false)
                          }}
                        />
                        <i
                          className="flex items-center justify-center w-5 h-5 text-xs rounded-sm cursor-pointer fa-solid fa-check text-heal bg-primary"
                          onClick={onOpenNoteModal}
                        />
                      </div>
                    ) : (
                      <i
                        className="flex items-center justify-center w-5 h-5 text-xs rounded-sm cursor-pointer fa-solid fa-pen bg-primary"
                        onClick={() => setEditing(true)}
                      />
                    )}
                  </div>
                  {editing ? (
                    <TextInput value={note} onChange={setNote} small placeholder="Enter Build Note" />
                  ) : (
                    <p className="px-1">{selectedBuild?.note || 'None'}</p>
                  )}
                </div>
              </div>
            </div>
            {/* the cards' own menus act on the team, so here a click only picks another relic for the build */}
            <div className="grid grid-cols-3 gap-4">
              {_.map(Array(6), (_item, i) => {
                const aId = selectedBuild?.artifacts?.[i]
                return (
                  <div
                    key={`${selected}_${i}_${aId}`}
                    className="duration-200 rounded-lg cursor-pointer hover:scale-[98%] hover:ring-2 ring-primary-lighter"
                    onClick={() => onOpenRelicModal(i + 1)}
                  >
                    <RelicBlock
                      piece={i + 1}
                      aId={aId}
                      charData={charData}
                      canEdit={false}
                      emptyText="Choose a Relic"
                    />
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center w-full h-full text-2xl font-bold rounded-lg bg-primary-darker text-gray">
            Select a Build to Preview
          </div>
        )}
      </div>
    </div>
  )
})
