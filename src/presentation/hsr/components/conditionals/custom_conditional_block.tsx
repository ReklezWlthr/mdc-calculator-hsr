import { useStore } from '@src/data/providers/app_store_provider'
import { IContent } from '@src/domain/conditional'
import { CustomConditionalMap, Element } from '@src/domain/constant'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { Tooltip } from '@src/presentation/components/tooltip'
import classNames from 'classnames'
import { SectionHeader, useSectionOpen } from './section'
import { ModifierGroup, ROW_STYLE, SourceTag, SymbolIcon } from './modifier_row'
import _, { remove } from 'lodash'
import { observer } from 'mobx-react-lite'
import { Dispatch, SetStateAction, useCallback, useState } from 'react'
import { CustomModal } from '@src/presentation/hsr/components/modals/custom_modal'
import { CustomRemoverT, CustomSetterT } from '@src/data/stores/setup_store'
import { StatsObjectKeysT } from '@src/data/lib/stats/baseConstant'
import { CustomDebuffModal } from '../modals/custom_debuff_modal'

interface CustomConditionalBlockProps {
  index: number
  setValue?: CustomSetterT
  removeValue?: CustomRemoverT
  customOverride?: {
    name: StatsObjectKeysT
    value: number
    debuff: boolean
    toggled: boolean
    memo: boolean
  }[]
  customDebuffOverride?: {
    name: StatsObjectKeysT
    value: number
    debuff: boolean
    toggled: boolean
  }[]
  memo?: boolean
  // who a new entry goes to and where it applies, for pages where that is not the whole fight
  scope?: { self: string; enemy: string }
}

export const CustomConditionalBlock = observer(
  ({
    index,
    removeValue,
    setValue,
    customOverride,
    customDebuffOverride,
    memo,
    scope,
  }: CustomConditionalBlockProps) => {
    const [open, toggle] = useSectionOpen('Custom Modifiers', true)

    const { calculatorStore, modalStore } = useStore()
    const custom = _.filter(customOverride || calculatorStore.custom[index], (item) => !!item.memo === !!memo)
    const customDebuff = customDebuffOverride || calculatorStore.customDebuff

    const onOpenCustomModal = useCallback(
      () => modalStore.openModal(<CustomModal setCustomValue={setValue} memo={memo} scope={scope?.self} />),
      [setValue, memo, scope?.self],
    )

    const onOpenCustomDebuffModal = useCallback(
      () => modalStore.openModal(<CustomDebuffModal setCustomValue={setValue} scope={scope?.enemy} />),
      [setValue, scope?.enemy],
    )

    const set = setValue || calculatorStore.setCustomValue
    const remove = removeValue || calculatorStore.removeCustomValue

    const on = _.filter([...custom, ...(memo ? [] : customDebuff)], 'toggled').length

    return (
      <div className="w-full rounded-lg bg-primary-darker h-fit">
        <SectionHeader title="Custom Modifiers" open={open} on={on} onClick={toggle} />
        <div
          className={classNames(
            'space-y-2 duration-300 ease-out px-4 w-full',
            open ? 'h-fit overflow-visible py-3' : 'h-0 overflow-hidden',
          )}
        >
          {!!(_.size(custom) || _.size(customDebuff)) && (
            <ModifierGroup lined={_.size(custom) + _.size(customDebuff) > 1} icon={<SymbolIcon icon="fa-pen" />}>
              {!!_.size(custom) &&
                _.map(custom, (mod) => {
                  // by the entry itself, as two can be alike in every field
                  const i = _.indexOf(customOverride || calculatorStore.custom[index], mod)
                  return (
                    <div className={ROW_STYLE} key={`${mod.name}_${i}`}>
                      <SourceTag kind="Buff">{memo ? 'Memo' : 'Self'}</SourceTag>
                      <div className="min-w-0 col-span-5">
                        <p className="w-full text-xs text-white truncate">
                          {CustomConditionalMap[mod.name] || mod.name}
                        </p>
                      </div>

                      <TextInput
                        type="number"
                        value={mod.value?.toString()}
                        onChange={(value) => set(i, mod.name, value ?? '', mod.toggled, mod.debuff, mod.memo)}
                        style="col-span-2"
                        small
                      />
                      <div className="flex justify-center col-span-2">
                        <CheckboxInput
                          onClick={(value) => set(i, mod.name, mod.value, value, mod.debuff, mod.memo)}
                          checked={mod.toggled}
                        />
                      </div>
                      <div className="flex justify-center">
                        <i
                          className="flex items-center justify-center h-6 cursor-pointer fa-solid fa-trash"
                          onClick={() => remove(index, i)}
                        />
                      </div>
                    </div>
                  )
                })}
              {!!_.size(customDebuff) &&
                _.map(customDebuff, (mod, i) => (
                  <div className={ROW_STYLE} key={`${mod.name}_${i}`}>
                    <SourceTag kind="Debuff">Enemy</SourceTag>
                    <div className="min-w-0 col-span-5">
                      <p className="w-full text-xs text-white truncate">{CustomConditionalMap[mod.name] || mod.name}</p>
                    </div>

                    <TextInput
                      type="number"
                      value={mod.value?.toString()}
                      onChange={(value) => set(i, mod.name, value ?? '', mod.toggled, mod.debuff)}
                      style="col-span-2"
                      small
                    />
                    <div className="flex justify-center col-span-2">
                      <CheckboxInput
                        onClick={(value) => set(i, mod.name, mod.value, value, mod.debuff)}
                        checked={mod.toggled}
                      />
                    </div>
                    <div className="flex justify-center">
                      <i
                        className="flex items-center justify-center h-6 cursor-pointer fa-solid fa-trash"
                        onClick={() => remove(index, i, true)}
                      />
                    </div>
                  </div>
                ))}
            </ModifierGroup>
          )}
          <div
            className="flex items-center justify-center w-full h-6 gap-2 text-sm duration-200 rounded-lg cursor-pointer hover:bg-primary"
            onClick={onOpenCustomModal}
          >
            <i className="text-xs fa-solid fa-plus" />
            <p className="text-xs">Add New Custom Modifier</p>
          </div>
          <div
            className="flex items-center justify-center w-full h-6 gap-2 text-sm duration-200 rounded-lg cursor-pointer hover:bg-primary"
            onClick={onOpenCustomDebuffModal}
          >
            <i className="text-xs fa-solid fa-plus" />
            <p className="text-xs">Add New Custom Enemy Modifier</p>
          </div>
        </div>
      </div>
    )
  },
)
