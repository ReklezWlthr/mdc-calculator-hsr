/*
 * What casting does in a rotation: which teammate buffs and debuffs each ability switches on, and for each line, what
 * that leaves on or off. See section 10 of docs/specs/2026-12-27-rotation-design.md.
 */
import { TalentType } from '@src/domain/constant'
import { Rotation, RotationLine, SettingChanges } from '@src/domain/rotation'
import _ from 'lodash'
import { CAST_BY } from './castBy'
import { formKey, isTechniqueSetting, layers, resolveSettings, SettingSchema, storeSetting } from './settings'

const CYRENE = '1415'

export interface Modifier {
  cId: string // who casts it
  key: string // its form key
  group: TalentType
  /** `team`: the caster's form holds it. `one` and `all`: each ally's form does, and it goes to one of them or all. */
  to: 'team' | 'one' | 'all'
  target?: boolean // a selector of who has it
  needs?: string // the caster's form key for the enhanced ability that casts it
  not?: string[] // who it can never go to
  self?: boolean // the caster's own, listed as running out only on their lines
  heir?: string // an Ode: cast only when the Memosprite Skill is used on this ally
  lasting?: boolean // for the entire battle, so never listed as running out
  ally?: string // cast only with this character in the team
  full?: number // what a counter is at while on, if nothing else says
  element?: { off: string; on: string } // an element setting's values
}

const { BA, SKILL, ULT, SERVANT } = TalentType
const on = (cId: string, group: TalentType, ...keys: string[]): Modifier[] =>
  _.map(keys, (key) => ({ cId, key, group, to: 'team' }))
const one = (cId: string, group: TalentType, key: string): Modifier => ({ cId, key, group, to: 'one' })
const all = (cId: string, group: TalentType, key: string): Modifier => ({ cId, key, group, to: 'all' })
const aimed = (cId: string, group: TalentType, key: string): Modifier => ({
  cId,
  key,
  group,
  to: 'team',
  target: true,
})

const CHRYSOS_HEIRS = [
  '1402',
  '1403',
  '1404',
  '1405',
  '1406',
  '1407',
  '1408',
  '1409',
  '1410',
  '1412',
  '1413',
  '1414',
  '8007',
]

/** Cyrene's Ode to one of the Chrysos Heirs, from her teammate settings. */
const ode = (heir: string, key: string, more?: Partial<Modifier>): Modifier => ({
  ...on(CYRENE, SERVANT, key)[0],
  heir,
  ...more,
})
const lasting = { lasting: true }
const ODES = [
  ode('8007', 'cyrene_tb', lasting),
  ode('1402', 'cyrene_aglaea'),
  ode('1403', 'cyrene_tribbie', lasting),
  ode('1404', 'cyrene_mydei'),
  ode('1405', 'cyrene_anaxa'),
  ode('1406', 'cyrene_cipher', { ...lasting, element: { off: 'none', on: 'patron' } }),
  ode('1407', 'cyrene_cas', { ...lasting, full: 100 }), // all the overflow it can hold
  ode('1408', 'cyrene_phainon', lasting),
  ode('1410', 'cyrene_hysilens'),
  ode('1412', 'cyrene_cerydra', lasting),
  ode('1413', 'cyrene_evernight', lasting),
]
/** Heirs whose Ode runs out after one use. */
const ONE_TIME = _.map(_.reject(ODES, 'lasting'), 'heir')

/** A line that uses Demiurge's Memosprite Skill, itself or as a buff trigger. */
export const isOdeLine = (line: RotationLine) =>
  line.type === 'cast'
    ? line.effect === `${CYRENE}:kit:ode`
    : !line.type && line.character === CYRENE && line.group === SERVANT

/**
 * The ally such a line uses it on, or null for Minuet of Blooms and Plumes, the attack. A line that has not chosen
 * goes to the team's only Heir with a one-time Ode, if there is exactly one.
 */
