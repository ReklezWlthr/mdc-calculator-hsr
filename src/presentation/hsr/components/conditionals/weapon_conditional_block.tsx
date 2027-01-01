import { findCharacter } from '@src/core/utils/finder'
import { useStore } from '@src/data/providers/app_store_provider'
import { IContent } from '@src/domain/conditional'
import { Element, ITeamChar, Stats, TalentProperty } from '@src/domain/constant'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { Tooltip } from '@src/presentation/components/tooltip'
import classNames from 'classnames'
import { isOn, SectionHeader, useSectionOpen } from './section'
import { CharacterIcon, kindOf, ModifierGroup, ROW_STYLE, SourceTag, DurationNote } from './modifier_row'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { Dispatch, SetStateAction, useState } from 'react'
import { LCTooltip } from '@src/presentation/hsr/components/lc_block'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { calcRefinement, toPercentage } from '@src/core/utils/data_format'
import { StatsObject, StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { FormSetterT } from '@src/presentation/hsr/components/conditionals/conditional_block'
import { chanceStringConstruct } from '@src/core/utils/constructor/chanceStringConstruct'

export interface IContentIndexOwner extends IContent {
  index: number
  owner?: number
}

interface ConditionalBlockProps {
  contents: IContentIndexOwner[]
  tooltipStyle?: string
  formOverride?: Record<string, any>[]
  statsOverride?: StatsObject[]
  teamOverride?: ITeamChar[]
  setForm?: FormSetterT
  compare?: boolean
  memo?: boolean
  selected: number
}

export const WeaponConditionalBlock = observer(
  ({
    contents: listed,
    formOverride,
    statsOverride,
    teamOverride,
    setForm,
    memo,
    compare,
    selected,
  }: ConditionalBlockProps) => {
    const contents = _.reject(listed, 'auto') // those follow a global setting
    const [open, toggle] = useSectionOpen('Light Cone Modifiers', !!_.size(contents))

    const { calculatorStore, teamStore, setupStore } = useStore()
    const baseForm = formOverride || calculatorStore.form
    const team = teamOverride || teamStore.characters
    const set = setForm || calculatorStore.setFormValue
    const teamStats = statsOverride || calculatorStore.computedStats

    const on = _.filter(contents, (content) => {
      const form = selected === content.index && memo ? baseForm?.[content.index]?.memo : baseForm?.[content.index]
      return content.show && isOn(form?.[content.id])
    }).length

    return (
      <div className="w-full rounded-lg bg-primary-darker h-fit">
        <SectionHeader title="Light Cone Modifiers" open={open} on={on} onClick={toggle} />
        <div
          className={classNames(
            'space-y-2 duration-300 ease-out px-4',
            open ? 'h-fit overflow-visible py-3' : 'h-0 overflow-hidden',
          )}
        >
          {_.size(_.filter(contents, 'show')) ? (
            _.map(
              _.sortBy(
                _.values(_.groupBy(_.filter(contents, 'show'), (c) => c.owner ?? c.index)),
                (g) => g[0].owner ?? g[0].index,
              ),
              (group) => {
                const source = group[0].owner ?? group[0].index
                const who = findCharacter(team[source]?.cId)
                const rows = _.map(group, (content) => {
                  const r = team[content.owner ?? content.index]?.equipments?.weapon?.refinement
                  const stats = teamStats[content.index]
                  const { prob, ProbComponent } = chanceStringConstruct(
                    compare ? setupStore : calculatorStore,
                    stats,
                    calcRefinement(content.chance?.base, content.chance?.growth || 0, r),
                    content.chance?.fixed,
                    content.debuffElement,
                  )

                  const form =
                    selected === content.index && memo ? baseForm?.[content.index]?.memo : baseForm?.[content.index]
                  return (
                    <div className={ROW_STYLE} key={content.id + (content.owner ?? content.index)}>
                      <SourceTag kind={kindOf(content)}>S{r}</SourceTag>
                      <div
                        className={classNames(
                          'flex items-center col-span-7 min-w-0 gap-x-2',
                          // a checkbox alone leaves room beside it, so long names get the padding back
                          (content.type !== 'toggle' || !!content.chance?.base) && 'pr-2',
                        )}
                      >
                        {/* the chance takes the width it needs and the name truncates to fit */}
                        <div className="flex-1 min-w-0">
                          <LCTooltip
                            wId={_.split(content.id, '_')[0]}
                            refinement={r}
                            position="left"
                            cId={team[content.owner ?? content.index]?.cId}
                            note={<DurationNote content={content} />}
                          >
                            <p className="w-full text-xs text-white truncate">{content.short || content.text}</p>
                          </LCTooltip>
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
                            onClick={(v) => set(content.index, content.id, v, selected === content.index && memo)}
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
                              set(content.index, content.id, value, selected === content.index && memo)
                            }
                            placeholder="None"
                            small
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
