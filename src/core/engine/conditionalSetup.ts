import _ from 'lodash'
import { BreakDebuffType, Element, ElementColor, IArtifactEquip, ITeamChar, SummonName } from '@src/domain/constant'
import { Characters } from '@src/data/db/characters'
import { IContent } from '@src/domain/conditional'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { getRelicConditionals } from '@src/data/lib/stats/conditionals/artifacts/calculate_artifact'
import {
  LCAllyConditionals,
  LCConditionals,
  LCTeamConditionals,
} from '@src/data/lib/stats/conditionals/lightcones/lc_conditionals'
import { checkIsDoT, findCharacter, findLightCone } from '../utils/finder'

export const buildArtifactConditionals = (team: ITeamChar[], artifacts: IArtifactEquip[]) => {
  const artifactById = new Map(artifacts.map((a) => [a.id, a]))
  const perChar = _.map(team, (t) =>
    getRelicConditionals(_.map(t?.equipments?.artifacts, (aId) => artifactById.get(aId))),
  )
  return _.map(perChar, (item, self) => ({
    content: _.concat(
      item.content,
      _.flatMap(perChar, (i, owner) =>
        _.map(i.allyContent, (ac) => ({
          ...ac,
          // Dreamlit Actor's Elation is for one other ally: on the wearer's own tabs it is for their memosprite only
          memoOnly: ac.id === '133' && owner === self,
          owner,
          id: `${ac.id}_${owner}`,
          text: `${ac.text} (${findCharacter(team[owner]?.cId)?.name})`,
          wearer: findCharacter(team[owner]?.cId)?.name,
        })),
      ),
    ),
    // named only when a second wearer gives the same row
    teamContent: _.map(item.teamContent, (content) =>
      _.filter(perChar, (other) => _.some(other.teamContent, ['id', content.id])).length > 1
        ? { ...content, wearer: findCharacter(team[self]?.cId)?.name }
        : content,
    ),
  }))
}

const isWeaponValidForChar = (item: ITeamChar) =>
  findLightCone(item?.equipments?.weapon?.wId)?.type === findCharacter(item?.cId)?.path

export const buildWeaponConditionals = (team: ITeamChar[], selected: number) => {
  const filterByWeapon = (list: any[], item: ITeamChar) =>
    _.filter(
      list,
      (weapon) => _.includes(weapon.id, item?.equipments?.weapon?.wId) && isWeaponValidForChar(item),
    ).map((weapon) => {
      const cone = findLightCone(item.equipments.weapon.wId)?.name
      return { ...weapon, cone, short: weapon.short || cone }
    })

  const weaponConditionals = _.map(team, (item, index) =>
    _.map(filterByWeapon(LCConditionals, item), (cond) => ({ ...cond, title: '', content: '', index })),
  )
  const wearers = _.countBy(_.flatMap(team, (item) => filterByWeapon(LCTeamConditionals, item)), 'id')
  const weaponTeamConditionals = _.map(team, (item, index) =>
    _.map(filterByWeapon(LCTeamConditionals, item), (cond) => ({
      ...cond,
      text: cond.showWearer ? `${cond.text} (${findCharacter(item.cId)?.name})` : cond.text,
      wearer: cond.showWearer || wearers[cond.id] > 1 ? findCharacter(item.cId)?.name : undefined,
      title: '',
      content: '',
      index,
    })),
  )
  const weaponAllyConditionals = _.map(team, (item, index) =>
    _.map(filterByWeapon(LCAllyConditionals, item), (cond) => ({
      ...cond,
      id: `${cond.id}_${index}`,
      title: '',
      content: '',
      index: selected,
      owner: index,
      wearer: findCharacter(item.cId)?.name,
    })),
  )

  const flatTeam = _.flatten(weaponTeamConditionals)
  const weaponAllySelectable = (i: number) =>
    _.filter(_.flatten(weaponAllyConditionals), (cond: any) => cond.self || cond.owner !== i)
  const weaponEligible = (i: number) => [...weaponConditionals[i], ...flatTeam]
  const weaponSelectable = (i: number) => [...weaponEligible(i), ...weaponAllySelectable(i)]

  return {
    weaponConditionals,
    weaponTeamConditionals,
    weaponAllyConditionals,
    weaponSelectable,
  }
}

