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

/**
 * self: the owner, switched by the owner's form
 * team: the owner and all allies, switched by the owner's form
 * others: allies only, switched by the owner's form
 * ally: the owner or an ally, each switched by their own form
 */
export type Recipient = 'self' | 'team' | 'others' | 'ally'

export interface Buff {
  stat: StatsObjectKeysT
  name: string
  value: number | ((form: Form, target: StatsObject) => number)
  when: (form: Form, target: StatsObject) => unknown
  to?: Recipient // defaults to 'self'
  late?: boolean // applied in a callback, after every kit has set up the target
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

const buffsFor = (buffs: Buff[], ...to: Recipient[]) => _.filter(buffs, (b) => _.includes(to, b.to || 'self'))

const applyBuffs = (buffs: Buff[], target: StatsObject, form: Form, source: string, debuffs?: any[]) =>
  _.forEach(buffs, (buff) => {
    if (!buff.when(form, target)) return
    const push = (x: StatsObject) => {
      const value = typeof buff.value === 'function' ? buff.value(form, x) : buff.value
      x[buff.stat as string].push({ name: buff.name, source, value })
      return x
    }
    if (buff.late) target.CALLBACK.push(push)
    else push(target)
    if (buff.debuff && debuffs) addDebuff(debuffs, buff.debuff)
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
    logic: (ctx: KitContext) => KitSpec,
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
        globalMod?: GlobalModifiers,
      ) => {
        const base = _.cloneDeep(x)
        _.assign(base, _.cloneDeep(typeof spec.hits === 'function' ? spec.hits(form) : spec.hits))
        applyBuffs(buffsFor(spec.buffs, 'self', 'team', 'ally'), base, form, 'Self', debuffs)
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
        globalMod?: GlobalModifiers,
      ) => {
        applyBuffs(buffsFor(spec.buffs, 'team', 'others'), base, form, name)
        applyBuffs(buffsFor(spec.buffs, 'ally'), base, aForm, name)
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
        globalMod?: GlobalModifiers,
      ) => {
        spec.post?.(base, form, { debuffs, weakness, broken, globalMod }, all, allForm, callbacks)
        return base
      },
    }
  }