export const odeTarget = (line: RotationLine, members: string[]): string | null => {
  if (!isOdeLine(line) || !_.includes(members, CYRENE)) return null
  const allies = _.without(members, CYRENE)
  if (line.target !== undefined && line.target !== null) return _.includes(allies, line.target) ? line.target : null
  const once = _.intersection(allies, ONE_TIME)
  return once.length === 1 ? once[0] : null
}

/** The caster's own states and buffs that an ability turns on. */
const own = (cId: string, group: TalentType, ...keys: string[]): Modifier[] =>
  _.map(on(cId, group, ...keys), (m) => ({ ...m, self: true }))

export const MODIFIERS: Modifier[] = _.flatten([
  own('1014', ULT, 'saber_eba'),
  own('1102', SKILL, 'seele_spd'),
  own('1107', ULT, 'clara_ult'),
  own('1109', ULT, 'hook_enhanced_skill'),
  own('1112', ULT, 'windfall'),
  own('1205', SKILL, 'hellscape'),
  own('1206', ULT, 'dawn_herald'),
  own('1209', ULT, 'yanqing_ult'),
  own('1221', ULT, 'yunli_block'),
  own('1224', ULT, 'h_march_ult'),
  own('1301', ULT, 'gall_ba'),
  own('1310', ULT, 'complete_combustion'),
  own('1314', ULT, 'jade_ult'),
  own('1315', SKILL, 'standoff'),
  own('1317', ULT, 'sealform'),
  own('1401', ULT, 'the_herta_skill', 'the_herta_ult'),
  own('1402', ULT, 'supreme_stance'),
  own('1406', SKILL, 'cipher_skill_weaken', 'cipher_skill_atk'),
  own('1407', ULT, 'dead_dragon'),
  on('1407', ULT, 'lost_netherland'),
  own('1408', ULT, 'phainon_transform'),
  on('1415', ULT, 'cyrene_ult'),
  on('1506', ULT, 'invincible_player'),
  own('1507', ULT, 'mblade_ult'),
  own('1509', SKILL, 'kings_acknowledgement'),
  [aimed('1511', SKILL, 'emanator_elation')],
  own('1513', ULT, 'aven_sp_skill'),
  own('8003', SKILL, 'pmc_skill'),
  [one('1001', SKILL, 'march_aggro')],
  on('1002', SKILL, 'dh_slow'),
  on('1004', SKILL, 'welt_skill'),
  on('1004', ULT, 'welt_ult'),
  on('1005', ULT, 'kafka_ult'),
  on('1006', SKILL, 'sw_implant', 'sw_skill'),
  on('1006', ULT, 'sw_ult'),
  on('1009', ULT, 'asta_ult'),
  [one('1101', SKILL, 'bronya_skill')],
  on('1101', ULT, 'bronya_ult'),
  on('1103', SKILL, 'serval_skill'),
  on('1106', ULT, 'exposed'),
  on('1108', ULT, 'sampo_ult'),
  on('1109', SKILL, 'hook_skill'),
  [one('1110', SKILL, 'survival_response')],
  on('1111', SKILL, 'luka_bleed'),
  on('1111', ULT, 'luka_ult'),
  on('1112', SKILL, 'debt'),
  [aimed('1202', SKILL, 'tingyun_skill'), one('1202', ULT, 'tingyun_ult')],
  on('1207', SKILL, 'bowstring'),
  on('1207', ULT, 'yukong_ult'),
  on('1208', SKILL, 'knowledge'),
  on('1210', SKILL, 'gui_burn'),
  [all('1215', SKILL, 'hanya_talent'), one('1215', ULT, 'hanya_ult')],
  on('1217', ULT, 'huohuo_ult'),
  on('1218', ULT, 'jq_ult'),
  on('1222', ULT, 'befog', 'lingsha_ult'),
  [aimed('1224', SKILL, 'march_master')],
  [aimed('1225', SKILL, 'foxian_prayer')],
  on('1225', SKILL, 'fugue_skill'),
  [{ ...on('1301', BA, 'gall_ba_debuff')[0], needs: 'gall_ba' }],
  on('1303', SKILL, 'overtone'),
  on('1303', ULT, 'ruan_ult'),
  [all('1304', SKILL, 'wager')],
  on('1304', ULT, 'aven_ult'),
  [one('1306', SKILL, 'sparkle_skill')],
  on('1306', ULT, 'cipher'),
  on('1307', SKILL, 'bs_skill'),
  on('1307', ULT, 'epiphany'),
  on('1309', SKILL, 'aria'),
  on('1309', ULT, 'concerto'),
  [{ ...on('1310', SKILL, 'ff_implant')[0], needs: 'complete_combustion' }],
  [one('1313', SKILL, 'sunday_skill'), aimed('1313', ULT, 'sunday_ult')],
  [aimed('1314', SKILL, 'debt_collector')],
  on('1315', ULT, 'boothill_implant'),
  on('1321', SKILL, 'dahlia_zone'),
  on('1321', ULT, 'wilt'),
  on('1403', SKILL, 'numinosity'),
  on('1403', ULT, 'tribbie_ult'),
  on('1405', ULT, 'sublimation'),
  on('1409', ULT, 'clear_skies'),
  on('1410', SKILL, 'hycilens_skill'),
  on('1410', ULT, 'hycilens_ult'),
  [aimed('1412', SKILL, 'military_merit')],
  on('1413', SKILL, 'evernight_skill'),
  on('1413', ULT, 'darkest_riddle'),
  [aimed('1414', SKILL, 'bondmate')],
  on('1415', SKILL, 'cyrene_skill'),
  // used on an ally who is not a Chrysos Heir; an Heir gets their own Ode
  [{ ...one('1415', SERVANT, 'cyrene_non_ch'), not: CHRYSOS_HEIRS }],
  ODES,
  // the kit grants this one whenever Demiurge uses the Memosprite Skill, on anyone or no one
  [{ ...on('1415', SERVANT, 'cyrene_dhpt')[0], ally: '1414' }],
  on('1502', SKILL, 'yao_skill'),
  on('1502', ULT, 'yao_ult'),
  on('1502', SERVANT, 'woe_whisper'),
  [aimed('1503', ULT, 'aesthetic_archetype'), all('1503', SERVANT, 'pearl_elation_add')],
  on('1504', SKILL, 'bait'),
  on('1507', ULT, 'balefire_bind'),
  on('1508', ULT, 'rin_ult'),
  on('1510', SKILL, 'nova_skill'),
  on('1514', SKILL, 'bite_mark'),
  on('1515', SKILL, 'astra_skill'),
  on('1515', ULT, 'astra_ult'),
  [aimed('1602', SKILL, 'first_mate')],
  on('1602', ULT, 'heartlorn_ult'),
  on('8003', SKILL, 'pmc_taunt'),
  on('8005', ULT, 'backup_dancer'),
  [one('8009', ULT, 'emc_ult')],
  [aimed('8011', SKILL, 'doomsday_harbinger')],
])

