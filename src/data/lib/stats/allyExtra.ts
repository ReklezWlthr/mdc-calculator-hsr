import _ from 'lodash'
import { IScaling } from '@src/domain/conditional'
import { TalentProperty } from '@src/domain/constant'

const ATTACKS = [TalentProperty.NORMAL, TalentProperty.FUA, TalentProperty.ELATION]

// a Contra-Break attack deals Break DMG, unlike the Break DMG that a Weakness Break sets off
const isAttack = (row: IScaling) =>
  _.includes(ATTACKS, row.property) || (row.property === TalentProperty.BREAK && !!row.contra)

interface Options {
  // set when the memosprite's attacks trigger it too, naming that memosprite's row
  memo?: string
  // narrows which attacks trigger it
  applies?: (row: IScaling) => boolean
  // only the one unit triggers it, so a Joint ATK does so once
  single?: boolean
}

/**
 * Adds the Additional DMG that follows an ally's attack to one list of that ally's hits. Two units attack in a
 * Joint ATK, so it lands a second time, in a row named after the partner.
 */
export const addAllyExtra = (list: IScaling[], add: IScaling, options: Options = {}) => {
  const { memo, applies = () => true, single } = options
  const joint = _.filter(list, (row) => !!row.joint && applies(row))
  const byMemo = !!memo && _.some(list, (row) => row.property === TalentProperty.SERVANT)

  if (joint.length || _.some(list, (row) => isAttack(row) && applies(row))) list.push(add)
  if (byMemo) list.push({ ...add, name: `${add.name} (${memo})`, fromMemo: true })
  else if (joint.length && !single)
    list.push({ ...add, name: `${add.name} (${joint[0].joint})`, sum: _.some(joint, (row) => row.sum) })
}