/** Each slot's Weakness Break debuff toggles: the character's, and their memosprite's, which breaks with its own stats. */
export const buildBreakContents = (baseStats: StatsObject[]): IContent[][] =>
  _.map(baseStats, (item) => {
    // an empty slot has no element to break with. Imprisonment only delays and slows, so it has nothing to count
    if (!item.ELEMENT || item.ELEMENT === Element.IMAGINARY) return []
    const isDoT = checkIsDoT(item.ELEMENT)
    const color = ElementColor[item.ELEMENT]
    const type = BreakDebuffType[item.ELEMENT]
    // Wind Shear and Entanglement stack
    const stacks = item.ELEMENT === Element.WIND || item.ELEMENT === Element.QUANTUM
    const effect = isDoT
      ? `dealing <b class="${color}">${item.ELEMENT} DoT</b>`
      : `dealing <b class="${color}">${item.ELEMENT} DMG</b> on the enemy's turn. It is not a DoT`
    const toggle = (id: string, name: string, byMemo?: boolean): IContent => ({
      type: stacks ? 'number' : 'toggle',
      id,
      title: `${name}'s Break ${type}`,
      text: `${name} Break ${type}`,
      // the card shows these on two lines, as one is cut off
      short: name,
      sub: `Break ${type}`,
      trace: 'Weakness Break',
      content: `Using <b class="${color}">${item.ELEMENT}</b> attacks to trigger Weakness Break will deal <b class="${color}">${item.ELEMENT} DMG</b> and apply the <b class="${color}">${type}</b> Effect, ${effect}.`,
      show: true,
      default: stacks ? 0 : false,
      min: 0,
      max: stacks ? 5 : 3,
      debuff: true,
      chance: { base: 1.5, fixed: false },
      duration: isDoT ? 2 : 1,
      debuffElement: item.ELEMENT,
      byMemo,
    })
    const summon = SummonName[_.find(Characters, ['name', item.NAME])?.id]
    return _.compact([
      toggle(`break_${item.NAME}`, item.NAME),
      summon && toggle(`break_memo_${item.NAME}`, summon === 'Summer Songbirds' ? 'Songbirds' : summon, true),
    ])
  })

export const buildInitialForms = ({
  conditionals,
  artifactConditionals,
  weaponSelectable,
  breakContents,
  allyContents,
  formMode,
}: {
  conditionals: any[]
  artifactConditionals: ReturnType<typeof buildArtifactConditionals>
  weaponSelectable: (i: number) => any[]
  breakContents: IContent[][]
  allyContents: (i: number) => any[]
  formMode: 'default' | 'min' | 'max'
}) => {
  const excluded: string[] = []
  const forms = _.map(conditionals, (item, index) =>
    _.reduce(
      _.concat(
        item?.content,
        item?.teammateContent,
        allyContents(index),
        artifactConditionals[index]?.content,
        artifactConditionals[index]?.teamContent,
        ...weaponSelectable(index),
        breakContents[index],
      ),
      (acc, curr: IContent & { owner?: number }) => {
        if ((curr as any)?.excludeSummon) excluded.push(curr.id)
        if (curr?.show) {
          let value = curr.default
          if (formMode === 'max') {
            if (curr.type === 'toggle' && !_.isNumber(curr.owner)) value = true
            if (curr.type === 'number') value = curr.max
            if (curr.type === 'element') value = curr.max || curr.default
          }
          if (formMode === 'min') {
            if (curr.type === 'toggle') value = false
            if (curr.type === 'number') value = curr.min
            if (curr.type === 'element') value = curr.min || curr.default
          }
          acc[curr.id] = value
        }
        return acc
      },
      {} as Record<string, any>,
    ),
  )

  return { forms, excluded }
}
