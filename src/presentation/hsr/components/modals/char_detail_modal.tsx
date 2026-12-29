import { useParams } from '@src/core/hooks/useParams'
import { findBaseLevel, findMaxLevel, findMaxTalentLevel, formatMinorTrace } from '@src/core/utils/data_format'
import { findCharacter } from '@src/core/utils/finder'
import { MaxedCharacterStore } from '@src/data/stores/character_store'
import { AscensionOptions, EidolonOptions, ICharStore, PathType } from '@src/domain/constant'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { useCallback, useMemo } from 'react'
import { TalentIcon } from '@src/presentation/hsr/components/tables/scaling_wrapper'
import ConditionalsObject from '@src/data/lib/stats/conditionals/conditionals'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { TraceBlock } from '@src/presentation/hsr/components/trace_block'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { useStore } from '@src/data/providers/app_store_provider'
import { CommonModal } from '@src/presentation/components/common_modal'
import OldConditionalsObject, { buffedList, usesBaseKit } from '@src/data/lib/stats/conditionals/conditionals_base'

export const CharDetailModal = observer(
  ({ char, cId, buffToggled }: { char: ICharStore; cId: string; buffToggled: boolean }) => {
    const { charStore, toastStore, modalStore, settingStore } = useStore()

    const charData = findCharacter(cId)
    const buffed = _.includes(buffedList, cId) && !(settingStore.settings.liveOnly && charData.novaBeta)

    const maxedTrace = formatMinorTrace(
      buffed && buffToggled ? charData?.novaTrace || charData?.trace : charData?.trace,
      Array(10).fill(true),
      charData?.overwrite,
    )

    // a character not yet owned starts maxed at E0. Cloned because the selectors edit talents in place
    const { params, setParams } = useParams(
      char
        ? {
            ..._.cloneDeep(char),
            minor_traces: formatMinorTrace(
              buffed && buffToggled ? charData?.novaTrace || charData?.trace : charData?.trace,
              _.map(char?.minor_traces, 'toggled'),
              charData?.overwrite,
            ),
          }
        : {
            ..._.cloneDeep(MaxedCharacterStore),
            cId,
            minor_traces: _.cloneDeep(maxedTrace),
          },
    )

    const levels = useMemo(
      () =>
        _.map(
          Array(findMaxLevel(params.ascension) - findBaseLevel(params.ascension) + 1 || 1).fill(
            findBaseLevel(params.ascension),
          ),
          (item, index) => ({
            name: _.toString(item + index),
            value: _.toString(item + index),
          }),
        ).reverse(),
      [params.ascension],
    )

    const baseKit = usesBaseKit(cId, buffToggled, settingStore.settings.liveOnly)
    const talent = _.find(baseKit ? OldConditionalsObject : ConditionalsObject, ['id', cId])?.conditionals(
      params?.cons,
      params?.major_traces,
      params?.talents,
      [],
      false,
    )

    const maxTalentLevel = findMaxTalentLevel(params?.ascension)
    const talentLevels = _.map(Array(maxTalentLevel), (_, index) => ({
      name: (index + 1).toString(),
      value: (index + 1).toString(),
    })).reverse()
    const basicLevels = _.map(Array(params?.ascension || 1), (_, index) => ({
      name: (index + 1).toString(),
      value: (index + 1).toString(),
    })).reverse()

    // as high as the current Ascension allows, the same limits as the selectors
    const onMaxAbilities = () => {
      const basic = params.ascension || 1
      const max = maxTalentLevel
      setParams({
        talents: {
          basic,
          skill: max,
          ult: max,
          talent: max,
          memo_skill: basic,
          memo_talent: basic,
          elation: max,
          finality: max,
        },
      })
    }

    const onDelete = useCallback(() => {
      modalStore.openModal(
        <CommonModal
          title="Remove Character"
          desc="Are you sure you want to remove this character from you account?"
          icon="fa-solid fa-exclamation-circle text-red"
          onConfirm={() => {
            const pass = charStore.deleteChar(cId)
            if (pass) {
              toastStore.openNotification({
                title: 'Character Removed Successfully',
                icon: 'fa-solid fa-circle-check',
                color: 'green',
              })
              modalStore.closeModal()
            } else {
              toastStore.openNotification({
                title: 'Something Went Wrong',
                icon: 'fa-solid fa-exclamation-circle',
                color: 'red',
              })
            }
          }}
          onCancel={() => {
            modalStore.openModal(<CharDetailModal char={char} cId={cId} buffToggled={buffToggled} />)
          }}
        />,
      )
    }, [char, cId])

    const onSave = useCallback(() => {
      let pass = false
      if (_.find(charStore.characters, (item) => item.cId === cId)) {
        pass = charStore.editChar(cId, params)
      } else {
        pass = charStore.addChar(params)
      }
      if (pass) {
        toastStore.openNotification({
          title: char ? 'Data Edited Successfully' : 'Character Added Successfully',
          icon: 'fa-solid fa-circle-check',
          color: 'green',
        })
        modalStore.closeModal()
      } else {
        toastStore.openNotification({
          title: 'Something Went Wrong',
          icon: 'fa-solid fa-exclamation-circle',
          color: 'red',
        })
      }
    }, [params, cId])

    return (
      <div className="w-[550px] p-4 text-white rounded-xl bg-primary-dark space-y-4 font-semibold">
        <div className="space-y-3">
          <div className="space-y-1">
            <p>
              {char ? 'Edit Account Data' : 'Add Character'}: {charData?.name}
            </p>
            <p className="w-full pt-3 text-sm font-semibold">Level</p>
            <div className="flex w-full gap-2">
              <SelectInput
                onChange={(value) => setParams({ level: parseInt(value) || 0 })}
                options={levels}
                value={params.level?.toString()}
                style="w-[120px]"
              />
              <SelectInput
                onChange={(value) => {
                  const max = findMaxTalentLevel(parseInt(value))
                  setParams({
                    ascension: parseInt(value) || 0,
                    level: findBaseLevel(parseInt(value) || 0),
                    major_traces: {
                      a2: parseInt(value) < 2 ? false : params.major_traces?.a2,
                      a4: parseInt(value) < 4 ? false : params.major_traces?.a4,
                      a6: parseInt(value) < 6 ? false : params.major_traces?.a6,
                    },
                  })
                  const t = params.talents
                  _.forEach(params.talents, (item, key: 'basic' | 'skill' | 'ult' | 'talent') => {
                    const m = key === 'basic' ? parseInt(value) || 1 : max
                    if (item >= m) t[key] = m
                  })
                  setParams({ talents: t })
                }}
                options={AscensionOptions}
                value={params.ascension?.toString()}
                style="w-fit"
              />
              <SelectInput
                onChange={(value) => setParams({ cons: parseInt(value) || 0 })}
                options={EidolonOptions}
                value={params.cons?.toString()}
                style="w-fit"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Quick Max Setting</p>
            <div className="flex gap-2">
              <PrimaryButton
                title="All"
                onClick={() =>
                  setParams({
                    ..._.cloneDeep(MaxedCharacterStore),
                    cons: params.cons,
                    cId,
                    minor_traces: maxedTrace,
                  })
                }
              />
              <PrimaryButton title="Level" onClick={() => setParams({ ascension: 6, level: 80 })} />
              <PrimaryButton title="Abilities" onClick={onMaxAbilities} />
              <PrimaryButton title="Minor Traces" onClick={() => setParams({ minor_traces: maxedTrace })} />
            </div>
          </div>
        </div>
        <div className="flex justify-between gap-4 px-3">
          <div className="grid items-center justify-center grid-cols-2 gap-5">
            <p className="-mb-2 text-lg font-bold text-center text-white col-span-full">Traces</p>
            <div className="flex items-center justify-center gap-3">
              <TalentIcon
                talent={talent?.talents?.normal}
                element={charData?.element}
                icon={`SkillIcon_${charData?.id}_Normal.png`}
                size="w-9 h-9"
                upgraded={talent?.upgrade?.basic}
                showUpgrade
                hideTip
                type={talent?.talents?.basic?.trace}
              />
              <div>
                <p className="text-xs text-primary-lighter">Basic ATK</p>
                <SelectInput
                  value={params?.talents?.basic?.toString()}
                  onChange={(value) => setParams({ talents: { ...params.talents, basic: parseInt(value) } })}
                  options={basicLevels}
                  style="w-14"
                  disabled={!charData}
                />
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <TalentIcon
                talent={talent?.talents?.skill}
                element={charData?.element}
                icon={`SkillIcon_${charData?.id}_BP.png`}
                size="w-9 h-9"
                upgraded={talent?.upgrade?.skill}
                level={char?.talents?.skill}
                showUpgrade
                hideTip
                type={talent?.talents?.skill?.trace}
              />
              <div>
                <p className="text-xs text-primary-lighter">Skill</p>
                <SelectInput
                  value={params?.talents?.skill?.toString()}
                  onChange={(value) => setParams({ talents: { ...params.talents, skill: parseInt(value) } })}
                  options={talentLevels}
                  style="w-14"
                  disabled={!charData}
                />
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <TalentIcon
                talent={talent?.talents?.ult}
                element={charData?.element}
                icon={`SkillIcon_${charData?.id}_Ultra.png`}
                size="w-9 h-9"
                upgraded={talent?.upgrade?.ult}
                level={char?.talents?.ult}
                showUpgrade
                hideTip
                type={talent?.talents?.ult?.trace}
              />
              <div>
                <p className="text-xs text-primary-lighter">Ultimate</p>
                <SelectInput
                  value={params?.talents?.ult?.toString()}
                  onChange={(value) => setParams({ talents: { ...params.talents, ult: parseInt(value) } })}
                  options={talentLevels}
                  style="w-14"
                  disabled={!charData}
                />
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <TalentIcon
                talent={talent?.talents?.talent}
                element={charData?.element}
                icon={`SkillIcon_${charData?.id}_Passive.png`}
                size="w-9 h-9"
                upgraded={talent?.upgrade?.talent}
                level={char?.talents?.talent}
                showUpgrade
                hideTip
                type={talent?.talents?.talent?.trace}
              />
              <div>
                <p className="text-xs text-primary-lighter">Talent</p>
                <SelectInput
                  value={params?.talents?.talent?.toString()}
                  onChange={(value) => setParams({ talents: { ...params.talents, talent: parseInt(value) } })}
                  options={talentLevels}
                  style="w-14"
                  disabled={!charData}
                />
              </div>
            </div>
            {charData?.path === PathType.REMEMBRANCE && (
              <>
                <div className="flex items-center justify-center gap-3">
                  <TalentIcon
                    talent={talent?.talents?.summon_skill}
                    element={charData?.element}
                    icon={`SkillIcon_1${charData?.id}_Servant01.png`}
                    size="w-9 h-9"
                    upgraded={(talent?.upgrade as any)?.memo_skill}
                    level={char?.talents?.memo_skill}
                    showUpgrade
                    hideTip
                    type={talent?.talents?.summon_skill?.trace}
                  />
                  <div>
                    <p className="text-xs text-primary-lighter">M.Skill</p>
                    <SelectInput
                      value={params?.talents?.memo_skill?.toString()}
                      onChange={(value) => setParams({ talents: { ...params.talents, memo_skill: parseInt(value) } })}
                      options={basicLevels}
                      style="w-14"
                      disabled={!charData}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-center gap-3">
                  <TalentIcon
                    talent={talent?.talents?.summon_talent}
                    element={charData?.element}
                    icon={`SkillIcon_1${charData?.id}_ServantPassive.png`}
                    size="w-9 h-9"
                    upgraded={(talent?.upgrade as any)?.memo_talent}
                    level={char?.talents?.memo_talent}
                    showUpgrade
                    hideTip
                    type={talent?.talents?.summon_talent?.trace}
                  />
                  <div>
                    <p className="text-xs text-primary-lighter">M.Talent</p>
                    <SelectInput
                      value={params?.talents?.memo_talent?.toString()}
                      onChange={(value) => setParams({ talents: { ...params.talents, memo_talent: parseInt(value) } })}
                      options={basicLevels}
                      style="w-14"
                      disabled={!charData}
                    />
                  </div>
                </div>
              </>
            )}
            {charData?.path === PathType.ELATION && (
              <>
                <div className="flex items-center gap-3">
                  <TalentIcon
                    talent={talent?.talents?.summon_skill}
                    element={charData?.element}
                    icon={`SkillIcon_1${charData?.id}_Servant01.png`}
                    size="w-9 h-9"
                    upgraded={(talent?.upgrade as any)?.elation}
                    level={char?.talents?.elation}
                    showUpgrade
                    hideTip
                    type={talent?.talents?.innate?.trace}
                  />
                  <div>
                    <p className="text-xs text-primary-lighter">E.Skill</p>
                    <SelectInput
                      value={params?.talents?.elation?.toString()}
                      onChange={(value) => setParams({ talents: { ...params.talents, elation: parseInt(value) } })}
                      options={talentLevels}
                      style="w-14"
                      disabled={!charData}
                    />
                  </div>
                </div>
              </>
            )}
            {charData?.path === PathType.FINALITY && (
              <>
                <div className="flex items-center gap-3">
                  <TalentIcon
                    talent={talent?.talents?.summon_skill}
                    element={charData?.element}
                    icon={`SkillIcon_1${charData?.id}_Finality.png`}
                    size="w-9 h-9"
                    upgraded={(talent?.upgrade as any)?.finality}
                    level={char?.talents?.finality}
                    showUpgrade
                    hideTip
                    type={talent?.talents?.innate?.trace}
                  />
                  <div>
                    <p className="text-xs text-primary-lighter">Finality</p>
                    <SelectInput
                      value={params?.talents?.finality?.toString()}
                      onChange={(value) => setParams({ talents: { ...params.talents, finality: parseInt(value) } })}
                      options={talentLevels}
                      style="w-14"
                      disabled={!charData}
                    />
                  </div>
                </div>
              </>
            )}
            <p className="-mb-2 font-bold text-center text-white col-span-full">Ascension Passives</p>
            <div className="flex justify-around col-span-full">
              <div className="flex flex-col items-center gap-3">
                <TalentIcon
                  talent={talent?.talents?.a2}
                  element={charData?.element}
                  icon={`SkillIcon_${charData?.id}_SkillTree1.png`}
                  size="w-9 h-9"
                  type={talent?.talents?.a2?.trace}
                  hideTip
                />
                <div className="flex gap-2">
                  <p className="text-xs text-primary-lighter">A2</p>
                  <CheckboxInput
                    checked={params?.major_traces?.a2}
                    onClick={() =>
                      setParams({ major_traces: { ...params.major_traces, a2: !params.major_traces?.a2 } })
                    }
                    disabled={params?.ascension < 2}
                  />
                </div>
              </div>
              <div className="flex flex-col items-center gap-3">
                <TalentIcon
                  talent={talent?.talents?.a4}
                  element={charData?.element}
                  icon={`SkillIcon_${charData?.id}_SkillTree2.png`}
                  size="w-9 h-9"
                  type={talent?.talents?.a4?.trace}
                  hideTip
                />
                <div className="flex gap-2">
                  <p className="text-xs text-primary-lighter">A4</p>
                  <CheckboxInput
                    checked={params?.major_traces?.a4}
                    onClick={() =>
                      setParams({ major_traces: { ...params.major_traces, a4: !params.major_traces?.a4 } })
                    }
                    disabled={params?.ascension < 4}
                  />
                </div>
              </div>
              <div className="flex flex-col items-center gap-3">
                <TalentIcon
                  talent={talent?.talents?.a6}
                  element={charData?.element}
                  icon={`SkillIcon_${charData?.id}_SkillTree3.png`}
                  size="w-9 h-9"
                  type={talent?.talents?.a6?.trace}
                  hideTip
                />
                <div className="flex gap-2">
                  <p className="text-xs text-primary-lighter">A6</p>
                  <CheckboxInput
                    checked={params?.major_traces?.a6}
                    onClick={() =>
                      setParams({ major_traces: { ...params.major_traces, a6: !params.major_traces?.a6 } })
                    }
                    disabled={params?.ascension < 6}
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="border rounded-lg col-span-full h-fit border-primary-border">
            <TraceBlock
              id={cId}
              data={params?.minor_traces}
              buffed={buffed && buffToggled}
              onClick={(index) => {
                const data = params.minor_traces[index]
                params.minor_traces.splice(index, 1, { ...data, toggled: !data.toggled })
                setParams(params)
              }}
            />
          </div>
        </div>
        <div className="flex justify-between">
          {_.find(charStore.characters, (item) => item.cId === cId) ? (
            <PrimaryButton title="Remove" onClick={onDelete} />
          ) : (
            <div />
          )}
          <PrimaryButton title="Save" onClick={onSave} />
        </div>
      </div>
    )
  },
)
