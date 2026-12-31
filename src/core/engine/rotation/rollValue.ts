import _ from 'lodash'
import { getTeamOutOfCombat } from '@src/core/utils/calculator'
import { addSubStatRoll } from '@src/core/utils/data_format'
import { SubStatMap } from '@src/domain/artifact'
import { IArtifactEquip, ITeamChar, Stats } from '@src/domain/constant'
import { Rotation } from '@src/domain/rotation'
import { calculateRotation, RotationInput } from './calculate'
import { buildSchema } from './settings'

export const ROLL_STATS: Stats[] = _.map(SubStatMap, 'stat')

const EXTRA_ROLL = 'extra-roll'

/** The relic of this character that takes the extra roll, a 5-star one if they wear any. */
export const hostRelic = (team: ITeamChar[], artifacts: IArtifactEquip[], slot: number) => {
  const worn = _.compact(_.map(team[slot]?.equipments?.artifacts, (id) => _.find(artifacts, ['id', id])))
  return _.find(worn, (item) => item.quality === 5) || worn[0]
}

/** One medium roll on such a relic, as the game shows it. */
export const rollSize = (stat: Stats, quality: number) => addSubStatRoll(stat, 0, 1, quality)

/**
 * The team's Average total with one more medium roll of a substat on a character. The roll is its own entry on a copy
 * of one of their relics, so that it is not read back together with what the relic already has.
 */
export const totalWithRoll = (input: RotationInput, rotation: Rotation, slot: number, stat: Stats) => {
  const host = hostRelic(input.team, input.artifacts, slot)
  const copy = {
    ...host,
    id: EXTRA_ROLL,
    subList: [...(host.subList || []), { stat, value: rollSize(stat, host.quality) }],
  }
  const team = _.map(input.team, (member, i) =>
    i === slot
      ? {
          ...member,
          equipments: {
            ...member.equipments,
            artifacts: _.map(member.equipments.artifacts, (id) => (id === host.id ? EXTRA_ROLL : id)),
          },
        }
      : member,
  )
  const artifacts = [...input.artifacts, copy]
  const schema = buildSchema(team, artifacts, input.buildConditionals(), getTeamOutOfCombat(team, artifacts))

  return calculateRotation({ ...input, team, artifacts, schema }, rotation).total[2]
}