/** What each character's Technique has on as the battle starts. */
export const TECHNIQUE: Record<string, string[]> = {
  '1004': ['welt_ult'],
  '1005': ['kafka_ult'],
  '1111': ['luka_bleed'],
  '1207': ['bowstring'],
  '1208': ['knowledge'],
  '1215': ['hanya_talent'],
  '1222': ['befog'],
  '1225': ['fugue_skill'],
  '1303': ['overtone'],
  '1310': ['ff_implant'],
  '1315': ['boothill_implant'],
  '1321': ['dahlia_zone'],
  '1403': ['numinosity'],
  '1407': ['dead_dragon', 'lost_netherland'],
  '1412': ['military_merit'],
  '1413': ['evernight_skill'],
  '1414': ['bondmate'],
  '1415': ['cyrene_skill'],
  '1502': ['yao_skill'],
  '1503': ['aesthetic_archetype'],
  '1510': ['nova_skill'],
  '1515': ['astra_skill'],
  '1602': ['first_mate'],
}

/** What a trace has on as the battle starts, Technique or not. */
export const START: (Pick<Modifier, 'cId' | 'key'> & { trace: 'a2' | 'a4' })[] = [
  { cId: '1304', key: 'wager', trace: 'a4' },
  { cId: '1307', key: 'bs_skill', trace: 'a4' },
  { cId: '1410', key: 'hycilens_ult', trace: 'a2' },
]

