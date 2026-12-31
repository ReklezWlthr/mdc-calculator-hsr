import { startCount, SupportRules } from '@src/core/engine/rotation/quickFill'
import { findCharacter } from '@src/core/utils/finder'
import { useStore } from '@src/data/providers/app_store_provider'
import { TalentType } from '@src/domain/constant'
import { GhostButton } from '@src/presentation/components/ghost.button'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import classNames from 'classnames'
import _ from 'lodash'
import { useState } from 'react'
import { Avatar } from '../rotation/actor_select'
import { groupLabel } from '../rotation/labels'

export interface FilledLine {
  character: string
  group: TalentType
  count: number
  /** Who a buff on one ally goes to, left unset for the rotation to decide. */
  target?: string
}

// the order of the columns, and of one character's lines
const ORDER = [
  TalentType.BA,
  TalentType.SKILL,
  TalentType.ULT,
  TalentType.TALENT,
  TalentType.ASSIST,
  TalentType.SERVANT,
  TalentType.SERVANT_T,
]

/** How often each ability is used, which is written out as lines. */
export const QuickFillModal = ({
  members,
  groupsOf,
  replaces,
  onFill,
}: {
  members: string[]
  groupsOf: Record<string, TalentType[]>
  /** The lines there are now, which filling takes the place of. */
  replaces: number
  onFill: (lines: FilledLine[]) => void
}) => {
  const { modalStore } = useStore()
  const columns = _.filter(ORDER, (group) => _.some(members, (cId) => _.includes(groupsOf[cId], group)))
  const [dps, setDps] = useState<Record<string, boolean>>(() =>
    _.fromPairs(_.map(members, (cId) => [cId, !SupportRules[cId]])),
  )
  // only what was typed, so that the rest follows the DPS mark
  const [typed, setTyped] = useState<Record<string, string>>({})
  const valueOf = (cId: string, group: TalentType) =>
    typed[`${cId}:${group}`] ?? String(startCount(cId, group))

  // left to the order of the lines, a buff on one ally would go to the next support to attack
  const main = _.find(members, (cId) => dps[cId])

  // supports first, so that their buffs are on when the DPS acts
  const lines: FilledLine[] = _.flatMap(_.sortBy(members, (cId) => (dps[cId] ? 1 : 0)), (cId) =>
    _.filter(
      _.map(
        // a support's Skill and Ultimate go before their Basic ATK
        dps[cId] ? ORDER : [TalentType.SKILL, TalentType.ULT, ..._.without(ORDER, TalentType.SKILL, TalentType.ULT)],
        (group) => ({
          character: cId,
          group,
          count: _.includes(groupsOf[cId], group) ? Math.floor(+valueOf(cId, group) || 0) : 0,
          // a target on a Memosprite Skill would make Cyrene's an Ode
          ...(!dps[cId] && main && group !== TalentType.SERVANT && { target: main }),
        }),
      ),
      (line) => line.count > 0,
    ),
  )

  return (
    <div className="px-5 py-4 space-y-3 text-sm text-white rounded-lg bg-primary-dark w-fit max-w-[95vw]">
      <div>
        <p className="text-lg font-bold">Quick Fill</p>
        <p className="max-w-md text-xs text-gray">
          Counts come from a preset combo. Lines are written supports first. Skill Points
          and energy are not checked.
        </p>
        <p className="max-w-md mt-1 text-xs text-gray">
          Supports&apos; single-ally buffs go to the character tagged DPS, or the first in the team if there are several.
          Click a tag to switch it.
        </p>
        <p className="max-w-md mt-2 text-xs text-desc">
          <i className="mr-1.5 fa-solid fa-triangle-exclamation" />
          This is only for quick filling. Managing the buffs and the line order is still up to you.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="text-center">
          <thead className="text-xs text-gray">
            <tr>
              <th />
              {_.map(columns, (group) => (
                <th key={group} className="px-1 font-bold">
                  {/* one column can hold abilities that go by different names */}
                  {_.uniq(
                    _.map(
                      _.filter(members, (cId) => _.includes(groupsOf[cId], group)),
                      (cId) => groupLabel(group, cId),
                    ),
                  ).join(' / ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {_.map(members, (cId) => {
              const name = findCharacter(cId)?.name
              return (
                <tr key={cId}>
                  <td className="py-1 pr-2">
                    <div className="flex items-center gap-2 text-left">
                      <Avatar cId={cId} />
                      <div className="w-28">
                        <p className="truncate" title={name}>
                          {name}
                        </p>
                        <button
                          type="button"
                          aria-label={`${name} is a ${dps[cId] ? 'DPS' : 'Support'}, click to switch`}
                          title="Click to switch"
                          onClick={() => setDps({ ...dps, [cId]: !dps[cId] })}
                          className={classNames(
                            'px-1.5 text-[10px] font-bold leading-4 border rounded-md',
                            dps[cId]
                              ? 'bg-primary-lighter border-primary-lighter text-white'
                              : 'border-primary-light text-gray hover:text-white',
                          )}
                        >
                          {dps[cId] ? 'DPS' : 'Support'}
                        </button>
                      </div>
                    </div>
                  </td>
                  {_.map(columns, (group) => (
                    <td key={group} className="px-1">
                      {_.includes(groupsOf[cId], group) ? (
                        <TextInput
                          type="number"
                          min={0}
                          max={99}
                          value={valueOf(cId, group)}
                          onChange={(value) => setTyped({ ...typed, [`${cId}:${group}`]: value })}
                          style="!w-14 mx-auto"
                          small
                        />
                      ) : (
                        <span className="text-primary-lighter">-</span>
                      )}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {!!replaces && (
        <p className="text-xs text-desc">
          This replaces your {replaces} {replaces === 1 ? 'line' : 'lines'}.
        </p>
      )}
      <div className="flex justify-end gap-2">
        <GhostButton title="Cancel" onClick={() => modalStore.closeModal()} />
        <PrimaryButton
          title={replaces ? 'Replace Lines' : 'Fill Lines'}
          disabled={!lines.length}
          onClick={() => {
            onFill(lines)
            modalStore.closeModal()
          }}
        />
      </div>
    </div>
  )
}
