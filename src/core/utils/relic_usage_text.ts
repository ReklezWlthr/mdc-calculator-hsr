import { RootStore } from '@src/data/stores/root_store'
import _ from 'lodash'
import { findCharacter } from './finder'
import { RelicSources, RelicUse } from './relic_usage'

export const relicSources = ({ teamStore, buildStore, setupStore }: RootStore): RelicSources => ({
  team: teamStore.characters,
  builds: buildStore.builds,
  savedTeams: setupStore.team,
  main: setupStore.main,
  comparing: setupStore.comparing,
})

/** Who uses the relic, each with one line per kind of place, such as "Compare: Hunt, Hunt (1)". */
export const groupRelicUses = (uses: RelicUse[]) =>
  _.map(_.groupBy(uses, 'cId'), (items, cId) => ({
    cId,
    name: findCharacter(cId)?.name || cId,
    places: _.map(_.groupBy(items, 'place'), (same, place) => {
      const names = _.compact(_.uniq(_.map(same, 'name')))
      return names.length ? `${place}: ${names.join(', ')}` : place
    }),
  }))

/** The same as text, for a tooltip. */
export const describeRelicUses = (uses: RelicUse[]) =>
  _.map(groupRelicUses(uses), (item) => [item.name, ..._.map(item.places, (place) => `    ${place}`)].join('\n')).join(
    '\n',
  )

/** How much uses the relic, such as "your current team, 1 build and 2 Compare setups". */
export const countRelicUses = (uses: RelicUse[]) => {
  const count = (place: string) => _.uniqBy(_.filter(uses, { place }), 'name').length
  const parts = _.compact([
    _.some(uses, { place: 'Team Setup' }) && 'your current team',
    ..._.map(
      [
        ['Build', 'build'],
        ['Saved team', 'saved team'],
        ['Compare', 'Compare setup'],
      ],
      ([place, noun]) => count(place) && `${count(place)} ${noun}${count(place) > 1 ? 's' : ''}`,
    ),
  ]) as string[]
  return parts.length > 1 ? `${_.initial(parts).join(', ')} and ${_.last(parts)}` : parts[0] || ''
}
