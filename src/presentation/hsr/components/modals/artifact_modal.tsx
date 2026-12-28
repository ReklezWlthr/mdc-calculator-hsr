import { addSubStatRoll, getSubStatTiers, toPercentage } from '@src/core/utils/data_format'
import { getMainStat } from '@src/core/utils/data_format'
import { CharacterPortrait } from '@src/presentation/hsr/components/character_portrait'
import { findArtifactSet } from '@src/core/utils/finder'
import { findRelicUses } from '@src/core/utils/relic_usage'
import { groupRelicUses, relicSources } from '@src/core/utils/relic_usage_text'
import { PlanarSets, RelicSets } from '@src/data/db/artifacts'
import { useStore } from '@src/data/providers/app_store_provider'
import { MainStat, SubStat } from '@src/domain/artifact'
import { NANOKA, RelicPieceIcon, Stats, YATTA } from '@src/domain/constant'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { SelectTextInput } from '@src/presentation/components/inputs/select_text_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { RarityGauge } from '@src/presentation/components/rarity_gauge'
import classNames from 'classnames'
import _ from 'lodash'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import getConfig from 'next/config'

const { publicRuntimeConfig } = getConfig()

export const ArtifactModal = ({ type, index, aId }: { type: number; index?: number; aId?: string }) => {
  const { teamStore, artifactStore, modalStore, toastStore, settingStore } = useStore()
  const rootStores = useStore()
  const [error, setError] = useState('')

  const { watch, control, setValue, handleSubmit, reset, formState } = useForm({
    defaultValues: {
      setId: null,
      quality: 5,
      level: 15,
      main: _.head(MainStat[type]) as Stats,
      type,
      subList: Array(4).fill({ stat: null, value: null }),
    },
  })
  const values = watch()
  const mainStat = getMainStat(values.main, values.quality, values.level)
  const maxLevel = 15 - (5 - values.quality) * 3

  const setData = useMemo(() => findArtifactSet(values.setId), [values.setId])

  const subList = useFieldArray({ control, name: 'subList' })

  const uses = groupRelicUses(findRelicUses(aId, relicSources(rootStores)))

  useEffect(() => {
    if (aId) {
      const { setId, subList, ...rest } = _.find(artifactStore.artifacts, ['id', aId])

      if (setId) {
        reset({
          ...rest,
          setId,
          subList: [...subList, ...Array(4 - subList.length).fill({ stat: null, value: null })],
        })
      }
    }
  }, [aId])

  const TypeButton = ({ buttonType }: { buttonType: number }) => {
    return (
      <div
        className={classNames('w-10 h-10 p-2 duration-200 rounded-full cursor-pointer hover:bg-primary-lighter', {
          'bg-primary-lighter': values.type === buttonType,
        })}
        onClick={() => {
          if ((values.type < 5 && buttonType >= 5) || (values.type >= 5 && buttonType < 5)) setValue('setId', '')
          setValue('type', buttonType)
          setValue('main', _.head(MainStat[buttonType]))
        }}
      >
        <img src={`${YATTA}/relic/white/${RelicPieceIcon[buttonType]}.png`} />
      </div>
    )
  }

  const onSubmit = handleSubmit(({ subList, ...rest }) => {
    const id = aId || crypto.randomUUID()

    const trimmedSub = _.map(
      _.filter(subList, (item) => item.stat && item.value),
      (item) => ({ ...item, value: parseFloat(item.value) }),
    )
    const unique = _.uniqBy(trimmedSub, 'stat')
    if (unique.length !== trimmedSub.length) return setError('Duplicated Sub Stats')
    if (_.find(trimmedSub, ['stat', rest.main])) return setError('Main Stat cannot appear in Sub Stats.')
    const data = { id, ...rest, subList: trimmedSub }

    const oldType = _.find(artifactStore.artifacts, ['id', aId])?.type
    const pass = aId ? artifactStore.editArtifact(aId, data) : artifactStore.addArtifact(data)
    toastStore.openNotification({
      title: aId ? 'Artifact Edited Successfully' : 'Artifact Created Successfully',
      icon: 'fa-solid fa-circle-check',
      color: 'green',
    })
    if (pass && index >= 0) {
      teamStore.setArtifact(index, rest.type, id)
      if (rest.type !== oldType && oldType) teamStore.setArtifact(index, oldType, null)
    }
    modalStore.closeModal()
  })

  return (
    <div className="flex gap-4 p-4 font-semibold text-white rounded-xl bg-primary-dark">
      <div className="w-[428px] space-y-4 shrink-0">
      <div className="space-y-1">
        <p className="text-xs">Part</p>
      <div className="flex justify-center gap-2">
        <TypeButton buttonType={1} />
        <TypeButton buttonType={2} />
        <TypeButton buttonType={3} />
        <TypeButton buttonType={4} />
        <TypeButton buttonType={5} />
        <TypeButton buttonType={6} />
      </div>
      </div>
      <div className="space-y-1">
        <p className="text-xs">Set</p>
      <div className="flex items-center gap-2">
        <div className="border rounded-full w-9 h-9 bg-primary-darker border-primary-light shrink-0">
          {setData?.icon && <img src={`${NANOKA}/itemfigures/${setData.icon}.webp`} className="scale-105" />}
        </div>
        <Controller
          name="setId"
          control={control}
          rules={{ required: { value: true, message: 'Relic set is required.' } }}
          render={({ field }) => (
            <SelectTextInput
              value={field.value}
              options={_.map(
                _.filter(values.type >= 5 ? PlanarSets : RelicSets, (a) => !(a.beta && settingStore.settings.liveOnly)),
                (artifact) => ({
                  name: artifact.name,
                  value: artifact.id.toString(),
                  img: `${NANOKA}/itemfigures/${artifact.icon}.webp`,
                }),
              )}
              placeholder="Relic Set"
              onChange={(value) => field.onChange(value?.value)}
            />
          )}
        />
      </div>
      </div>
      <div className="space-y-1">
        <div className="flex items-end justify-between text-xs">
          <p>Main Stat</p>
          <p className="w-[152px] font-normal text-center text-gray">Enhance / Grade</p>
        </div>
        <div className="flex items-center gap-2">
          <Controller
            name="main"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <SelectInput
                value={field.value}
                options={_.map(MainStat[values.type], (item) => ({
                  name: item,
                  value: item,
                }))}
                style="flex-1 min-w-0"
                onChange={field.onChange}
                disabled={_.includes([1, 2], values.type)}
              />
            )}
          />
          <div className="w-16 px-3 py-1 text-sm border rounded-lg shrink-0 text-gray border-primary-light bg-primary-darker">
            {_.includes([Stats.HP, Stats.ATK, Stats.SPD], values?.main)
              ? _.floor(mainStat).toLocaleString()
              : toPercentage(mainStat)}
          </div>
          {/* as wide as the roll and reset buttons below, so every row ends at the same edge */}
          <div className="flex gap-1 w-[152px] shrink-0">
        <Controller
          name="level"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <SelectInput
              value={field.value.toString()}
              options={_.map(Array(maxLevel + 1), (_, index) => ({
                name: '+' + index,
                value: index.toString(),
              })).reverse()}
              style="!w-16 shrink-0"
              onChange={(value) => field.onChange(_.parseInt(value))}
            />
          )}
        />
        <Controller
          name="quality"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <SelectInput
              value={field.value.toString()}
              options={_.map(Array(4).fill(2), (item, index) => ({
                name: (
                  <div className="flex items-center h-5">
                    <RarityGauge rarity={item + index} />
                  </div>
                ),
                value: (item + index).toString(),
              }))}
              style="flex-1"
              onChange={(value) => {
                const quality = _.parseInt(value)
                field.onChange(quality)
                if (values.level > 15 - (5 - quality) * 3) setValue('level', 15 - (5 - quality) * 3)
              }}
            />
          )}
        />
          </div>
        </div>
      </div>
      <div className="space-y-1">
        <div className="flex items-end justify-between text-xs">
          <p>Sub Stats</p>
          {/* as wide as the three buttons, and clear of the reset button beside them */}
          <p className="w-32 mr-6 font-normal text-center text-gray">Add a Roll</p>
        </div>
        <div className="space-y-2">
          {_.map(subList.fields, (field, index) => {
            const row = subList.fields[index]
            const stat = row?.stat as Stats
            const tiers = stat ? getSubStatTiers(stat, values.quality) : [0, 0, 0]
            return (
              <div className="flex items-center gap-2" key={index}>
                <SelectTextInput
                  value={row?.stat}
                  options={_.map(SubStat, (item) => ({
                    name: item,
                    value: item,
                  }))}
                  style="flex-1 min-w-0"
                  onChange={(value) => subList.update(index, { ...row, stat: value?.name })}
                  placeholder={`Sub Stat ${index + 1}`}
                />
                <TextInput
                  type="number"
                  value={row?.value?.toString() || ''}
                  onChange={(value) => subList.update(index, { ...row, value })}
                  disabled={!stat}
                  style="!w-16 shrink-0"
                />
                {/* empty boxes until a stat is picked, so the columns stay a grid */}
                <div className={classNames('flex gap-1 text-xs', { 'opacity-40': !stat })}>
                  {_.map(tiers, (roll, tier) => (
                    <button
                      key={tier}
                      type="button"
                      disabled={!stat}
                      className="w-10 h-[26px] font-normal duration-200 border rounded text-gray border-primary-border enabled:hover:text-white enabled:hover:bg-primary-lighter"
                      title={`Add a ${['low', 'medium', 'high'][tier]} roll`}
                      onClick={() =>
                        subList.update(index, {
                          ...row,
                          value: addSubStatRoll(stat, +row.value, tier, values.quality).toString(),
                        })
                      }
                    >
                      {!stat
                        ? ''
                        : _.includes([Stats.HP, Stats.ATK, Stats.DEF], stat)
                        ? _.floor(roll)
                        : stat === Stats.SPD
                          ? _.round(roll, 1)
                          : _.floor(roll * 100 + 1e-9, 1)}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="w-5 text-right duration-200 rounded text-gray enabled:hover:text-white"
                    title="Clear this value"
                    disabled={!stat}
                    onClick={() => subList.update(index, { ...row, value: '' })}
                  >
                    <i className="fa-solid fa-rotate-left" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      </div>
      <div className="flex flex-col w-48 gap-2 pl-4 border-l border-primary-light">
        <p className="text-xs">Used by</p>
        {/* the list takes the form's height and scrolls, rather than stretching it */}
        <div className="relative flex-1">
          <div className="absolute inset-0 space-y-3 overflow-y-auto customScrollbar">
            {uses.length ? (
              _.map(uses, (item) => (
                <div className="flex gap-2" key={item.cId}>
                  <CharacterPortrait cId={item.cId} className="w-7 h-7" />
                  <div className="min-w-0 text-xs break-words">
                    <p>{item.name}</p>
                    {_.map(item.places, (place) => (
                      <p className="font-normal text-gray" key={place}>
                        {place}
                      </p>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs font-normal text-gray">Not used yet</p>
            )}
          </div>
        </div>
        <p className="text-xs font-normal text-center text-red">
          {formState.errors?.setId?.message?.toString() || error}
        </p>
        <div className="flex justify-end">
          <PrimaryButton title="Confirm" onClick={onSubmit} />
        </div>
      </div>
    </div>
  )
}
