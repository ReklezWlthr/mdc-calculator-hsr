import { observer } from 'mobx-react-lite'
import { TalentIcon } from '@src/presentation/hsr/components/tables/scaling_wrapper'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import _ from 'lodash'
import { TraceBlock } from '@src/presentation/hsr/components/trace_block'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { AscensionOptions, EidolonOptions, ITeamChar } from '@src/domain/constant'
import { findCharacter } from '@src/core/utils/finder'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import ConditionalsObject from '@src/data/lib/stats/conditionals/conditionals'
import { useStore } from '@src/data/providers/app_store_provider'
import {
  findBaseLevel,
  findMaxLevel,
  findMaxTalentLevel,
  formatIdIcon,
  formatMinorTrace,
} from '@src/core/utils/data_format'
import { useCallback, useMemo } from 'react'
import { AbilityBlock } from '@src/presentation/hsr/components/ability_block'
import { BonusAbilityBlock } from '@src/presentation/hsr/components/bonus_ability_block'
import { CharacterModal } from '../modals/character_modal'
import { PillInput } from '@src/presentation/components/inputs/pill_input'
import OldConditionalsObject, {
  buffedList,
  exList,
  usesBaseKit,
} from '@src/data/lib/stats/conditionals/conditionals_base'
import { Tooltip } from '@src/presentation/components/tooltip'
import { ToggleSwitch } from '@src/presentation/components/inputs/toggle'

export const CompareTraceBlock = observer(({ char, team }: { char: ITeamChar; team: ITeamChar[][] }) => {
  const { setupStore, settingStore, modalStore } = useStore()

  const charData = findCharacter(char?.cId)
  const [setupIndex, charIndex] = setupStore.selected
  const buffed = _.includes(buffedList, char?.cId) && !(settingStore.settings.liveOnly && charData.novaBeta)
  const buffToggled =
    setupIndex === 0 ? setupStore.main.buffed?.[char?.cId] : setupStore.comparing[setupIndex - 1]?.buffed?.[char?.cId]

  const exEidolon = _.includes(exList, char.cId) && !(settingStore.settings.liveOnly && charData.exBeta)
  const exToggled =
    setupIndex === 0
      ? setupStore.main.exEidolon?.[char?.cId]
      : setupStore.comparing[setupIndex - 1]?.exEidolon?.[char?.cId]

  const baseKit = usesBaseKit(char?.cId, buffToggled, settingStore.settings.liveOnly)
  const talent = _.find(baseKit ? OldConditionalsObject : ConditionalsObject, ['id', char?.cId])?.conditionals(
    char?.cons,
    char?.major_traces,
    char?.talents,
    setupIndex === 0 ? setupStore.main.char : setupStore.comparing[setupIndex - 1]?.char,
    exToggled,
  )

  const levels = useMemo(
    () =>
      char?.ascension
        ? _.map(
            Array(findMaxLevel(char.ascension) - findBaseLevel(char.ascension) + 1 || 1).fill(
              findBaseLevel(char.ascension),
            ),
            (item, index) => ({
              name: _.toString(item + index),
              value: _.toString(item + index),
            }),
          ).reverse()
        : [{ name: '1', value: '1' }],
    [char?.ascension],
  )

  const onOpenModal = useCallback(() => {
    modalStore.openModal(<CharacterModal index={charIndex} setChar={(_i, value) => setupStore.setComparing(value)} />)
  }, [modalStore])

  return (
    <div className="w-3/4 px-2 space-y-5">
      <div className="grid items-center justify-center grid-cols-2 gap-5 py-3">
        <p className="-mb-2 text-lg font-bold text-center text-white col-span-full">Character Details</p>
        <div className="flex items-center gap-2 col-span-full">
          <p className="text-sm font-semibold text-white">Name</p>
          <PillInput
            onClick={onOpenModal}
            value={charData?.name}
            onClear={() => setupStore.clearComparing()}
            disabled={char?.cId === setupStore.mainChar}
            placeholder="Select a Character"
          />
        </div>
        <div className="flex items-center w-full gap-2 col-span-full">
          <p className="text-sm font-semibold text-white">Level</p>
          <SelectInput
            onChange={(value) => setupStore.setComparing({ level: parseInt(value) || 0 })}
            options={levels}
            value={char?.level?.toString() || '1'}
            disabled={!char}
            style="w-full"
          />
          <SelectInput
            onChange={(value) => {
              const max = findMaxTalentLevel(parseInt(value))
              setupStore.setComparing({
                ascension: parseInt(value) || 0,
                level: findMaxLevel(parseInt(value) || 0),
                major_traces: {
                  a2: parseInt(value) < 2 ? false : char.major_traces?.a2,
                  a4: parseInt(value) < 4 ? false : char.major_traces?.a4,
                  a6: parseInt(value) < 6 ? false : char.major_traces?.a6,
                },
              })
              const t = char.talents
              _.forEach(char.talents, (item, key: 'basic' | 'skill' | 'ult' | 'talent') => {
                const m = key === 'basic' ? parseInt(value) || 1 : max
                if (item >= m) t[key] = m
              })
              setupStore.setComparing({ talents: t })
            }}
            options={AscensionOptions}
            value={char?.ascension?.toString() || '0'}
            disabled={!char}
            style="w-fit"
          />
          <SelectInput
            onChange={(value) => setupStore.setComparing({ cons: parseInt(value) || 0 })}
            options={EidolonOptions}
            value={char?.cons?.toString() || '0'}
            disabled={!char}
            style="w-fit"
          />
        </div>
        {char && (
          <>
            <p className="-mb-2 text-lg font-bold text-center text-white col-span-full">Traces</p>
            <AbilityBlock
              char={char}
              talents={talent?.talents}
              upgrade={talent?.upgrade}
              onChange={(key, value) => setupStore.setComparing({ talents: { ...char?.talents, [key]: value } })}
            />
            <p className="-mb-2 font-bold text-center text-white col-span-full">Ascension Passives</p>
            <BonusAbilityBlock
              char={char}
              talents={talent?.talents}
              onChange={(key) =>
                setupStore.setComparing({
                  major_traces: { ...char?.major_traces, [key]: !char?.major_traces[key] },
                })
              }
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
                    setupStore.setBuffed(setupIndex, char.cId, v)
                    char.minor_traces = formatMinorTrace(
                      v ? charData.novaTrace || charData.trace : charData.trace,
                      char?.minor_traces ? _.map(char?.minor_traces, (t) => t.toggled) : Array(10).fill(false),
                      charData.overwrite,
                    )
                    setupStore.setComparing(char)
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
                    setupStore.setExEidolon(setupIndex, char.cId, v)
                    setupStore.setComparing(char)
                  }}
                />
              </div>
            )}
            <div className="col-span-full">
              <TraceBlock
                id={char?.cId}
                data={char?.minor_traces}
                onClick={(i) => {
                  char.minor_traces[i].toggled = !char?.minor_traces[i].toggled
                  setupStore.setComparing(char)
                }}
                buffed={buffToggled}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
})
