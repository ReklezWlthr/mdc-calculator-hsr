import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { useStore } from '@src/data/providers/app_store_provider'
import { useEffect, useMemo } from 'react'
import { Characters } from '@src/data/db/characters'
import { RarityGauge } from '@src/presentation/components/rarity_gauge'
import classNames from 'classnames'
import { formatIdIcon } from '@src/core/utils/data_format'
import { Element, NANOKA, PathType } from '@src/domain/constant'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { getElementImage, getPathImage } from '@src/core/utils/fetcher'
import { CharDetail } from '../components/char_detail'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { CharacterSort } from '@src/data/stores/character_store'

// written out in full so Tailwind can find the class names
const SelectedColor = {
  [Element.PHYSICAL]: 'border-hsr-physical ring-hsr-physical',
  [Element.FIRE]: 'border-hsr-fire ring-hsr-fire',
  [Element.ICE]: 'border-hsr-ice ring-hsr-ice',
  [Element.LIGHTNING]: 'border-hsr-lightning ring-hsr-lightning',
  [Element.WIND]: 'border-hsr-wind ring-hsr-wind',
  [Element.QUANTUM]: 'border-hsr-quantum ring-hsr-quantum',
  [Element.IMAGINARY]: 'border-hsr-imaginary ring-hsr-imaginary',
}

