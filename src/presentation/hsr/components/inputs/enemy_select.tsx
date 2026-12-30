import { Combobox, Transition } from '@headlessui/react'
import { escapeRegex } from '@src/core/utils/data_format'
import { getElementImage } from '@src/core/utils/fetcher'
import { Enemies } from '@src/data/db/enemies'
import { Element } from '@src/domain/constant'
import classNames from 'classnames'
import _ from 'lodash'
import { Fragment, useState } from 'react'

const WeaknessFilters = _.without(Object.values(Element), Element.NONE)
const sorted = _.sortBy(Enemies, (item) => item.name.replace(/"/g, '').toLowerCase())
const Groups = _.map(['Boss', 'Elite', 'Normal'], (type) => ({ type, enemies: _.filter(sorted, ['type', type]) }))

export const EnemySelect = ({ value, onChange }: { value: string; onChange: (name: string) => void }) => {
  const [query, setQuery] = useState('')
  const [weakness, setWeakness] = useState<Element[]>([])

  const regex = new RegExp(escapeRegex(query), 'i')
  const groups = _.filter(
    _.map(Groups, ({ type, enemies }) => ({
      type,
      enemies: _.filter(
        enemies,
        (item) => regex.test(item.name) && _.every(weakness, (w) => _.includes(item.weakness, w)),
      ),
    })),
    (group) => !!group.enemies.length,
  )

  return (
    <Combobox
      value={value || null}
      onChange={(name: string) => {
        onChange(name)
        setQuery('')
      }}
      as="div"
      className="relative flex flex-col justify-center w-full px-2 py-0.5 font-normal transition-colors duration-200 border rounded-lg group border-primary-light hover:border-primary-lighter bg-primary-darker"
    >
      <div className="flex items-center w-full gap-1">
        <Combobox.Button as="div" className="w-full">
          <Combobox.Input
            className="w-full text-sm truncate bg-transparent outline-none placeholder:text-primary-light text-gray"
            displayValue={(name: string) => name || ''}
            placeholder="Custom"
            onChange={(event) => setQuery(event.target.value)}
            onFocus={(e) => e.target.select()}
          />
        </Combobox.Button>
        <i
          // Always shown once a preset is picked, since clearing it is how the fields unlock
          className={classNames(
            'w-fit text-sm cursor-pointer duration-200 fa-solid fa-times-circle text-primary-light hover:text-gray',
            { 'opacity-0 group-hover:opacity-100': !value },
          )}
          onClick={() => {
            onChange(undefined)
            setQuery('')
          }}
        />
      </div>
      <Transition
        as={Fragment}
        enter="transition duration-150 ease-out origin-top"
        enterFrom="transform scale-y-0 opacity-0"
        enterTo="transform scale-y-100 opacity-100"
        leave="transition duration-150 ease-out origin-top"
        leaveFrom="transform scale-y-100 opacity-100"
        leaveTo="transform scale-y-0 opacity-0"
        // The box shows the chosen name, which must not filter the list the next time it opens
        afterLeave={() => setQuery('')}
      >
        <Combobox.Options className="absolute left-0 z-[1000] w-full mt-2 text-sm text-white rounded-md shadow-md top-full bg-primary-darker">
          <div
            className="flex items-center justify-between gap-1 px-2 py-1.5 border-b border-primary-border"
            // Keeps focus in the input, or the list would close
            onMouseDown={(e) => e.preventDefault()}
          >
            <span className="text-xs text-gray">Weak to</span>
            {_.map(WeaknessFilters, (element) => (
              <button
                type="button"
                key={element}
                title={element}
                aria-pressed={_.includes(weakness, element)}
                className={classNames(
                  'p-1 rounded-md border duration-200',
                  _.includes(weakness, element)
                    ? 'border-primary-lighter bg-primary'
                    : 'border-transparent opacity-50 hover:opacity-100',
                )}
                onClick={() => setWeakness(_.xor(weakness, [element]))}
              >
                <img src={getElementImage(element)} alt={element} className="w-5 h-5" />
              </button>
            ))}
          </div>
          <div className="overflow-y-auto max-h-72 dropdownScrollbar">
            {!groups.length && <p className="px-2 py-2 text-gray">No enemy matches</p>}
            {_.map(groups, ({ type, enemies }) => (
              <Fragment key={type}>
                <p className="sticky top-0 z-10 px-2 py-1 text-xs font-bold uppercase bg-primary-dark text-desc">
                  {type}
                </p>
                {_.map(enemies, (item) => (
                  <Combobox.Option
                    key={item.name}
                    value={item.name}
                    className={({ active }) =>
                      classNames('cursor-pointer select-none px-2 py-1 scroll-mt-7', { 'bg-primary': active })
                    }
                  >
                    <p className="leading-snug">{item.name}</p>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        {_.map(_.intersection(WeaknessFilters, item.weakness), (element) => (
                          <img key={element} src={getElementImage(element)} alt={element} className="w-4 h-4" />
                        ))}
                      </div>
                      <span className="pl-2 text-xs border-l text-gray border-primary-border">
                        Toughness {item.toughness}
                      </span>
                    </div>
                  </Combobox.Option>
                ))}
              </Fragment>
            ))}
          </div>
        </Combobox.Options>
      </Transition>
    </Combobox>
  )
}
