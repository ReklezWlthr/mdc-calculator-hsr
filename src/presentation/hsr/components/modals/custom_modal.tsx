import { useStore } from '@src/data/providers/app_store_provider'
import classNames from 'classnames'
import { observer } from 'mobx-react-lite'
import { useState } from 'react'
import { StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { Element, isFlatStat as isFlat, Stats } from '@src/domain/constant'
import _ from 'lodash'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { CustomSetterT } from '@src/data/stores/setup_store'
import {
  ELEMENT_OPTIONS,
  ELEMENTS,
  elementKey,
  PROPERTIES,
  propertyKey,
  propertyOptions,
  STAT_OPTIONS,
  TALENTS,
  talentOptions,
} from './custom_options'
import { Tooltip } from '@src/presentation/components/tooltip'

export { isFlat }

interface Props {
  setCustomValue?: CustomSetterT
  memo?: boolean
  scope?: string // who the entry goes to and where it applies
}

export const CustomModal = observer(({ setCustomValue, memo, scope }: Props) => {
  const { calculatorStore, modalStore } = useStore()

  const [selectedTab, setSelectedTab] = useState('stats')
  const [selectedElement, setSelectedElement] = useState(Element.PHYSICAL)
  const [selectedTalent, setSelectedTalent] = useState('BASIC')
  const [selectedProperty, setSelectedProperty] = useState('FUA')

  const set = setCustomValue || calculatorStore.setCustomValue

  const [key, setKey] = useState<string>(StatsObjectKeys[Stats.HP])
  const [value, setValue] = useState('0')

  const elements = _.map(ELEMENTS, (item) => ({ name: item, value: item }))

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
    const name = {
      stats: key,
      element: elementKey(selectedElement, key),
      talent: selectedTalent + key,
      property: propertyKey(selectedProperty, key),
    }[selectedTab]
    set(-1, name as any, v, true, false, memo)
    modalStore.closeModal()
  }

  return (
    <div className="p-3 space-y-4 rounded-lg bg-primary-dark w-[450px]">
      <div className="flex items-center gap-2">
        <p className="text-lg font-bold text-white">Add Custom Modifier</p>
        <Tooltip
          title="Custom Modifiers"
          body={
            <p>
              Add custom modifiers to the character to quickly simulate certain scenarios. The value may also be
              negative to simulate <span className="text-red">Debuff</span> on self.
            </p>
          }
          style="w-[450px]"
        >
          <i className="fa-regular fa-question-circle text-gray" />
        </Tooltip>
      </div>
      {scope && <p className="text-xs text-desc">{scope}</p>}
      <div className="flex justify-center pb-2 border-b gap-x-1 border-primary-border">
        <Tab title="General" value="stats" defaultKey={STAT_OPTIONS[0].value} />
        <Tab title="Elemental" value="element" defaultKey={ELEMENT_OPTIONS[0].value} />
        <Tab title="Ability" value="talent" defaultKey={talentOptions(selectedTalent)[0].value} />
        <Tab title="Property" value="property" defaultKey={propertyOptions(selectedProperty)[0].value} />
      </div>
      <div className="grid items-center grid-cols-3 pb-4 border-b gap-x-3 border-primary-border">
        {selectedTab === 'stats' && (
          <SelectInput
            value={key}
            onChange={(v) => setKey(v)}
            options={STAT_OPTIONS}
            style="col-span-2 w-2/3 mx-auto"
          />
        )}
        {selectedTab === 'element' && (
          <>
            <SelectInput value={selectedElement} onChange={(v) => setSelectedElement(v as any)} options={elements} />
            <SelectInput value={key} onChange={(v) => setKey(v)} options={ELEMENT_OPTIONS} />
          </>
        )}
        {selectedTab === 'talent' && (
          <>
            <SelectInput
              value={selectedTalent}
              onChange={(v) => {
                setSelectedTalent(v as any)
                const allowed = _.map(talentOptions(v), 'value')
                if (!_.includes(allowed, key)) setKey(allowed[0])
              }}
              options={TALENTS}
            />
            <SelectInput value={key} onChange={(v) => setKey(v)} options={talentOptions(selectedTalent)} />
          </>
        )}
        {selectedTab === 'property' && (
          <>
            <SelectInput
              value={selectedProperty}
              onChange={(v) => {
                setSelectedProperty(v as any)
                const allowed = _.map(propertyOptions(v), 'value')
                if (!_.includes(allowed, key)) setKey(allowed[0])
              }}
              options={PROPERTIES}
            />
            <SelectInput value={key} onChange={(v) => setKey(v)} options={propertyOptions(selectedProperty)} />
          </>
        )}
        <TextInput type="number" value={value?.toString()} onChange={setValue} style="col-start-3 !w-1/2 mx-auto" />
      </div>
      <div className="flex justify-end">
        <PrimaryButton title="Add Modifier" onClick={onAddMod} />
      </div>
    </div>
  )
})