export const MyCharacters = observer(() => {
  const { charStore, settingStore } = useStore()
  const { filters: params, setFilters: setParams } = charStore

  const char = settingStore.settings.liveOnly ? _.filter(Characters, (item) => !item.beta) : Characters

  const filteredChar = useMemo(() => {
    const search = params.searchWord.toLowerCase()
    const list = _.filter(char, (item) => {
      const nameMatch = item.name.toLowerCase().includes(search)
      const elmMatch = _.size(params.element) ? _.includes(params.element, item.element) : true
      const pathMatch = _.size(params.path) ? _.includes(params.path, item.path) : true
      const liveMatch = !(item.beta && settingStore.settings.liveOnly)
      const owned = !params.owned || _.some(charStore.characters, (c) => c.cId === item.id)
      const notOwned = !params.notOwned || !_.some(charStore.characters, (c) => c.cId === item.id)

      return nameMatch && elmMatch && pathMatch && liveMatch && owned && notOwned
    })
    const byName = list.sort((a, b) => a.name.localeCompare(b.name))
    if (params.sort === 'rarity') return _.orderBy(byName, ['rarity'], ['desc'])
    // highest ID first. Trailblazer's 8xxx IDs would put every form at the top, so they go last
    if (params.sort === 'id')
      return _.orderBy(byName, [(item) => !item.id.startsWith('8'), (item) => Number(item.id)], ['desc', 'desc'])
    return byName
  }, [params, settingStore.settings.liveOnly, charStore.characters])

  // opens on the first in the list, then keeps whichever was picked
  useEffect(() => {
    if (!charStore.selected) charStore.setValue('selected', _.head(filteredChar)?.id)
  }, [filteredChar])

  const FilterIcon = ({ type, value }: { type: 'element' | 'path'; value: Element | PathType }) => {
    const array = type === 'element' ? params.element : params.path
    const checked = _.includes(array, value)
    return (
      <div
        className={classNames('w-6 h-6 duration-200 rounded-full cursor-pointer hover:bg-primary-lighter', {
          'bg-primary-lighter': checked,
          'p-0.5': type === 'element',
        })}
        onClick={() => setParams({ [type]: checked ? _.without(array, value) : [...array, value] })}
        title={value}
      >
        <img src={type === 'element' ? getElementImage(value) : getPathImage(value as PathType)} />
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center w-full gap-5 py-5 pl-5 max-w-[1200px] mx-auto">
      <div className="flex w-full h-full gap-x-10">
        <div className="flex flex-col w-1/3 min-w-[400px] h-full gap-y-4 shrink-0">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-end justify-between">
                <p className="text-2xl font-bold text-white">My Characters</p>
                <p className="text-gray">
                  {_.size(_.filter(char, (item) => _.includes(_.map(charStore.characters, 'cId'), item.id)))}/
                  {_.size(char)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <TextInput
                  onChange={(value) => setParams({ searchWord: value })}
                  value={params.searchWord}
                  placeholder="Search Name"
                />
                <div
                  className={classNames(
                    'text-white cursor-pointer whitespace-nowrap text-sm px-1.5 py-1 rounded-md duration-200 hover:bg-primary-light',
                    {
                      ' bg-primary-light': params.owned,
                    },
                  )}
                  onClick={() => setParams({ owned: !params.owned, notOwned: false })}
                >
                  Owned
                </div>
                <div
                  className={classNames(
                    'text-white cursor-pointer whitespace-nowrap text-sm px-1.5 py-1 rounded-md duration-200 hover:bg-primary-light',
                    {
                      ' bg-primary-light': params.notOwned,
                    },
                  )}
                  onClick={() => setParams({ owned: false, notOwned: !params.notOwned })}
                >
                  Not Owned
                </div>
                <SelectInput
                  value={params.sort}
                  onChange={(value) => setParams({ sort: value as CharacterSort })}
                  options={[
                    { name: 'By ID', value: 'id' },
                    { name: 'By Name', value: 'name' },
                    { name: 'By Rarity', value: 'rarity' },
                  ]}
                  style="w-24 shrink-0 text-white"
                  small
                />
              </div>
            </div>
            <div className="my-1 space-y-2">
              <div className="flex items-center gap-2">
                <p className="w-1/6 text-sm text-center text-gray">Attribute</p>
                <FilterIcon type="element" value={Element.PHYSICAL} />
                <FilterIcon type="element" value={Element.FIRE} />
                <FilterIcon type="element" value={Element.ICE} />
                <FilterIcon type="element" value={Element.LIGHTNING} />
                <FilterIcon type="element" value={Element.WIND} />
                <FilterIcon type="element" value={Element.QUANTUM} />
                <FilterIcon type="element" value={Element.IMAGINARY} />
              </div>
              <div className="flex items-center gap-2">
                <p className="w-1/6 text-sm text-center text-gray">Path</p>
                <FilterIcon type="path" value={PathType.DESTRUCTION} />
                <FilterIcon type="path" value={PathType.HUNT} />
                <FilterIcon type="path" value={PathType.ERUDITION} />
                <FilterIcon type="path" value={PathType.HARMONY} />
                <FilterIcon type="path" value={PathType.NIHILITY} />
                <FilterIcon type="path" value={PathType.PRESERVATION} />
                <FilterIcon type="path" value={PathType.ABUNDANCE} />
                <FilterIcon type="path" value={PathType.REMEMBRANCE} />
                <FilterIcon type="path" value={PathType.ELATION} />
                <FilterIcon type="path" value={PathType.FINALITY} />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 p-0.5 pr-2 rounded-lg customScrollbar">
            {_.map(filteredChar, (item) => {
              const owned = _.includes(_.map(charStore.characters, 'cId'), item.id)
              return (
                <div
                  className={classNames(
                    'w-full text-xs text-white duration-200 border rounded-lg cursor-pointer bg-primary hover:scale-95',
                    charStore.selected === item.id ? ['ring-2', SelectedColor[item.element]] : 'border-primary-border',
                    owned ? 'opacity-100' : charStore.selected === item.id ? 'opacity-70' : 'opacity-30',
                  )}
                  onClick={() => charStore.setValue('selected', item.id)}
                  key={item.name}
                >
                  <div className="relative w-full">
                    <div
                      className="flex items-center justify-center p-0.5 rounded-full bg-primary-darker bg-opacity-75 absolute w-6 h-6 top-1 left-1"
                      title={item.element}
                    >
                      <img src={getElementImage(item.element)} />
                    </div>
                    {owned && (
                      <div className="absolute px-1.5 py-1 rounded-full top-1 right-1 bg-primary-light font-bold">
                        E{_.find(charStore.characters, ['cId', item.id])?.cons || 0}
                      </div>
                    )}
                    <div className="absolute bg-primary-darker py-0.5 px-1.5 rounded-full right-1 bottom-0.5">
                      <RarityGauge rarity={item.rarity} />
                    </div>
                    {item.beta && (
                      <div className="absolute right-0 px-1 rounded-l-[4px] bottom-1/4 bg-rose-600">Beta</div>
                    )}
                    <img
                      src={`${NANOKA}/avatarshopicon/${formatIdIcon(
                        item.id,
                        settingStore.settings?.travelerGender,
                      )}.webp`}
                      className="object-contain rounded-t-lg bg-primary-darker aspect-[47/64] w-full"
                    />
                  </div>
                  <p className="w-full px-2 py-1 text-center truncate">{item.name}</p>
                </div>
              )
            })}
          </div>
        </div>
        {!!charStore.selected && <CharDetail />}
      </div>
    </div>
  )
})
