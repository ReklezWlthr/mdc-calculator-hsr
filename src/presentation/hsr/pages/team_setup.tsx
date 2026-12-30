import { useCallback, useMemo } from 'react'
import { CharacterBlock } from '../components/character_block'
import { createDefaultRotation } from '@src/domain/rotation'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { StatBlock } from '../components/stat_block'
import { LCBlock } from '../components/lc_block'
import { RelicBlock } from '../components/relic_block'
import { useStore } from '@src/data/providers/app_store_provider'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { BuildModal } from '@src/presentation/hsr/components/modals/build_modal'
import { findCharacter, findFinalityLeader } from '@src/core/utils/finder'
import { findMaxTalentLevel, formatMinorTrace, getSetCount } from '@src/core/utils/data_format'
import { PlanarSets, RelicSets } from '@src/data/db/artifacts'
import { Tooltip } from '@src/presentation/components/tooltip'
import { CommonModal } from '@src/presentation/components/common_modal'
import { CharacterSelect } from '../components/character_select'
import { TalentIcon } from '../components/tables/scaling_wrapper'
import ConditionalsObject from '@src/data/lib/stats/conditionals/conditionals'
import OldConditionalsObject, {
  buffedList,
  exList,
  usesBaseKit,
} from '@src/data/lib/stats/conditionals/conditionals_base'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { calculateFinal, calculateOutOfCombat } from '@src/core/utils/calculator'
import { baseStatsObject } from '@src/data/lib/stats/baseConstant'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { TraceBlock } from '../components/trace_block'
import { SaveBuildModal } from '@src/presentation/hsr/components/modals/save_build_modal'
import { SaveTeamModal } from '@src/presentation/hsr/components/modals/save_team_modal'
import { AbilityBlock } from '../components/ability_block'
import { BonusAbilityBlock } from '../components/bonus_ability_block'
import { TeamModal } from '../components/modals/team_modal'
import { ToggleSwitch } from '@src/presentation/components/inputs/toggle'

export const SetToolTip = observer(({ item, set, type }: { item: number; set: string; type: 'relic' | 'planar' }) => {
  const setDetail = _.find(type === 'relic' ? RelicSets : PlanarSets, ['id', set])
  const count = _.floor(item / 2) * 2
  return (
    setDetail &&
    item >= 2 && (
      <Tooltip
        title={setDetail?.name}
        body={
          <div className="space-y-1">
            <p
              className={count < 2 && 'opacity-40'}
              dangerouslySetInnerHTML={{ __html: `<b>2 Piece:</b> ${setDetail?.desc[0]}` }}
            />
            {type === 'relic' && (
              <p
                className={count < 4 && 'opacity-40'}
                dangerouslySetInnerHTML={{ __html: `<b>4 Piece:</b> ${setDetail?.desc[1]}` }}
              />
            )}
          </div>
        }
        style="w-[400px]"
        key={set}
      >
        <div className="flex items-center justify-between w-full gap-3 text-xs text-white cursor-default">
          <p className="w-full line-clamp-2">{setDetail?.name}</p>
          <p className="px-2 py-0.5 rounded-lg bg-primary-lighter bg-opacity-40">{count}</p>
        </div>
      </Tooltip>
    )
  )
})