/** Kept in Normal; only a Technique that was not used is written down. */
export const techniqueKey = (cId: string) => `t|${cId}`

export const modifierId = ({ cId, key }: Pick<Modifier, 'cId' | 'key'>) => `${cId}:${key}`

/**
 * Everyone with a Technique that changes something, whether it counts as used, and Normal with that turned around.
 * A Technique that goes to one ally, Sunday's, is left to the modifiers of whoever got it.
 */
export const techniques = (schema: SettingSchema, base: Rotation['base'], normal: SettingChanges) => {
  const { forms } = resolveSettings(schema, base, [normal])
  const given = _.flatMap(schema.contents, (contents) =>
    _.map(
      _.filter(contents, (content) => content.owner !== undefined),
      'id',
    ),
  )
  return _.compact(
    _.map(schema.team, (member, slot) => {
      if (!member?.cId) return null
      const own = _.filter(
        _.keys(schema.forms[slot]),
        (key) => isTechniqueSetting(schema.contents[slot]?.[key]) && !_.includes(given, key),
      )
      const starts = !!TECHNIQUE[member.cId]
      if (!starts && !own.length) return null
      const flag = techniqueKey(member.cId)
      const used =
        normal[flag] !== false && (!own.length || _.some(own, (key) => !!forms[slot][key] && forms[slot][key] !== '0'))
      const flipped = () => {
        const next = used && starts ? { ...normal, [flag]: false } : _.omit(normal, flag)
        _.forEach(own, (key) => {
          const toggle = schema.contents[slot][key].type === 'toggle'
          const value = toggle ? !used : used ? '0' : schema.forms[slot][key]
          _.forEach([false, true], (memo) => {
            if (memo && !(key in (schema.forms[slot].memo || {}))) return
            const stored = storeSetting(schema, slot, key, value, memo)
            next[stored.key] = stored.value
          })
        })
        return next
      }
      return { cId: member.cId, used, flipped }
    }),
  )
}

/** A buff a line casts, and on whom when it goes to one ally or has a target. */
export interface Cast {
  id: string
  text: string
  to: Modifier['to']
  target?: string // character ID
  targets: string[] // who the line can give it to, if it picks one
  fresh: boolean // it was not on before this line
  idle?: string // what the line does with nobody picked, if that is a choice
}

export interface LineCasts {
  layer: SettingChanges // what casts so far make of the governed settings, for above Normal
  cast: Cast[] // on this line
  on: { id: string; text: string }[] // governed buffs that are on, or ended here
}

