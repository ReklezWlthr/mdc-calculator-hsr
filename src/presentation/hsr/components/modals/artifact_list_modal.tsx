import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { RelicBlock } from '@src/presentation/hsr/components/relic_block'
import classNames from 'classnames'
import { useStore } from '@src/data/providers/app_store_provider'
import { useParams } from '@src/core/hooks/useParams'
import { useMemo } from 'react'
import { SelectTextInput } from '@src/presentation/components/inputs/select_text_input'
import { TagSelectInput } from '@src/presentation/components/inputs/tag_select_input'
import { AllRelicSets, RelicSets } from '@src/data/db/artifacts'
import { MainStatOptions, NANOKA, Stats, SubStatOptions, YATTA } from '@src/domain/constant'
import { isSubsetOf } from '@src/core/utils/finder'
import { SelectInput } from '@src/presentation/components/inputs/select_input'

export type RelicSetterT = (index: number, type: number, aId: string) => void

export const ArtifactListModal = observer(
  ({
    index,
    charData,
    type,
    setRelic,
  }: {
    index: number
    charData?: { rec: Stats[] }
    type: number
    setRelic?: RelicSetterT
  }) => {
    const { params, setParams } = useParams({
      main: [],
      subs: [],
      set: null,
      level: 'all',
      type,
    })

    const { artifactStore, modalStore, teamStore, settingStore } = useStore()

    const set = setRelic || teamStore.setArtifact

    const filteredArtifacts = useMemo(() => {
      let result = _.filter(artifactStore.artifacts, (artifact) => params.type === artifact.type)
      if (params.level !== 'all') result = _.filter(result, (item) => item.level === +params.level)
      if (params.set) result = _.filter(result, (artifact) => artifact.setId === params.set)
      if (params.main.length) result = _.filter(result, (artifact) => _.includes(params.main, artifact.main))
      if (params.subs.length)
        result = _.filter(result, (artifact) => isSubsetOf(params.subs, _.map(artifact.subList, 'stat')))
      // highest first, as every level is listed by default
      return _.orderBy(result, ['level', 'quality'], ['desc', 'desc'])
    }, [params.set, params.subs, params.main, params.level, params.type, artifactStore.artifacts])

    return (
      <div className="w-[65vw] p-4 text-white rounded-xl bg-primary-darker space-y-4">
        <div className="flex items-center justify-between w-full">
          <p className="text-lg font-bold">Choose a Relic</p>
          <div className="flex items-start gap-3">
            <SelectTextInput
              value={params.set}
              options={_.map(
                _.filter(AllRelicSets, (a) => !(a.beta && settingStore.settings.liveOnly)),
                (artifact) => ({
                  name: artifact.name,
                  value: artifact.id.toString(),
                  img: `${NANOKA}/itemfigures/${artifact.icon}.webp`,
                }),
              )}
              placeholder="Artifact Set"
              onChange={(value) => setParams({ set: value?.value })}
            />
            <SelectInput
              value={params.level}
              options={[
                { name: 'All', value: 'all' },
                ..._.map(Array(16), (_v, i) => ({ name: `+${i}`, value: i.toString() })).reverse(),
              ]}
              onChange={(level) => setParams({ level })}
              style="w-[75px] shrink-0"
            />
            <TagSelectInput
              values={params.main}
              options={_.map(MainStatOptions, (item) => ({
                ...item,
                img: `${YATTA}/status/` + item.img,
              }))}
              onChange={(main) => setParams({ main })}
              placeholder="Main Stat - Match Any"
              style="w-[220px]"
            />
            <TagSelectInput
              values={params.subs}
              options={_.map(SubStatOptions, (item) => ({
                ...item,
                img: `${YATTA}/status/` + item.img,
              }))}
              onChange={(subs) => setParams({ subs })}
              placeholder="Sub Stats - Include All (Max 4)"
              maxSelection={4}
              style="w-[220px]"
            />
          </div>
        </div>
        <div className="grid w-full grid-cols-4 gap-4 max-h-[70vh] overflow-y-auto hideScrollbar rounded-lg">
          {_.map(filteredArtifacts, (artifact) => (
            <div
              key={artifact.id}
              className="hover:scale-[97%] duration-200 cursor-pointer"
              onClick={() => {
                _.forEach(teamStore?.characters, (char, i) => {
                  if (i !== index && _.includes(char.equipments?.artifacts, artifact.id)) set(i, type, null)
                })
                set(index, type, artifact.id)
                modalStore.closeModal()
              }}
            >
              <RelicBlock
                piece={artifact?.type}
                aId={artifact?.id}
                showWearer
                canEdit={false}
                index={index}
                charData={charData}
              />
            </div>
          ))}
        </div>
      </div>
    )
  },
)