export const TeamSetup = observer(() => {
  const { teamStore, modalStore, artifactStore, settingStore } = useStore()
  const selected = teamStore.selected

  const artifactData = _.filter(artifactStore.artifacts, (item) =>
    _.includes(teamStore.characters[selected]?.equipments?.artifacts, item.id),
  )

  const char = teamStore.characters[selected]
  const charData = findCharacter(char.cId)
  const raw = calculateOutOfCombat(_.cloneDeep(baseStatsObject), selected, teamStore.characters, artifactData)
  const stats = calculateFinal(raw)

  const InvalidModal = useCallback(
    () => (
      <CommonModal
        icon="fa-solid fa-exclamation-circle text-red"
        title="Missing Light Cone"
        desc="A build must include a Light Cone."
        onConfirm={() => modalStore.closeModal()}
        oneButton
      />
    ),
    [],
  )

  const onOpenSaveModal = useCallback(() => {
    modalStore.openModal(char.equipments.weapon?.wId ? <SaveBuildModal index={selected} /> : <InvalidModal />)
  }, [selected, char])

  const onOpenTeamModal = useCallback(() => {
    modalStore.openModal(<SaveTeamModal />)
  }, [])

  const onOpenBuildModal = useCallback(() => {
    modalStore.openModal(<BuildModal index={selected} />)
  }, [selected])

  const onOpenSetupModal = useCallback(() => {
    modalStore.openModal(
      <TeamModal
        onSelect={(team) => {
          teamStore.setValue('characters', team.char)
          teamStore.setValue('effectOrder', team.effectOrder || [])
          teamStore.setValue('rotation', _.cloneDeep(team.rotation) || createDefaultRotation())
        }}
        hideCurrent
      />,
    )
  }, [selected])

  const onOpenConfirmModal = useCallback(() => {
    modalStore.openModal(
      <CommonModal
        icon="fa-solid fa-question-circle text-yellow"
        title="Unequip All"
        desc="This will unequip everything from this character, including weapons and artifacts. Do you wish to proceed?"
        onConfirm={() => teamStore.unequipAll(selected)}
      />,
    )
  }, [selected])

  const set = getSetCount(artifactData)

  const buffed = _.includes(buffedList, char.cId) && !(settingStore.settings.liveOnly && charData.novaBeta)
  const buffToggled = settingStore.settings.buffed[char.cId]
  const exEidolon = _.includes(exList, char.cId) && !(settingStore.settings.liveOnly && charData.exBeta)
  const exToggled = settingStore.settings.exEidolon[char.cId]

  const baseKit = usesBaseKit(char.cId, buffToggled, settingStore.settings.liveOnly)
  const talent = _.find(baseKit ? OldConditionalsObject : ConditionalsObject, ['id', char.cId])?.conditionals(
    char?.cons,
    char?.major_traces,
    char?.talents,
    teamStore.characters,
    exToggled,
  )

  return (
    <div className="w-full customScrollbar">
      <div className="flex justify-center w-full gap-5 p-5 max-w-[1200px] mx-auto">
        <div className="w-1/3 space-y-3">
          <div className="flex items-center justify-between pt-1">
            <div className="flex justify-center w-full gap-4">
              {_.map(teamStore?.characters, (item, index) => {
                return (
                  <CharacterSelect
                    key={`char_select_${index}`}
                    onClick={() => teamStore.setValue('selected', index)}
                    isSelected={index === selected}
                    id={item.cId}
                    isLeader={!!item.cId && item.cId === findFinalityLeader(teamStore?.characters)}
                  />
                )
              })}
            </div>
            <PrimaryButton
              onClick={onOpenSetupModal}
              icon="fa-solid fa-user-group text-sm"
              style="!rounded-full w-[42px]"
            />
          </div>
          <CharacterBlock index={selected} />
          <LCBlock index={selected} {...teamStore.characters[selected]?.equipments?.weapon} />
          <StatBlock stat={stats} />
        </div>
        <div className="w-1/5 space-y-5">
          <div className="grid items-center justify-center grid-cols-2 gap-5 pt-1">
            <p className="-mb-2 text-lg font-bold text-center text-white col-span-full">Traces</p>
            <AbilityBlock
              char={char}
              talents={talent?.talents}
              upgrade={{ memo_skill: 1, memo_talent: 1, ...talent?.upgrade }}
              onChange={(key, value) => teamStore.setTalentLevel(selected, key as any, value)}
            />
            <p className="-mb-2 font-bold text-center text-white col-span-full">Ascension Passives</p>
            <BonusAbilityBlock
              char={char}
              talents={talent?.talents}
              onChange={(key) => teamStore.toggleMajorTrace(selected, key)}
            />
            {buffed && (
              <div className="flex items-center justify-between px-3 py-2 text-white border-2 rounded-lg col-span-full bg-primary-dark border-primary-light">
                <div className="flex items-center gap-1.5">
                  <i className="text-indigo-400 fa-solid fa-meteor" />
                  <p className="text-sm font-bold">Novaflare</p>
                </div>
                <ToggleSwitch
                  enabled={buffToggled}
                  onClick={(v) => {
                    settingStore.setSettingValue({ buffed: { ...settingStore.settings.buffed, [char.cId]: v } })
                    teamStore.updateMinorTrace(
                      selected,
                      formatMinorTrace(
                        v ? charData.novaTrace || charData.trace : charData.trace,
                        char?.minor_traces ? _.map(char?.minor_traces, (t) => t.toggled) : Array(10).fill(false),
                        charData.overwrite,
                      ),
                    )
                  }}
                />
              </div>
            )}
            {exEidolon && (
              <div className="flex items-center justify-between px-3 py-2 text-white border-2 rounded-lg col-span-full bg-primary-dark border-primary-light">
                <div className="flex items-center gap-1.5">
                  <i className="text-indigo-400 fa-solid fa-fire" />
                  <p className="text-sm font-bold">Affinitive Eidolon</p>
                </div>
                <ToggleSwitch
                  enabled={exToggled}
                  onClick={(v) => {
                    settingStore.setSettingValue({ exEidolon: { ...settingStore.settings.exEidolon, [char.cId]: v } })
                  }}
                />
              </div>
            )}
            <div className="col-span-full">
              <TraceBlock
                id={char?.cId}
                data={char?.minor_traces}
                onClick={(i) => teamStore.toggleMinorTrace(selected, i)}
                buffed={buffed && buffToggled}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <PrimaryButton title="Equip Build" onClick={onOpenBuildModal} />
            <PrimaryButton title="Unequip All" onClick={onOpenConfirmModal} />
            <PrimaryButton title="Save Build" onClick={onOpenSaveModal} />
            <PrimaryButton title="Save Team" onClick={onOpenTeamModal} />
          </div>
          <div className="space-y-2">
            <p className="font-bold text-center text-white">Quick Max-Out</p>
            <div className="grid grid-cols-2 gap-2">
              <PrimaryButton
                title="Everything"
                onClick={() => {
                  teamStore.setMemberInfo(selected, { level: 80, ascension: 6 })
                  teamStore.setWeapon(selected, { level: 80, ascension: 6 })
                  teamStore.setMemberInfo(selected, {
                    talents: {
                      basic: 6,
                      skill: 10,
                      memo_skill: 6,
                      memo_talent: 6,
                      talent: 10,
                      ult: 10,
                      elation: 10,
                      finality: 10,
                    },
                    major_traces: {
                      a2: true,
                      a4: true,
                      a6: true,
                    },
                    minor_traces: _.map(char?.minor_traces, (item) => ({ ...item, toggled: true })),
                  })
                }}
                small
              />
              <PrimaryButton
                title="Level"
                onClick={() => teamStore.setMemberInfo(selected, { level: 80, ascension: 6 })}
                small
              />
              <PrimaryButton
                title="Light Cone"
                onClick={() => teamStore.setWeapon(selected, { level: 80, ascension: 6 })}
                small
              />
              <PrimaryButton
                title="Traces"
                onClick={() =>
                  teamStore.setMemberInfo(selected, {
                    talents: {
                      basic: char?.ascension || 1,
                      skill: findMaxTalentLevel(char?.ascension) || 1,
                      memo_skill: char?.ascension || 1,
                      memo_talent: char?.ascension || 1,
                      talent: findMaxTalentLevel(char?.ascension) || 1,
                      ult: findMaxTalentLevel(char?.ascension) || 1,
                      elation: findMaxTalentLevel(char?.ascension) || 1,
                      finality: findMaxTalentLevel(char?.ascension) || 1,
                    },
                  })
                }
                small
              />
              <PrimaryButton
                title="Passives"
                onClick={() =>
                  teamStore.setMemberInfo(selected, {
                    major_traces: {
                      a2: true,
                      a4: true,
                      a6: true,
                    },
                  })
                }
                small
              />
              <PrimaryButton
                title="Minor Traces"
                onClick={() =>
                  teamStore.setMemberInfo(selected, {
                    minor_traces: _.map(char?.minor_traces, (item) => ({ ...item, toggled: true })),
                  })
                }
                small
              />
            </div>
          </div>
        </div>
        <div className="w-[calc(40%+20px)] space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-5">
              {_.map([1, 3, 5], (ii) => (
                <RelicBlock
                  index={selected}
                  piece={ii}
                  aId={teamStore.characters[selected]?.equipments?.artifacts?.[ii - 1]}
                  charData={charData}
                  key={ii}
                />
              ))}
            </div>
            <div className="space-y-5">
              {_.map([2, 4, 6], (ii) => (
                <RelicBlock
                  index={selected}
                  piece={ii}
                  aId={teamStore.characters[selected]?.equipments?.artifacts?.[ii - 1]}
                  charData={charData}
                  key={ii}
                />
              ))}
            </div>
          </div>
          <div className="grid items-start grid-cols-2 gap-5">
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
      </div>
    </div>
  )
})
