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
import { effect, EffectMeta, THRESHOLD_WEIGHT } from '@src/domain/stats'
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
 * slot: only the character (and summon) in the team slot picked by form[slot], values 1 to 4
 */
export type Recipient = 'self' | 'team' | 'others' | 'ally' | 'slot'

/** A value read from the form, the recipient and the battle. */
type Read<T> = (form: Form, target: StatsObject, battle: Battle) => T

interface Targeting {
  when: Read<unknown>
  to?: Recipient // defaults to 'self'
  slot?: string // the form key holding the slot, for to: 'slot'
  /**
   * When the buff is applied. Leave out to apply it while the team is being set up.
   * post: in the owner's postCompute, before any callback
   * late: in the target's callbacks
   * convert: in the owner's callbacks, as a listed entry that reads calculated stats. Needs `id` and `kind`.
   * final: after every character's and every global callback, so it sees all of their buffs
   */
  at?: 'post' | 'late' | 'final' | 'convert'
  id?: string // for at: 'convert', the last part of the entry's ID
  kind?: EffectMeta['kind'] // for at: 'convert'
}

/** A number, or the full breakdown entry shown in the stat tooltip. */
// converted: the part of value that is a percentage of the caster's stat
type Amount =
  number | { value: number; converted?: number; base?: number | string; multiplier?: number; flat?: number | string }

/** A stat as a conversion reads it: percent-of-caster parts of other conversions never feed one. */
export const unconverted = (x: StatsObject, stat: StatsObjectKeysT) =>
  x.getValue(stat as string) - _.sumBy(x[stat as string] as any[], (entry) => entry.converted || 0)

export interface StatBuff extends Targeting {
  stat: StatsObjectKeysT
  name: string
  // owner (the kit owner's stats) is only passed to buffs with `at`. A buff that converts an owner
  // stat should write to its X_ stat, or it feeds back into what later characters read.
  value?: number | ((form: Form, target: StatsObject, battle: Battle, owner?: StatsObject) => Amount) // markers have none
  debuff?: DebuffTypes // counted once, by the owner; cannot be combined with `at`
  // With `at: 'post'` on an owner stat that later callbacks still change: applied at post so relic checks
  // see it, then recalculated once those changes are in.
  refresh?: boolean
  // With `at: 'post'`: a conversion that keeps following the owner's stat. It is recalculated once every
  // postCompute has run, so it counts what other kits add at post, whatever their slot.
  aura?: boolean
}

/** Sets a field instead of adding a stat entry. */
export interface FlagBuff extends Targeting {
  flag: keyof StatsObject
  set?: unknown // a value or a Read; defaults to true
  debuff?: DebuffTypes
}

/** Adds to a numeric field that has no tooltip, such as MAX_SP. */
export interface AddBuff extends Targeting {
  add: keyof StatsObject
  amount: number | ((form: Form) => number)
  debuff?: DebuffTypes
}

/** Adds a weakness to the enemy. */
export interface ImplantBuff extends Targeting {
  implant: Element | Read<Element | Element[]>
  debuff?: DebuffTypes
}

/** Only counts a debuff. */
export interface DebuffBuff extends Targeting {
  debuff: DebuffTypes
}

export type Buff = StatBuff | FlagBuff | AddBuff | ImplantBuff | DebuffBuff

