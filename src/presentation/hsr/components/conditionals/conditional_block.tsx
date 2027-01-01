import { calcScaling } from '@src/core/utils/calculator'
import { chanceStringConstruct } from '@src/core/utils/constructor/chanceStringConstruct'
import { toPercentage } from '@src/core/utils/data_format'
import { findCharacter } from '@src/core/utils/finder'
import { StatsObject, StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import { IContent } from '@src/domain/conditional'
import { Element, ITeamChar, Stats, TalentProperty } from '@src/domain/constant'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { TagSelectInput } from '@src/presentation/components/inputs/tag_select_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { Tooltip } from '@src/presentation/components/tooltip'
import classNames from 'classnames'
import { sourceTag } from '@src/core/utils/modifierName'
import { isOn, SectionHeader, useSectionOpen } from './section'
import { CharacterIcon, kindOf, ModifierGroup, ROW_STYLE, SourceTag, DurationNote } from './modifier_row'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { Dispatch, SetStateAction, useState } from 'react'

export interface IContentIndex extends IContent {
  index: number
  owner?: number
}

export type FormSetterT = (index: number, key: string, value: any, memo: boolean, sync?: boolean) => void

/** A memosprite's row beside its owner's invites ticking both. */
export const breakHint = (contents: IContent[]) =>
  _.some(contents, 'byMemo') ? 'Tick only who broke the enemy.' : undefined

interface ConditionalBlockProps {
  title: string
  selected: number
  contents: IContentIndex[]
  tooltipStyle?: string
  formOverride?: Record<string, any>[]
  statsOverride?: StatsObject[]
  teamOverride?: ITeamChar[]
  setForm?: FormSetterT
  compare?: boolean
  memo?: boolean
  hint?: string
}

export const ConditionalBlock = observer(
  ({
    title,
    contents: listed,
    tooltipStyle = 'w-[40vw]',
    setForm,
    formOverride,
    statsOverride,
    teamOverride,
    compare,
    memo,
    selected,
    hint,
  }: ConditionalBlockProps) => {
    const contents = _.reject(listed, 'auto') // those follow a global setting
    const { calculatorStore, teamStore, setupStore } = useStore()
    const baseForm = formOverride || calculatorStore.form
    const set = setForm || calculatorStore.setFormValue
    const teamStats = statsOverride || calculatorStore.computedStats
    const team = teamOverride || teamStore.characters

    const [open, toggle] = useSectionOpen(title, !!_.size(contents))

    const on = _.filter(contents, (content) => {
      const form = selected === content.index && memo ? baseForm?.[content.index]?.memo : baseForm?.[content.index]
      return content.show && isOn(form?.[content.id])
    }).length

    return (
      <div className="w-full rounded-lg bg-primary-darker h-fit">
        <SectionHeader title={title} open={open} on={on} onClick={toggle} />
        <div
          className={classNames('space-y-2 duration-300 ease-out px-4', open ? 'h-fit py-3' : 'h-0 overflow-hidden')}
        >
          {hint && <p className="text-xs text-center text-gray">{hint}</p>}
          {_.size(contents) ? (
            _.map(
              _.sortBy(
                _.values(
                  _.groupBy(
                    _.filter(_.orderBy(contents, ['unique', 'debuff'], ['desc', 'desc']), 'show'),
                    (c) => c.owner ?? c.index,
                  ),
                ),
                (g) => g[0].owner ?? g[0].index,
              ),
              (group) => {
                const source = group[0].owner ?? group[0].index
                const who = findCharacter(team[source]?.cId)
                const rows = _.map(group, (content) => {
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

                  const form =
                    selected === content.index && memo ? baseForm?.[content.index]?.memo : baseForm?.[content.index]
                  const stats = content.byMemo
                    ? (teamStats[content.index]?.SUMMON_STATS as any)
                    : teamStats[content.index]
                  const { prob, ProbComponent } = chanceStringConstruct(
                    compare ? setupStore : calculatorStore,
                    stats,
                    content.chance?.base,
                    content.chance?.fixed,
                    content.debuffElement,
                  )

                  // a memosprite's Break shares its owner's icon, so it says whose it is
                  const isBreak = content.trace === 'Weakness Break'
                  const effect = isBreak ? content.sub.replace('Break ', '') : ''

                  const name = !isBreak
                    ? content.short || content.text
                    : content.byMemo
                      ? `${content.short}: ${effect}`
                      : effect
                  // relic rows carry no trace and are numbered by set: the planar ones are the 300s
                  const relic = /^\d{3}(_\d+)?$/.test(content.id)
                  const tag = content.trace
                    ? sourceTag(content.trace)
                    : !relic
                      ? 'Kit'
                      : content.id.startsWith('3')
                        ? '2Pcs'
                        : '4Pcs'

                  return (
                    <div
                      className={ROW_STYLE}
                      // two wearers of one team set give rows with the same id
                      key={_.join([content.id, content.index, content.owner], '_')}
                    >
                      <SourceTag kind={kindOf(content)}>{tag}</SourceTag>
                      <div
                        className={classNames(
                          'flex items-center col-span-7 min-w-0 gap-x-2',
                          // a checkbox alone leaves room beside it, so long names get the padding back
                          (content.type !== 'toggle' || !!content.chance?.base) && 'pr-2',
                        )}
                      >
                        {/* the chance takes the width it needs and the name truncates to fit */}
                        <div className="flex-1 min-w-0">
                          <Tooltip
                            title={
                              <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                  <p className="text-xs font-normal opacity-75 text-gray">
                                    {findCharacter(team[content.owner ?? content.index]?.cId)?.name} -{' '}
                                    {content.trace || 'Relics'}
                                  </p>
                                  <p>{content.title}</p>
                                </div>
                                <div className="flex flex-col items-end">
                                  {!!content.level && (
                                    <p className="text-xs font-normal text-gray">
                                      Level: <span className="text-desc">{content.level}</span>
                                    </p>
                                  )}
                                  <DurationNote content={content} />
                                </div>
                              </div>
                            }
                            body={<p dangerouslySetInnerHTML={{ __html: formattedString }} />}
                            key={content.id}
                            style={tooltipStyle}
                            position="left"
                          >
                            <p className="flex w-full text-xs text-white">
                              <span className="truncate">{isBreak && content.byMemo ? content.short : name}</span>
                              {isBreak && content.byMemo && <span className="shrink-0 whitespace-pre">: {effect}</span>}
                            </p>
                          </Tooltip>
                        </div>
                        {!!content.chance?.base && (
                          <div className="shrink-0 text-[10px] whitespace-nowrap">
                            <Tooltip
                              title="Real Effect Hit Chance"
                              body={<ProbComponent />}
                              style="w-[400px] text-left"
                            >
                              <p
                                className={classNames(
                                  'text-[10px]',
                                  prob <= 0.6 ? 'text-red' : prob <= 0.8 ? 'text-desc' : 'text-heal',
                                )}
                              >
                                {toPercentage(prob, 1)}
                              </p>
                            </Tooltip>
                          </div>
                        )}
                      </div>
                      {content.type === 'number' && (
                        <>
                          <TextInput
                            type="number"
                            value={form?.[content.id]}
                            onChange={(value) =>
                              set(
                                content.index,
                                content.id,
                                parseFloat(value) ?? '',
                                selected === content.index && memo,
                                content.sync,
                              )
                            }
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
                            checked={form?.[content.id]}
                            onClick={(v) =>
                              set(content.index, content.id, v, selected === content.index && memo, content.sync)
                            }
                          />
                        </div>
                      )}
                      {content.type === 'element' && (
                        <div className="flex items-center justify-center col-span-3">
                          <SelectInput
                            value={form?.[content.id]}
                            options={
                              content.options || [
                                { name: 'None', value: '' },
                                ..._.map(Element, (item) => ({ name: item, value: item })),
                              ]
                            }
                            onChange={(value) =>
                              set(content.index, content.id, value, selected === content.index && memo, content.sync)
                            }
                            placeholder="None"
                            small
                          />
                        </div>
                      )}
                      {content.type === 'multiple' && (
                        <div className="flex items-center justify-center col-span-3">
                          <TagSelectInput
                            values={form?.[content.id]}
                            options={content.options || []}
                            onChange={(value) =>
                              set(content.index, content.id, value, selected === content.index && memo, content.sync)
                            }
                            placeholder="None"
                            small
                            onlyShowCount
                            panelStyle="w-[120px] right-0"
                          />
                        </div>
                      )}
                    </div>
                  )
                })
                return (
                  <ModifierGroup
                    key={source}
                    lined={group.length > 1}
                    icon={<CharacterIcon id={who?.id} name={who?.name} />}
                  >
                    {rows}
                  </ModifierGroup>
                )
              },
            )
          ) : (
            <div className="text-center text-gray">None</div>
          )}
        </div>
      </div>
    )
  },
)
