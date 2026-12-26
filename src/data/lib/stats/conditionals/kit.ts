import _ from 'lodash'
import { addDebuff, findContentById } from '@src/core/utils/finder'
import { calcScaling } from '@src/core/utils/calculator'
import { IContent, IScaling, ITalent, ITalentDisplay } from '@src/domain/conditional'
import {
  DebuffTypes,
  Element,
  GlobalModifiers,
  ITalentLevel,
  ITeamChar,
  Stats,
  TalentProperty,
  TalentType,
} from '@src/domain/constant'
import { StatsObject, StatsObjectKeysT } from '../baseConstant'

type Form = Record<string, any>
type Traces = { a2: boolean; a4: boolean; a6: boolean }

export interface KitContext {
  c: number
  a: Traces
  level: ITalentLevel // after Eidolon upgrades
  talents: ITalent
  team: ITeamChar[]
  index: number // the owner's slot in the team
  exToggled?: boolean
}

export interface Buff {
  stat: StatsObjectKeysT
  name: string
  value: number | ((form: Form) => number)
  when: (form: Form) => unknown
  team?: boolean // also given to allies
  debuff?: DebuffTypes // counted once, by the owner
}

export interface Battle {
  debuffs: any[]
  weakness: Element[]
  broken: boolean
  globalMod?: GlobalModifiers
}

/** Flat values (healing, shields) are not percentages. */
export const flat = (t: ITalentDisplay, i = 0) =>
  calcScaling(t.value[i].base, t.value[i].growth, t.level, t.value[i].style)

/** Reads numbers AND level from the talent, so the two cannot disagree. */
export const percent = (t: ITalentDisplay, i = 0) =>
  calcScaling(t.value[i].base / 100, t.value[i].growth / 100, t.level, t.value[i].style)

export const hitsFor =
  (element: Element) =>
  (type: TalentType, name: string, scaling: number, toughness: number, extra: Partial<IScaling> = {}): IScaling => ({
    name,
    value: [{ scaling, multiplier: Stats.ATK }],
    element,
    property: TalentProperty.NORMAL,
    type,
    break: toughness,
    ...extra,
  })

const applyBuffs = (buffs: Buff[], target: StatsObject, form: Form, source: string, debuffs?: any[]) =>
  _.forEach(buffs, (b) => {
    if (!b.when(form)) return
    target[b.stat as string].push({
      name: b.name,
      source,
      value: typeof b.value === 'function' ? b.value(form) : b.value,
    })
    if (b.debuff && debuffs) addDebuff(debuffs, b.debuff)
  })

interface KitSpec {
  content: IContent[]
  teammate?: string[]
  ally?: string[]
  hits: Hits | ((form: Form) => Hits)
  buffs: Buff[]
  // escape hatches for callbacks, summons and ally-targeted effects
  self?: (base: StatsObject, form: Form, battle: Battle) => void
  // form belongs to the giver, aForm to the ally receiving the effect
  shared?: (base: StatsObject, form: Form, aForm: Form, battle: Battle, own: StatsObject) => void
  post?: (base: StatsObject, form: Form, battle: Battle, team: StatsObject[], allForm: Form[], callbacks: any[]) => void
}

type Hits = Partial<Record<keyof StatsObject, IScaling[]>>

export const defineKit =
  (
    id: string,
    name: string,
    upgrades: (c: number) => Partial<ITalentLevel>,
    text: (level: ITalentLevel) => ITalent,
    logic: (ctx: KitContext) => KitSpec
  ) =>
  (c: number, a: Traces, t: ITalentLevel, team: ITeamChar[], exToggled?: boolean) => {
    const upgrade = upgrades(c) as ITalentLevel
    const level = _.mapValues(t, (v, k) => v + (upgrade[k] || 0)) as unknown as ITalentLevel
    const talents = text(level)
    const index = _.findIndex(team, (member) => member?.cId === id)
    const spec = logic({ c, a, level, talents, team, index, exToggled })
    const pick = (ids: string[] = []) => ids.map((key) => findContentById(spec.content, key))

    return {
      upgrade,
      talents,
      content: spec.content,
      teammateContent: pick(spec.teammate),
      allyContent: pick(spec.ally),
      preCompute: (
        x: StatsObject,
        form: Form,
        debuffs: any[],
        weakness?: Element[],
        broken?: boolean,
        globalMod?: GlobalModifiers
      ) => {
        const base = _.cloneDeep(x)
        _.assign(base, _.cloneDeep(typeof spec.hits === 'function' ? spec.hits(form) : spec.hits))
        applyBuffs(spec.buffs, base, form, 'Self', debuffs)
        spec.self?.(base, form, { debuffs, weakness, broken, globalMod })
        return base
      },
      preComputeShared: (
        own: StatsObject,
        base: StatsObject,
        form: Form,
        aForm: Form,
        debuffs: any[],
        weakness?: Element[],
        broken?: boolean,
        globalMod?: GlobalModifiers
      ) => {
        applyBuffs(_.filter(spec.buffs, 'team'), base, form, name)
        spec.shared?.(base, form, aForm, { debuffs, weakness, broken, globalMod }, own)
        return base
      },
      postCompute: (
        base: StatsObject,
        form: Form,
        all: StatsObject[],
        allForm: Form[],
        debuffs: any[],
        weakness?: Element[],
        broken?: boolean,
        callbacks?: any[],
        globalMod?: GlobalModifiers
      ) => {
        spec.post?.(base, form, { debuffs, weakness, broken, globalMod }, all, allForm, callbacks)
        return base
      },
    }
  }
