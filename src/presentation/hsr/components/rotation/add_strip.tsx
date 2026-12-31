import { findCharacter } from '@src/core/utils/finder'
import { TalentType } from '@src/domain/constant'
import classNames from 'classnames'
import _ from 'lodash'
import { useState } from 'react'
import { Avatar } from './actor_select'
import { groupLabel } from './labels'

/** One row to add lines from: whose turn, then one tap on what they use. */
export const AddStrip = ({
  members,
  groupsOf,
  last,
  onAdd,
}: {
  members: string[]
  groupsOf: Record<string, TalentType[]>
  /** Who is picked before anyone is chosen here. */
  last: string
  onAdd: (character: string, group: TalentType) => void
}) => {
  const [picked, setPicked] = useState('')
  const cId = _.includes(members, picked) ? picked : _.includes(members, last) ? last : members[0]
  const name = findCharacter(cId)?.name

  return (
    <div
      role="group"
      aria-label="Add an action"
      className="flex items-center gap-3 p-2 border border-dashed rounded-lg border-primary-lighter"
    >
      <div className="flex gap-1.5">
        {_.map(members, (member) => (
          <button
            key={member}
            type="button"
            aria-label={findCharacter(member)?.name}
            aria-pressed={member === cId}
            title={findCharacter(member)?.name}
            onClick={() => setPicked(member)}
            className={classNames('rounded-full', member === cId ? 'ring-2 ring-white' : 'opacity-50 hover:opacity-100')}
          >
            <Avatar cId={member} />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5 pl-3 border-l border-primary-light">
        {_.map(groupsOf[cId], (group) => (
          <button
            key={group}
            type="button"
            aria-label={`Add ${name} ${groupLabel(group, cId)}`}
            onClick={() => onAdd(cId, group)}
            className="px-3 py-1 text-xs rounded-md bg-primary hover:bg-primary-light active:scale-95"
          >
            <i className="mr-1.5 fa-solid fa-plus text-gray" />
            {groupLabel(group, cId)}
          </button>
        ))}
      </div>
    </div>
  )
}
