import _ from 'lodash'
import { getTeamOutOfCombat } from '@src/core/utils/calculator'
import { addSubStatRoll } from '@src/core/utils/data_format'
import { findCharacter } from '@src/core/utils/finder'
import { MainStat, SubStatMap } from '@src/domain/artifact'
import { IArtifactEquip, ITeamChar, Stats } from '@src/domain/constant'
import { Rotation } from '@src/domain/rotation'
import { calculateRotation, RotationInput } from './calculate'
import { buildSchema } from './settings'

export const ROLL_STATS: Stats[] = _.map(SubStatMap, 'stat')

const SWAPPED = 'swapped-relic'

// their worth is mostly in turns and energy, which a rotation does not work out
const UNCOMPARED = [Stats.SPD, Stats.ERR]

// Head and Hands have no other main stat
const MAIN_PIECES = [3, 4, 5, 6]

const wornRelics = (team: ITeamChar[], artifacts: IArtifactEquip[], slot: number) =>
  _.compact(_.map(team[slot]?.equipments?.artifacts, (id) => _.find(artifacts, ['id', id])))

/** The relic of this character that takes the extra roll, a 5-star one if they wear any. */
export const hostRelic = (team: ITeamChar[], artifacts: IArtifactEquip[], slot: number) => {
  const worn = wornRelics(team, artifacts, slot)
  return _.find(worn, (item) => item.quality === 5) || worn[0]
}

/** One medium roll on such a relic, as the game shows it. */
export const rollSize = (stat: Stats, quality: number) => addSubStatRoll(stat, 0, 1, quality)

export interface MainOption {
  stat: Stats
  /** False where either stat is one the total cannot speak for. */
  compared: boolean
}

/** The other main stats each worn piece could have had. An element's DMG is offered for the character's own only. */
export const mainChoices = (team: ITeamChar[], artifacts: IArtifactEquip[], slot: number) => {
  const own = `${findCharacter(team[slot]?.cId)?.element} DMG%`
  return _.map(
    _.sortBy(
      _.filter(wornRelics(team, artifacts, slot), (item) => _.includes(MAIN_PIECES, item.type)),
      'type',
    ),
    (relic) => ({
      relic,
      options: _.map(
        _.filter(
          MainStat[relic.type] as Stats[],
          (stat) => stat !== relic.main && (!stat.endsWith(' DMG%') || stat === own),
        ),
        (stat): MainOption => ({
          stat,
          compared: !_.includes(UNCOMPARED, stat) && !_.includes(UNCOMPARED, relic.main),
        }),
      ),
    }),
  )
}

/** The team's Average total with a changed copy of one of a character's relics in its place. */
const totalWearing = (input: RotationInput, rotation: Rotation, slot: number, copy: IArtifactEquip, id: string) => {
  const team = _.map(input.team, (member, i) =>
    i === slot
      ? {
          ...member,
          equipments: {
            ...member.equipments,
            artifacts: _.map(member.equipments.artifacts, (worn) => (worn === id ? SWAPPED : worn)),
          },
        }
      : member,
  )
  const artifacts = [...input.artifacts, { ...copy, id: SWAPPED }]
  const schema = buildSchema(team, artifacts, input.buildConditionals(), getTeamOutOfCombat(team, artifacts))

  return calculateRotation({ ...input, team, artifacts, schema }, rotation).total[2]
}

/** With one more medium roll of a substat. It is its own entry, so that it is not read together with the rest. */
export const totalWithRoll = (input: RotationInput, rotation: Rotation, slot: number, stat: Stats) => {
  const host = hostRelic(input.team, input.artifacts, slot)
  const subList = [...(host.subList || []), { stat, value: rollSize(stat, host.quality) }]
  return totalWearing(input, rotation, slot, { ...host, subList }, host.id)
}

/** With another main stat on a piece, which keeps its level, rarity and substats. */
export const totalWithMain = (
  input: RotationInput,
  rotation: Rotation,
  slot: number,
  relic: IArtifactEquip,
  main: Stats,
) => totalWearing(input, rotation, slot, { ...relic, main }, relic.id)