export const castLayers = (
  schema: SettingSchema,
  rotation: Rotation,
  deals: (cId: string, group: TalentType) => boolean,
): LineCasts[] => {
  const members = _.compact(_.map(schema.team, 'cId'))
  const slotOf = (cId: string) => _.findIndex(schema.team, (member) => member?.cId === cId)
  const textOf = ({ cId, key, to }: Modifier) => {
    const slot = slotOf(cId)
    const holder = to === 'team' ? slot : _.findIndex(schema.contents, (contents, i) => i !== slot && !!contents[key])
    return schema.contents[holder]?.[key]?.text || key
  }
  const resolved = (line: RotationLine, cast: SettingChanges) =>
    resolveSettings(schema, rotation.base, layers({ ...rotation, normal: cast }, line.state, line)).forms

  /** Who a buff can go to: a selector lists its own choices. */
  const targetsOf = (m: Modifier) => {
    if (m.to === 'one') return _.without(members, m.cId, ...(m.not || []))
    const options = schema.contents[slotOf(m.cId)]?.[m.key]?.options
    return _.filter(members, (cId) => _.some(options, { value: String(slotOf(cId) + 1) }))
  }
  /** Whether the team can take it: a pre-buff kit, or a lower Eidolon, may not have the setting at all. */
  const exists = (m: Modifier) =>
    m.to === 'team'
      ? m.key in (schema.forms[slotOf(m.cId)] || {})
      : _.some(schema.forms, (form, i) => i !== slotOf(m.cId) && m.key in form)
  /** The buffs a line's ability casts, if the line is one that uses an ability. */
  const usedBy = (line: RotationLine) => {
    const trigger = line.type === 'cast' && isOdeLine(line)
    if (!trigger && (line.type || !(line.count > 0))) return []
    const cId = trigger ? CYRENE : line.character
    const group = trigger ? SERVANT : line.group
    if (!_.includes(members, cId)) return []
    const target = odeTarget(line, members)
    return _.filter(
      MODIFIERS,
      (m) =>
        m.cId === cId &&
        m.group === group &&
        exists(m) &&
        (!m.heir || m.heir === target) &&
        (!m.ally || _.includes(members, m.ally)) &&
        // a buff on one ally that no one here can take is not cast
        (m.to !== 'one' || (isOdeLine(line) ? _.includes(targetsOf(m), target) : !!targetsOf(m).length)),
    )
  }
  const everUsed = _.flatMap(rotation.lines, usedBy)
  /** `needs` is the state an enhanced ability is used from: it has to be on, as casts have it by that line. */
  const abilityCasts = (line: RotationLine, cast: SettingChanges) => {
    const list = usedBy(line)
    if (!_.some(list, 'needs')) return list
    const forms = resolved(line, cast)
    return _.filter(list, (m) => !m.needs || !!forms[slotOf(m.cId)]?.[m.needs])
  }
  const normalTarget = (m: Modifier): string => {
    const stored = rotation.normal[formKey(m.cId, false, m.key)]
    if (stored !== undefined) return stored?.target || null
    const value = +schema.forms[slotOf(m.cId)]?.[m.key]
    return schema.team[value - 1]?.cId || null
  }
  // a line that cannot yet tell whether its enhanced ability is on counts if anything in the rotation turns it on
  const governed: Modifier[] = _.uniqBy<Modifier>(
    _.flatMap(rotation.lines, (line) =>
      _.filter(usedBy(line), (m) => {
        if (!m.needs || _.some(everUsed, { cId: m.cId, key: m.needs })) return true
        return !!resolved(line, rotation.normal)[slotOf(m.cId)]?.[m.needs]
      }),
    ),
    modifierId,
  )

  // who has each buff that is on: nobody named for one that reaches everyone or keeps the target set for it
  const active = new Map<string, string[]>()
  _.forEach(governed, (m) => {
    const used = rotation.normal[techniqueKey(m.cId)] !== false
    const trace = _.find(START, { cId: m.cId, key: m.key })?.trace
    const traced = !!trace && !!schema.team[slotOf(m.cId)]?.major_traces?.[trace]
    if (traced || (used && _.includes(TECHNIQUE[m.cId], m.key))) active.set(modifierId(m), [])
  })

  /** The settings as the buffs on right now have them. */
  const layerOf = () => {
    const layer: SettingChanges = {}
    _.forEach(governed, (m) => {
      const holders = active.get(modifierId(m))
      const caster = slotOf(m.cId)
      const write = (slot: number, value: any) => {
        const cId = schema.team[slot].cId
        if (m.key in (schema.forms[slot] || {})) layer[formKey(cId, false, m.key)] = value
        if (m.key in (schema.forms[slot]?.memo || {})) layer[formKey(cId, true, m.key)] = value
      }
      if (m.to !== 'team')
        return _.forEach(schema.team, (member, slot) => {
          if (!member?.cId || slot === caster) return
          write(slot, !!holders && (m.to === 'all' || _.includes(holders, member.cId)))
        })
      const content = schema.contents[caster]?.[m.key]
      if (content?.type === 'toggle') return write(caster, !!holders)
      // a counter is at its lowest while off, and back at what Normal or the kit has while on
      if (m.element) {
        const set = rotation.normal[formKey(m.cId, false, m.key)]
        return write(caster, !holders ? m.element.off : set && set !== m.element.off ? set : m.element.on)
      }
      if (content?.type === 'number') {
        const min = content.min || 0
        const set = +rotation.normal[formKey(m.cId, false, m.key)]
        const kit = +schema.forms[caster][m.key]
        return write(caster, !holders ? min : set > min ? set : kit > min ? kit : m.full || min + 1)
      }
      // on, a selector or an element keeps its choice unless a line has picked one
      if (!holders) write(caster, m.key === 'sw_implant' ? '' : '0')
      else if (holders.length) write(caster, { target: holders[0], memo: false })
    })
    return layer
  }

  return _.map(rotation.lines, (line, at) => {
    const ended = _.filter(line.ended, (id) => active.has(id))
    const before = new Set(active.keys())
    _.forEach(ended, (id) => active.delete(id))

    // a buff trigger line switches on what the ability behind its buff casts
    const effect = line.type === 'cast' ? line.effect?.split(':')[0] : null
    const isOde = isOdeLine(line)
    const picked = odeTarget(line, members)
    const lineCasts = isOde
      ? usedBy(line)
      : effect
        ? _.filter(governed, (m) => m.cId === effect && _.includes(CAST_BY[line.effect], m.group))
        : abilityCasts(line, { ...rotation.normal, ...layerOf() })
    const actor = effect || line.character
    // who attacks next, passing over a support's line that does no damage
    const next = _.find(
      _.drop(rotation.lines, at + 1),
      (item) =>
        !item.type &&
        item.character !== actor &&
        _.includes(members, item.character) &&
        // Demiurge does not attack on a line that uses an Ode
        !odeTarget(item, members) &&
        deals(item.character, item.group),
    )?.character

    const cast: Cast[] = _.map(lineCasts, (m) => {
      const id = modifierId(m)
      // a selector can also be a plain toggle, as Foxian Prayer is at E6, with no one to pick
      const options = m.to === 'one' || m.target ? targetsOf(m) : []
      const aim = !!options.length
      const wanted = isOde ? picked : line.target
      const chosen = wanted && _.includes(options, wanted) ? wanted : null
      // a buff on one ally goes to whoever attacks next, and to nobody if they cannot take it
      const attacker = next ? (_.includes(options, next) ? next : null) : options[0]
      const target = !aim ? null : chosen || (m.to === 'one' ? attacker : null)
      // a selector the line has not aimed still shows where Normal points it
      const shown = target || (aim ? normalTarget(m) : null)
      const holders = active.get(id) || []
      active.set(id, m.to === 'one' ? _.uniq([...holders, ..._.compact([target])]) : _.compact([target]))
      const fresh = !before.has(id) || _.includes(ended, id)
      // whom the Memosprite Skill is used on is picked once, for all it gives
      return { id, text: textOf(m), to: m.to, target: shown, targets: isOde ? [] : options, fresh }
    })
    const allies = _.without(members, CYRENE)
    if (isOde && _.includes(members, CYRENE) && allies.length)
      cast.push({
        id: `${CYRENE}:ode`,
        text: 'Memosprite Skill',
        to: 'one',
        target: picked,
        targets: allies,
        fresh: false,
        idle: line.type === 'cast' ? 'Nobody' : 'Minuet (no target)',
      })

    const layer = layerOf()

    return {
      layer,
      cast,
      // what was on as the line began, which is all it can mark as ended
      on: _.map(
        _.filter(governed, (m) => before.has(modifierId(m)) && !m.lasting && (!m.self || m.cId === line.character)),
        (m) => ({ id: modifierId(m), text: textOf(m) }),
      ),
    }
  })
}
