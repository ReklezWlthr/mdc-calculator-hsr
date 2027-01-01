import { calcScaling } from '@src/core/utils/calculator'
import { chanceStringConstruct } from '@src/core/utils/constructor/chanceStringConstruct'
import { toPercentage } from '@src/core/utils/data_format'
import { findCharacter } from '@src/core/utils/finder'
import { StatsObject, StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import { IContent } from '@src/domain/conditional'
import { GlobalContents } from '@src/core/utils/global_contents'
import { Element, GlobalModifiers, ITeamChar, Stats, TalentProperty } from '@src/domain/constant'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { TagSelectInput } from '@src/presentation/components/inputs/tag_select_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { Tooltip } from '@src/presentation/components/tooltip'
import classNames from 'classnames'
import { isOn, SectionHeader, useSectionOpen } from './section'
import { kindOf, ModifierGroup, ModifierLegend, ROW_STYLE, SourceTag, SymbolIcon } from './modifier_row'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { Dispatch, SetStateAction, useState } from 'react'

export interface IContentIndex extends IContent {
  index: number
  owner?: number
}

export type FormSetterT = (key: string, value: any) => void

interface ConditionalBlockProps {
  tooltipStyle?: string
  formOverride?: GlobalModifiers
  teamOverride?: ITeamChar[]
  setForm?: FormSetterT
}

export const GlobalConditionalBlock = observer(
  ({ tooltipStyle = 'w-[40vw]', setForm, formOverride, teamOverride }: ConditionalBlockProps) => {
    const { calculatorStore, teamStore, setupStore } = useStore()
    const global = formOverride || calculatorStore.globalMod
    const set = setForm || calculatorStore.setValue
    const team = teamOverride || teamStore.characters

    const contents = GlobalContents(team)

    const [open, toggle] = useSectionOpen('Global Modifiers', !!_.size(contents))

    // the counts, such as Enemies On-Field, are settings rather than something switched on
    const on = _.filter(contents, (content) => content.type === 'toggle' && isOn(global?.[content.id])).length

    return (
      <div className="w-full space-y-1">
        <ModifierLegend />
        <div className="w-full rounded-lg bg-primary-darker h-fit">
          <SectionHeader title="Global Modifiers" open={open} on={on} onClick={toggle} />
          <div
            className={classNames('space-y-2 duration-300 ease-out px-4', open ? 'h-fit py-3' : 'h-0 overflow-hidden')}
          >
            {_.size(contents) ? (
              <ModifierGroup lined={contents.length > 1} icon={<SymbolIcon icon="fa-globe" />}>
                {_.map(_.filter(_.orderBy(contents, ['unique', 'debuff'], ['desc', 'desc']), 'show'), (content) => {
                  const formattedString = _.reduce(
                    Array.from(content.content?.matchAll(/{{\d+}}\%?/g) || []),
                    (acc, curr) => {
                      const index = curr?.[0]?.match(/\d+/)?.[0]
                      const isPercentage = !!curr?.[0]?.match(/\%$/)
                      return _.replace(
                        acc,
                        curr[0],
                        `<span class="text-desc">${_.round(
                          calcScaling(
                            content?.value?.[index]?.base,
                            content?.value?.[index]?.growth,
                            content?.level,
                            content?.value?.[index]?.style,
                          ),
                          1,
                        ).toLocaleString()}${isPercentage ? '%' : ''}</span>`,
                      )
                    },
                    content.content,
                  )

                  const tag = /Break|Frozen|Enemy HP/.test(content.trace) ? 'Enemy' : 'Field'

                  return (
                    <div className={ROW_STYLE} key={content.id}>
                      <SourceTag kind={kindOf(content)}>{tag}</SourceTag>
                      <div className="min-w-0 col-span-7 pr-3">
                        <Tooltip
                          title={
                            <div className="flex items-center justify-between">
                              <div className="space-y-0.5">
                                <p className="text-xs font-normal opacity-75 text-gray">
                                  {content.trace || 'Combat Environment'}
                                </p>
                                <p>{content.title}</p>
                              </div>
                              <div className="flex flex-col items-end">
                                {!!content.level && (
                                  <p className="text-xs font-normal text-gray">
                                    Level: <span className="text-desc">{content.level}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          }
                          body={<p dangerouslySetInnerHTML={{ __html: formattedString }} />}
                          key={content.id}
                          style={tooltipStyle}
                          position="left"
                        >
                          <p className="w-full text-xs text-white truncate">{content.text}</p>
                        </Tooltip>
                      </div>
                      {content.type === 'number' && (
                        <>
                          <TextInput
                            type="number"
                            value={global?.[content.id]}
                            onChange={(value) => set('globalMod', { ...global, [content.id]: value } as any)}
                            max={content.max as number}
                            min={content.min as number}
                            style="col-span-2"
                            small
                          />
                          <p className="col-span-1 text-center whitespace-nowrap text-gray">
                            {!!content.max && `/ ${content.max.toLocaleString()}`}
                          </p>
                        </>
                      )}
                      {content.type === 'toggle' && (
                        <div className="flex items-center justify-center col-span-2">
                          <CheckboxInput
                            checked={global?.[content.id]}
                            onClick={(v) => set('globalMod', { ...global, [content.id]: v } as any)}
                          />
                        </div>
                      )}
                      {content.type === 'element' && (
                        <div className="flex items-center justify-center col-span-3">
                          <SelectInput
                            value={global?.[content.id]}
                            options={
                              content.options || [
                                { name: 'None', value: '' },
                                ..._.map(Element, (item) => ({ name: item, value: item })),
                              ]
                            }
                            onChange={(value) => set('globalMod', { ...global, [content.id]: value } as any)}
                            placeholder="None"
                            small
                          />
                        </div>
                      )}
                      {content.type === 'multiple' && (
                        <div className="flex items-center justify-center col-span-3">
                          <TagSelectInput
                            values={global?.[content.id]}
                            options={content.options || []}
                            onChange={(value) => set('globalMod', { ...global, [content.id]: value } as any)}
                            placeholder="None"
                            small
                            onlyShowCount
                            panelStyle="w-[120px] right-0"
                          />
                        </div>
                      )}
                    </div>
                  )
                })}
              </ModifierGroup>
            ) : (
              <div className="text-center text-gray">None</div>
            )}
          </div>
        </div>
      </div>
    )
  },
)
