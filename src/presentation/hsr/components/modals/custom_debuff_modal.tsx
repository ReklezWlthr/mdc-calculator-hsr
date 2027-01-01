import { useStore } from '@src/data/providers/app_store_provider'
import classNames from 'classnames'
import { observer } from 'mobx-react-lite'
import { useState } from 'react'
import { StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { Stats } from '@src/domain/constant'
import _ from 'lodash'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { CustomSetterT } from '@src/data/stores/setup_store'
import { Tooltip } from '@src/presentation/components/tooltip'
import { ENEMY_OPTIONS } from './custom_options'

export const isFlat = (key: string) =>
  _.includes([Stats.ATK, Stats.HP, Stats.DEF, Stats.SPD], key) || _.includes(key, '_F_')

interface Props {
  setCustomValue?: CustomSetterT
  scope?: string // who the entry goes to and where it applies
}

export const CustomDebuffModal = observer(({ setCustomValue, scope }: Props) => {
  const { calculatorStore, modalStore } = useStore()

  const [selectedTab, setSelectedTab] = useState('red')

  const set = setCustomValue || calculatorStore.setCustomValue

  const [key, setKey] = useState<string>(StatsObjectKeys.DEF_REDUCTION)
  const [value, setValue] = useState('0')

  const Tab = ({ title, value, defaultKey }: { title: string; value: string; defaultKey: any }) => (
    <div
      className={classNames('rounded-lg px-2 py-1 text-white cursor-pointer duration-200 text-sm', {
        'bg-primary': selectedTab === value,
      })}
      onClick={() => {
        setSelectedTab(value)
        setKey(defaultKey)
      }}
    >
      {title}
    </div>
  )

  const onAddMod = () => {
    const v = parseFloat(value)
    set(-1, key as any, v, true, selectedTab !== 'buff')
    modalStore.closeModal()
  }

  return (
    <div className="p-3 space-y-4 rounded-lg bg-primary-dark w-[450px]">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <p className="text-lg font-bold text-white">Add Custom Modifier</p>
          <Tooltip
            title="Custom Modifiers"
            body={
              <p>
                Add custom modifiers to the enemy to quickly simulate certain scenarios. The value may also be negative.
              </p>
            }
            style="w-[450px]"
          >
            <i className="fa-regular fa-question-circle text-gray" />
          </Tooltip>
        </div>
        {scope && <p className="text-xs text-desc">{scope}</p>}
        <p className="text-xs italic text-red">
          Note: Custom debuffs do NOT count towards Debuff Count (e.g. Silver Wolf's E6).
        </p>
      </div>
      <div className="flex justify-center pb-2 border-b gap-x-1 border-primary-border">
        <Tab title="Attribute Reduction" value="red" defaultKey={ENEMY_OPTIONS.red[0].value} />
        <Tab title="Vulnerability" value="vul" defaultKey={ENEMY_OPTIONS.vul[0].value} />
        <Tab title="RES Reduction" value="res" defaultKey={ENEMY_OPTIONS.res[0].value} />
        <Tab title="Buffs" value="buff" defaultKey={ENEMY_OPTIONS.buff[0].value} />
      </div>
      <div className="grid items-center grid-cols-3 pb-4 border-b gap-x-3 border-primary-border">
        <SelectInput
          value={key}
          onChange={(v) => setKey(v)}
          options={ENEMY_OPTIONS[selectedTab]}
          style="col-span-2 w-2/3 mx-auto"
        />
        <TextInput type="number" value={value?.toString()} onChange={setValue} style="col-start-3 !w-1/2 mx-auto" />
      </div>
      <div className="flex justify-end">
        <PrimaryButton title="Add Modifier" onClick={onAddMod} />
      </div>
    </div>
  )
})
