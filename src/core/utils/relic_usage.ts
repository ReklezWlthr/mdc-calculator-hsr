import { ITeamChar, IBuild } from '@src/domain/constant'
import _ from 'lodash'

interface ISavedChars {
  name?: string
  char: ITeamChar[]
}

export interface RelicSources {
  team: ITeamChar[]
  builds: IBuild[]
  savedTeams: ISavedChars[]
  main: ISavedChars
  comparing: ISavedChars[]
}

export interface RelicUse {
  cId: string
  place: string
  // which build, saved team or Compare setup
  name?: string
}

const holds = (char: ITeamChar, aId: string) => !!char?.cId && _.includes(char.equipments?.artifacts, aId)

/** Every place a relic is equipped or saved, with the character wearing it there. */
export const findRelicUses = (aId: string, { team, builds, savedTeams, main, comparing }: RelicSources) => {
  if (!aId) return []
  const inChars = (chars: ITeamChar[], place: string, name?: string): RelicUse[] =>
    _.map(
      _.filter(chars, (char) => holds(char, aId)),
      (char) => ({ cId: char.cId, place, name }),
    )

  return [
    ...inChars(team, 'Team Setup'),
    ..._.map(
      _.filter(builds, (build) => _.includes(build.artifacts, aId)),
      (build) => ({ cId: build.cId, place: 'Build', name: build.name }),
    ),
    ..._.flatMap(savedTeams, (saved) => inChars(saved.char, 'Saved team', saved.name)),
    ...inChars(main?.char, 'Compare', main?.name || 'Main Setup'),
    ..._.flatMap(_.range(_.size(comparing)), (i) =>
      inChars(comparing[i]?.char, 'Compare', comparing[i]?.name || `Sub Setup ${i + 1}`),
    ),
  ]
}

/** The characters without the relic. The same array comes back when nobody wears it. */
export const removeRelicFrom = (chars: ITeamChar[], aId: string) => {
  if (!_.some(chars, (char) => _.includes(char?.equipments?.artifacts, aId))) return chars
  return Array.from(chars, (char) =>
    _.includes(char?.equipments?.artifacts, aId)
      ? {
          ...char,
          equipments: {
            ...char.equipments,
            artifacts: Array.from(char.equipments.artifacts, (item) => (item === aId ? null : item)),
          },
        }
      : char,
  )
}