export interface Battle {
  debuffs?: any[] // only passed to buffs with `at`, once every kit has registered its own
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

type Parts = IScaling['value']

/**
 * A damage row of the kit's element. `scaling` is a number on the kit's stat, or the full list of parts
 * (empty for Break rows). Pass 0 toughness for rows that deal none.
 */
export const hitsFor =
  (element: Element, stat: Stats = Stats.ATK) =>
  (
    type: TalentType,
    name: string,
    scaling: number | Parts,
    toughness = 0,
    extra: Partial<IScaling> = {},
  ): IScaling => ({
    name,
    value: Array.isArray(scaling) ? scaling : [{ scaling, multiplier: stat }],
    element,
    property: TalentProperty.NORMAL,
    type,
    ...(toughness ? { break: toughness } : {}),
    ...extra,
  })

const support =
  (kind: TalentProperty.HEAL | TalentProperty.SHIELD) =>
  (name: string, value: Parts, extra: Partial<IScaling> = {}): IScaling => ({
    name,
    value,
    element: kind,
    property: kind,
    type: TalentType.NONE,
    ...extra,
  })

export const heal = support(TalentProperty.HEAL)
export const shield = support(TalentProperty.SHIELD)

const buffsFor = (buffs: Buff[], ...to: Recipient[]) => _.filter(buffs, (b) => _.includes(to, b.to || 'self'))

interface Apply {
  target: StatsObject
  form: Form
  source: string
  team: ITeamChar[]
  index: number // the owner's slot
  battle: Battle // without debuff counts, which depend on slot order during set-up
  debuffs?: any[] // where to count debuffs, on the owner's pass
}

// `key` marks entries that are recalculated later
const statEntry = (
  buff: StatBuff,
  x: StatsObject,
  form: Form,
  source: string,
  battle: Battle,
  owner?: StatsObject,
  key?: string,
) => {
  const value = typeof buff.value === 'function' ? buff.value(form, x, battle, owner) : buff.value
  return { name: buff.name, source, ...(typeof value === 'object' ? value : { value }), ...(key ? { key } : {}) }
}

const pushBuff = (buff: Buff, x: StatsObject, form: Form, source: string, battle: Battle, owner?: StatsObject) => {
  if ('flag' in buff)
    (x as any)[buff.flag] = typeof buff.set === 'function' ? buff.set(form, x, battle) : (buff.set ?? true)
  else if ('add' in buff) (x as any)[buff.add] += typeof buff.amount === 'function' ? buff.amount(form) : buff.amount
  else if ('implant' in buff) {
    const implant = typeof buff.implant === 'function' ? buff.implant(form, x, battle) : buff.implant
    // an element the enemy is already weak to must not count twice
    _.forEach(_.castArray(implant), (element) => {
      if (element && element !== Element.NONE && !_.includes(battle.weakness, element)) battle.weakness.push(element)
    })
  } else if ('stat' in buff) x[buff.stat as string].push(statEntry(buff, x, form, source, battle, owner))
  return x
}

const applyBuffs = (buffs: Buff[], { target, form, source, team, index, battle, debuffs }: Apply) =>
  _.forEach(buffs, (buff) => {
    if (buff.at === 'post' || buff.at === 'final' || buff.at === 'convert') return // see deliver
    if (buff.to === 'slot' && +form[buff.slot] - 1 !== _.findIndex(team, (m) => m?.cId === target.ID)) return
    if (!buff.at && !buff.when(form, target, battle)) return

    if (buff.at === 'late')
      target.CALLBACK.push((x, active, weakness, all, _inBattle, globalMod) => {
        const now = { ...battle, debuffs: active, weakness, globalMod: globalMod || battle.globalMod }
        return buff.when(form, x as any, now) ? pushBuff(buff, x as any, form, source, now, all?.[index] as any) : x
      })
    else pushBuff(buff, target, form, source, battle)
    if ('debuff' in buff && buff.debuff && debuffs) addDebuff(debuffs, buff.debuff)
  })

interface Delivery {
  all: StatsObject[]
  form: Form // the owner's
  allForm: Form[]
  name: string
  index: number
  battle: Battle
}

const refreshKey = (name: string, buff: Buff) => `${name}:${(buff as StatBuff).stat}:${(buff as StatBuff).name}`

/** Every unit a buff applies to, summons included, with the form whose switches control it. */
const recipients = (buff: Buff, { all, form, allForm, name, index, battle }: Delivery) =>
  _.flatMap(all, (unit, i) => {
    const isOwner = i === index
    const to = buff.to || 'self'
    if ((to === 'others' && isOwner) || (to === 'self' && !isOwner)) return []
    if (to === 'slot' && +form[buff.slot] - 1 !== i) return []
    return _.compact(
      _.map([unit, unit?.SUMMON_STATS as StatsObject], (target, isSummon) => {
        if (!target || (to === 'self' && isSummon)) return null
        const switches = to === 'ally' && !isOwner ? (isSummon ? allForm[i]?.memo : allForm[i]) : form
        if (!switches || !buff.when(switches, target, battle)) return null
        return { target, form: switches, source: isOwner ? 'Self' : name }
      }),
    )
  })

/**
 * Buffs applied from postCompute reach every recipient at once. All amounts of a buff are worked out before
 * any is applied, so an owner who receives their own buff does not raise it for the slots after them.
 */
const deliver = (buffs: Buff[], delivery: Delivery) =>
  _.forEach(buffs, (buff) => {
    const { all, index, battle, name } = delivery
    const units = recipients(buff, delivery)
    if (!('stat' in buff)) return _.forEach(units, (u) => pushBuff(buff, u.target, u.form, u.source, battle))
    const key = buff.refresh || buff.aura ? refreshKey(name, buff) : undefined
    const entries = _.map(units, (u) => statEntry(buff, u.target, u.form, u.source, battle, all[index], key))
    _.forEach(units, (u, i) => u.target[buff.stat as string].push(entries[i]))
  })

/** Recalculates `refresh` entries where they stand, so an entry something removed stays removed. */
const refresh = (buffs: StatBuff[], delivery: Delivery) => {
  const { all, index, battle, name } = delivery
  const units = _.compact(_.flatMap(all, (unit) => [unit, unit?.SUMMON_STATS as StatsObject]))
  const found = _.map(buffs, (buff) =>
    _.flatMap(units, (target) =>
      _.map(_.filter(target[buff.stat as string], { key: refreshKey(name, buff) }), (entry: any) => ({
        target,
        entry,
      })),
    ),
  )
  // cleared first, so no amount is built on an earlier one
  _.forEach(found, (list) =>
    _.forEach(list, ({ entry }) => Object.assign(entry, { value: 0 }, entry.converted ? { converted: 0 } : {})),
  )
  _.forEach(buffs, (buff, i) => {
    const next = _.map(found[i], ({ target, entry }) =>
      statEntry(buff, target, delivery.form, entry.source, battle, all[index], entry.key),
    )
    _.forEach(found[i], ({ entry }, j) => Object.assign(entry, next[j]))
  })
}

// Above every other stat callback. Only Pearl's heal (99999) runs later.
export const FINAL_WEIGHT = 10000
// A global callback, so it runs after every per-character one, and before the team-wide casts at 99 and up.
const REFRESH_WEIGHT = 4

interface KitSpec {
  content: IContent[]
  teammate?: string[]
  ally?: (string | IContent)[] // an object replaces the toggle allies see
  hits: Hits | ((form: Form, battle: Battle) => Hits)
  buffs: Buff[]
  // escape hatches for callbacks, summons and ally-targeted effects
  self?: (base: StatsObject, form: Form, battle: Battle) => void
  // form belongs to the giver, aForm to the ally receiving the effect
  shared?: (base: StatsObject, form: Form, aForm: Form, battle: Battle, own: StatsObject) => void
  post?: (base: StatsObject, form: Form, battle: Battle, team: StatsObject[], allForm: Form[], callbacks: any[]) => void
}

type Hits = Partial<StatsObject> // the *_SCALING lists

export const defineKit =
  (
    id: string,
    name: string,
    upgrades: (c: number) => Partial<ITalentLevel>,
    text: (level: ITalentLevel, ctx: { c: number; a: Traces; exToggled?: boolean }) => ITalent,
    logic: (ctx: KitContext) => KitSpec,
  ) =>
  (c: number, a: Traces, t: ITalentLevel, team: ITeamChar[], exToggled?: boolean) => {
    const upgrade = upgrades(c) as ITalentLevel
    const level = _.mapValues(t, (v, k) => v + (upgrade[k] || 0)) as unknown as ITalentLevel
    const talents = text(level, { c, a, exToggled })
    const index = _.findIndex(team, (member) => member?.cId === id)
    const spec = logic({ c, a, level, talents, team, index, exToggled })
    // debuffs are counted while the team is being set up, which is over by the time `at` buffs run
    if (_.some(spec.buffs, (b) => b.at && 'debuff' in b && b.debuff))
      throw new Error(`${name}: a buff cannot have both \`at\` and \`debuff\``)
    if (_.some(spec.buffs, (b) => _.includes(['others', 'slot'], b.to) && 'debuff' in b && b.debuff))
      throw new Error(`${name}: a debuff must be 'self', 'team' or 'ally' to be counted`)
    if (_.some(spec.buffs, (b) => b.at && 'implant' in b)) throw new Error(`${name}: an implant cannot have \`at\``)
    if (_.some(spec.buffs, (b) => 'refresh' in b && b.refresh && b.at !== 'post'))
      throw new Error(`${name}: only an \`at: 'post'\` buff can be refreshed`)
    if (_.some(spec.buffs, (b) => 'aura' in b && b.aura && b.at !== 'post'))
      throw new Error(`${name}: an aura must be \`at: 'post'\``)
    // only entries that stay on their owner can be listed this way for now
    if (
      _.some(
        spec.buffs,
        (b) => b.at === 'convert' && (!b.id || !b.kind || !('stat' in b) || (b.to || 'self') !== 'self'),
      )
    )
      throw new Error(`${name}: an \`at: 'convert'\` buff must be a 'self' stat buff with an \`id\` and a \`kind\``)
    // one row per kit for each stage, named after its first buff
    const listed = (buff: Buff, weight: number) => {
      const stat = (buff as StatBuff).name
      return { id: `${id}:kit:${_.snakeCase(stat)}`, label: `${name}: ${stat}`, kind: 'snapshot' as const, weight }
    }
    const pick = (ids: (string | IContent)[] = []) =>
      ids.map((key) => (typeof key === 'string' ? findContentById(spec.content, key) : key))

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
        const battle = { debuffs, weakness, broken, globalMod }
        const setUp = { weakness, broken, globalMod }
        _.assign(base, _.cloneDeep(typeof spec.hits === 'function' ? spec.hits(form, battle) : spec.hits))
        const own = buffsFor(spec.buffs, 'self', 'team', 'ally', 'slot')
        applyBuffs(own, { target: base, form, source: 'Self', team, index, battle: setUp, debuffs })
        spec.self?.(base, form, battle)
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
        const given = { target: base, source: name, team, index, battle: { weakness, broken, globalMod } }
        applyBuffs(buffsFor(spec.buffs, 'team', 'others', 'slot'), { ...given, form })
        applyBuffs(buffsFor(spec.buffs, 'ally'), { ...given, form: aForm })
        spec.shared?.(base, form, aForm, { debuffs, weakness, broken, globalMod }, own)
        return base
      },
      // runs once for the team, after every kit's postCompute
      settle: (
        all: StatsObject[],
        form: Form,
        allForm: Form[],
        weakness?: Element[],
        broken?: boolean,
        globalMod?: GlobalModifiers,
      ) => {
        const auras = _.filter(spec.buffs, { aura: true }) as StatBuff[]
        if (auras.length) refresh(auras, { all, form, allForm, name, index, battle: { weakness, broken, globalMod } })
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
        // postCompute runs a second time for the owner's memosprite, which deliver already covers
        if (!base.SUMMON_ID) {
          const delivery = { form, allForm, name, index }
          const now = { debuffs, weakness, broken, globalMod }
          const post = _.filter(spec.buffs, { at: 'post' })
          deliver(post, { ...delivery, all, battle: now })
          const late = _.filter(post, { refresh: true }) as StatBuff[]
          if (late.length)
            callbacks.push(
              effect(listed(late[0], REFRESH_WEIGHT), (_x, active, weak, team) => {
                refresh(late, { ...delivery, all: team as any, battle: { ...now, debuffs: active, weakness: weak } })
                return team
              }),
            )
          _.forEach(_.filter(spec.buffs, { at: 'convert' }) as StatBuff[], (buff) => {
            const meta = { id: `${id}:kit:${buff.id}`, label: `${name}: ${buff.name}`, kind: buff.kind }
            base.CALLBACK.push(
              effect({ ...meta, weight: THRESHOLD_WEIGHT }, (x, active, weak, team) => {
                const battle = { ...now, debuffs: active, weakness: weak }
                deliver([buff], { ...delivery, all: team as any, battle })
                return x
              }),
            )
          })
          const final = _.filter(spec.buffs, { at: 'final' })
          if (final.length)
            callbacks.push(
              effect(listed(final[0], FINAL_WEIGHT), (_x, active, weak, team) => {
                deliver(final, { ...delivery, all: team as any, battle: { ...now, debuffs: active, weakness: weak } })
                return team
              }),
            )
        }
        spec.post?.(base, form, { debuffs, weakness, broken, globalMod }, all, allForm, callbacks)
        return base
      },
    }
  }
