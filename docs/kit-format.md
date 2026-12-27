# Character kit format

How a kit is written with `defineKit` (`src/data/lib/stats/conditionals/kit.ts`). Update this file whenever a rule changes.

## Files

| File | Holds |
|---|---|
| `conditionals/characters/<Name>.ts` | Logic: toggles, damage rows, buffs, escape hatches |
| `conditionals/characters/text/<Name>.ts` | `<name>Text(level, { c, a, exToggled }): ITalent`: titles, descriptions, scaling values |
| `conditionals/conditionals.ts` | Registers the kit under its character ID |
| `conditionals/conditionals_base.ts` | Registers `<Name>_B` kits, the pre-buff version of a character |

Every kit uses `defineKit`.

## Template

```ts
import { DebuffTypes, Element, Stats, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { exampleText } from './text/Example'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '0000', // character ID
  'Example', // source name allies see in stat tooltips
  (c) => ({ basic: c >= 3 ? 1 : 0, skill: c >= 3 ? 2 : 0, ult: c >= 5 ? 2 : 0, talent: c >= 5 ? 2 : 0 }),
  exampleText,
  ({ c, talents }) => ({
    content: [{ type: 'toggle', id: 'example_ult', text: `Ultimate`, ...talents.ult, show: true, default: true }],
    teammate: ['example_ult'],
    hits: {
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
    },
    buffs: [
      {
        stat: StatsObjectKeys.DEF_REDUCTION,
        name: 'Ultimate',
        value: percent(talents.ult, 1),
        when: (f) => f.example_ult,
        to: 'team',
        debuff: DebuffTypes.DEF_RED,
      },
      { stat: Stats.P_ATK, name: 'Eidolon 2', value: 0.2, when: () => c >= 2 },
    ],
  }),
)
```

The logic function receives `{ c, a, level, talents, team, index, exToggled }`. `level` already includes the Eidolon upgrades.

## Toggles

| List | Who sees the toggle | Accepts |
|---|---|---|
| `content` | The kit owner | Toggle definitions |
| `teammate` | Another member's screen, as the owner's team-wide toggles | IDs from `content`, or a toggle definition |
| `ally` | Another member's screen, to switch on an effect that targets that member | IDs from `content`, or a replacement object |

## Technique damage

Technique hits are worked out a second time with every toggle and stack switched off, except the IDs listed in `src/core/engine/battleStart.ts`. A new toggle that is active as the battle starts must be added there, or Technique damage reads low. Buffs without a toggle always count, so give an effect that needs a combat state a toggle in its `when`. The rules are in [the design](specs/2026-12-28-technique-battle-start.md).

## Buffs

Anything that can be declared goes in `buffs` or `hits`. Use a hatch only for what the tables below cannot express.

| Kind | Shape | Does |
|---|---|---|
| Stat | `{ stat, name, value, when }` | Adds a tooltip entry. Marker stats such as `ADD_DEBUFF` omit `value` |
| Flag | `{ flag, set?, when }` | Sets a field. `set` is a value or a function, default `true` |
| Add | `{ add, amount, when }` | Adds to a field with no tooltip, such as `MAX_SP`. `amount` is a number or `(form) => number` |
| Implant | `{ implant, when }` | Adds a weakness. An element or a function returning one. Elements the enemy is already weak to are skipped |
| Debuff only | `{ debuff, when }` | Counts a debuff |

`when` is `(form, target, battle)`. `value` is `(form, target, battle, owner)`, or a number. `battle` is `{ broken, weakness, globalMod, debuffs }`. `debuffs` and `owner` are passed only with `at`.

### `to`: who receives it

| `to` | Receives | Switched by |
|---|---|---|
| `self` (default) | Owner | Owner's form |
| `team` | Owner and allies | Owner's form |
| `others` | Allies only | Owner's form |
| `ally` | Owner or ally | Each recipient's own form |
| `slot` | The team slot chosen in `form[slot]` (1 to 4), memosprite included | Owner's form |
| `memo` | The owner's memosprite only | Owner's form |

**Memosprites follow the description's wording.** "Ally target" and "all allies" include memosprites. "Ally character" does not: add `!x.SUMMON_ID` to `when`, as in `when: (f, x) => f.toggle && !x.SUMMON_ID`. This applies to `to: 'slot'` too, which otherwise includes the picked character's memosprite.

`MEMO_SKILL_SCALING` and `MEMO_TALENT_SCALING` also hold Elation Skill rows and some characters' own attacks. To leave out memosprite damage, filter rows by the `SERVANT` type or property, not by list.

Without `at`, a buff never reaches the owner's own memosprite on its own. Add `memo: true` to include it, or use `to: 'memo'`. Set `from: 'Name'` when the memosprite grants the buff: everyone else sees that name, and the memosprite sees `Self`. `memo` and `from` cannot be combined with `at`, which already reaches the memosprite.

A `slot` buff with no slot picked can land on an empty team slot. Also check the pick in `when`.

### `at`: when it applies

| `at` | Runs | Use it for |
|---|---|---|
| omitted | While the team is set up | Flat buffs and debuffs |
| `post` | Owner's `postCompute`, before any callback | Effects that depend on the owner's set-up stats |
| `convert` | The owner's callbacks, as an effect. Needs a `stat`, an `id`, a `kind`, a `label` and, unless it is a threshold, a `weight` | Conversions and thresholds that read a calculated stat (Lynx's Skill, Gepard A6) |
| `late` | The target's callbacks | Conditions such as "enemy is debuffed" |
| `final` | After all other stat callbacks | Conversions of a stat that others raise late |

Each buff at `post`, `convert` or `final` works out every recipient's amount before applying any, so an owner who receives their own buff does not raise it for later slots.

Buffs at `convert` that share an `id` are one entry. They apply in the order written, and the first one gives the `label`, `source`, `kind` and `weight`. A threshold without a `weight` uses `THRESHOLD_WEIGHT`.

`at: 'final'` buffs are listed too and need a `label`. See `label` and `source` in the entry fields below.

### Threshold, aura or snapshot

| Kind | Meaning | In the Buff Order list |
|---|---|---|
| `threshold` | A passive or set bonus that is on once unlocked, with nothing to activate. Always live | No |
| `aura` | Live while a skill or state is active. Starts at its place, then keeps updating | Yes |
| `snapshot` | Calculated once, at its place. Also use it for a bonus triggered by an event that then lasts some turns | Yes |

A conversion is either a snapshot or an aura. Only a same-type chain (ATK into ATK, Break Effect into Break Effect) is a loop: the percent-of-caster part of a same-type conversion never feeds another conversion of that type. Flat parts and percent-of-base buffs do. A cross-type conversion (HP into ATK) gives an ordinary buff, and reads everything. Thresholds count everything.

For a same-type conversion, where the stat has an `X_` version, write the percent-of-caster part there, and write any flat part to the plain stat as a second entry. At `final`, list the percent buff first, so the caster is read before the flat part reaches them. Write cross-type output to the plain stat. Where it has none, such as Break Effect, return it as `converted` with the value, and read the stat with `unconverted(x, stat)`.

A snapshot is calculated once, at its place in the queue. An aura (`kind: 'aura'`) is cast at its place, then recalculated, so it also counts buffs its owner gets later. A snapshot cast in between keeps what it read and is not rerun. Harmony Trailblazer's E4 and Fu Xuan's Max HP are auras.

Rule of thumb for the type, read from the ability text:

| Type | Typical wording |
|---|---|
| Aura: recalculated whenever stats update | "While on the field", "While in the state", "While the Zone is active" |
| Snapshot: calculated once when applied | "When entering combat", "When using Skill or Ultimate" |

"When" and "while" are the clearest signs. A turn limit says nothing, because some states have one too. For text with neither word, ask.

A bonus worked out once when the battle starts, is none of the three: register it with `ordered(999, ...)` and no `effect()`, and read `getStartHP()` for "when battle starts" (Mydei A6) or `getOFCSpd()` for "before entering battle" (Poet of Mourning Collapse). Name a Technique's Max HP buff `Technique`, so `getStartHP()` counts it.

A bonus that stays on its owner is a `threshold` when nothing has to be active, and an `aura` when it needs a state (Aglaea's Supreme Stance).

### Rules

| Rule | Reason |
|---|---|
| Name stats with `Stats.X` or `StatsObjectKeys.X`, never a quoted string | A typo fails the type check |
| `debuff` cannot be combined with `at` | Debuffs are counted during set-up. `defineKit` throws |
| `debuff` needs `to` of `self`, `team` or `ally` | Only the owner's pass counts it. `defineKit` throws |
| A same-type conversion writes to the `X_` stat; a cross-type one to the plain stat | Same-type chains are loops, cross-type ones are not |
| A CRIT DMG conversion reads every non-`X_CRIT_DMG` source, including late ones | Use `at: 'final'` |
| Read numbers with `percent(talents.x, i)` for percentages and `flat(talents.x, i)` for heals and shields | Level and curve then cannot disagree with the description |
| `source` is set by the helper: `Self` for the owner, the kit name for others | Do not set it by hand. Use `from` for a memosprite's buff |

## Conversions and thresholds in hand-written code

A callback that reads a calculated stat and grants something is registered with `effect()` from `src/domain/stats.ts`, so it can be kept live or reordered:

```ts
base.CALLBACK.push(effect({ id: '1104:kit:a2', label: 'ATK from DEF', source: 'Ascension 6 Passive', kind: 'threshold' }, (x) => x))
```

| Field | Rule |
|---|---|
| `id` | `<owner character ID>:<kit, relic or lc>:<key>`. Stored with the user's order, so never change it. Team and ally effects use the giver's ID |
| `kind` | `snapshot`, `aura` or `threshold` |
| `weight` | Optional, replaces `ordered()` |
| `label` | What the entry adds, without the character's name: "ATK and Healing from Break Effect". Name every stat it derives, and any flat amount another entry can read |
| `source` | The abilities it comes from, by their `trace` names: "Skill, Eidolon 4". Relics and Light Cones leave it out. Buff entries default to the buff's `name` |
| `rows` | Optional. Order of the damage rows where it differs from `weight` |
| `cross` | Optional. Reads a teammate's stats |

## Order of stat callbacks

`runQueue` (`src/core/engine/effectQueue.ts`) runs three stages.

| Stage | Holds | Order |
|---|---|---|
| Set-up | Callbacks without an effect ID: fixed grants and `late` buffs | Slot order. They read no calculated stat |
| Conversions and thresholds | Everything registered with `effect()` | Snapshots and auras in order: the early band (`weight` at or below `EARLY_WEIGHT`, -10), then the rest. In each, effects that only read their owner, then team-wide ones; character effects before memosprite ones; then `weight`, then team order: slot 1 casts first |
| Output | Damage rows, and checks that only grant a buff: `output(callback)`, `output(effect(...))` and `deferRows(...)` | Each slot, then team-wide ones, each by `rows`, falling back to `weight`. Give `rows` to an entry whose stat weight changes, so its rows stay where they were |

- **A check that only grants a buff** (DMG%, DEF ignore, Outgoing Healing) goes to the output stage, `output(effect(...))`, so it reads final stats. Only an entry that grants a stat has a place in the middle stage.
- **A fixed grant never sits inside a weighted effect.** Stat checks run before it and miss it. Push it from a callback without an ID.
- **A callback that changes stats and builds rows** wraps the row part in `deferRows(() => ...)`. Rows that copy other rows need every row to exist.
- **Team order decides what a snapshot sees.** It counts the flat buffs cast before it.
- **Thresholds and auras are worked out again** before every snapshot and at the end, until nothing changes (at most 10 passes). Their weight and team order do not change the numbers.
- **A live callback (threshold or aura) must be safe to run again.** It adds entries with `push` and never edits an existing one, because only pushed entries are taken back.
- **`weight` is for real dependencies only.** It places snapshots and auras. Current negative weights: Hanya's Ultimate (-30), Fu Xuan's Max HP (-21), Lynx's Skill (-20), Harmony Trailblazer's E4 (-19), Dahlia and Fugue (-18), then Jingliu's ATK from team HP (-1). Team-wide casts share 99. A snapshot of a CRIT DMG or ATK that team-wide buffs grant needs `cross: true` and a weight that puts it after them.
- **`cross: true`** marks a slot callback that reads teammates, so it runs with the team-wide ones.

## Damage rows

`hits` maps a scaling key to rows. It is an object, or `(form, battle) => object` when a row depends on a toggle or the battle state. Write a conditional row inside the list, as `...(c >= 2 ? [row] : [])`, rather than pushing it from `self`.

Write rows with these helpers, not as plain objects.

| Helper | Builds |
|---|---|
| `const hit = hitsFor(element, stat?)` | The kit's damage row helper. `stat` defaults to `Stats.ATK`; pass `Stats.HP` or `Stats.DEF` for kits that scale on them |
| `hit(type, name, scaling, toughness?, extra?)` | A damage row. `scaling` is a number on the kit's stat, or the full `value` list: several parts, another stat, `hits`, or `[]` for Break rows |
| `heal(name, value, extra?)` | A healing row |
| `shield(name, value, extra?)` | A shield row |

Leave out `toughness` (or pass 0) for rows that deal none. Override any field, such as `element`, in `extra`.

Memosprite rows live on the owner and use the memosprite's stats only when `type: TalentType.SERVANT`.

## Escape hatches

Use these only for what `buffs` and `hits` cannot express.

| Hatch | Signature | Typical content |
|---|---|---|
| `summon` | `(x) => StatsObject` | The memosprite. Runs first, so `x` holds the owner's stats before this kit applies anything. Buffs with no `at` reach it only with `memo: true` or `to: 'memo'` |
| `self` | `(base, form, battle)` | Effects that change the form, loops over the enemy's weaknesses, callbacks |
| `shared` | `(base, form, aForm, battle, own)` | Joint attacks that add rows to two characters |
| `post` | `(base, form, battle, team, allForm, callbacks)` | Damage rows built from rows or stats that exist only by then, callbacks |

`battle` is `{ debuffs, weakness, broken, globalMod }`.

Traps:

- Inside `shared`, `form.element` and `form.path` belong to the **recipient**.
- `aForm` is the recipient's form. On the memosprite pass it is the memosprite's form.
- `post` runs a second time for the owner's memosprite (`base.SUMMON_ID` is set).
- Debuff counts and weaknesses during set-up depend on slot order, because later slots add theirs afterwards. Read them in a buff with `at`.
- Buffs run before `self`. Do not move an effect that must follow an early `return` or a change made in `self`.

## Converting a legacy kit

1. Keep behaviour identical. Record a suspected bug and fix it in a separate change.
2. Hoist a push into `buffs` only when its condition and value depend on the form, `c`, traces and constants.
3. Merge a self and a shared entry into `to: 'team'` or `to: 'ally'` only when stat, name, value and condition all match.
4. Do not hoist a debuff entry if code left in `self` reads the debuff counts. Hoisting runs `addDebuff` earlier.
5. Do not hoist a stat that code left behind reads.
6. Keep weighted callbacks (`ordered(n, …)`) as they are. `late` and `final` have different weights.
7. Compare against the old version:

```sh
node scripts/kit-compare/convert.js --write <Name> [<Name> ...]   # legacy kit to defineKit
node scripts/kit-compare/simplify.js <Name> [<Name> ...]          # hatches into buffs and hits
npx prettier --write <files>
node scripts/kit-compare/tidy.js <Name> [<Name> ...]              # merge split entries, then prettier and tsc
node scripts/kit-compare/rows.js <Name> [<Name> ...]              # plain rows into hit(), heal(), shield(), then prettier
node scripts/kit-compare/compare.js <ref-before-conversion> <Name> [<Name> ...]
```

The baseline can be a git ref or a directory holding `src/`. The comparison runs 400 random teams per kit through `computeTeamStats` with random Eidolons, traces, talent levels, toggles, weaknesses, global modifiers and empty slots. It lists toggles that never changed a result, which means they were not tested. It ignores the order of tooltip entries. Add `--gear` to include random relic sets and light cones; without it they are left out. Custom stats are never covered.

## Tracking suspected bugs

Log them in [kit-findings.md](kit-findings.md) and do not fix them during a conversion. For each batch, run the audit and read the code behind each lead:

```sh
node scripts/kit-compare/audit.js <ref-before-conversion> <Name> [<Name> ...]
```

| Look for | Found by |
|---|---|
| Wrong scaling style (`linear`, `curved`, `heal`, `flat`, `dot`) | Audit: `style`, `curve` |
| Wrong talent level | Audit: `level` |
| Code and description disagree | Audit: `numbers`, `placeholder` |
| Ally value differs from self when it should match | Audit: `self-vs-ally` |
| CRIT DMG conversion that misses late sources | Search for `getValue(Stats.CRIT_DMG)` |
| Effect on the wrong recipients, including memosprites | Reading the description |
| The same buff written in both `self` and `shared` | Reading the converted kit |

## Adding a new character

There is no old version to compare against, so check each item by hand.

- [ ] Text file holds every number the logic reads.
- [ ] Kit is registered in `conditionals.ts`, and the character exists in `data/db/characters.ts`.
- [ ] Every toggle in `content` is read somewhere.
- [ ] Toggles active as the battle starts are listed in `battleStart.ts`.
- [ ] Effects that a damaging or attacking Technique attaches to the team or enemies go in `LATE_OPENERS` there.
- [ ] Ally-facing toggles are listed in `teammate` or `ally`.
- [ ] Each ability, trace and Eidolon effect has a row, a buff or a hatch.
- [ ] `to` and `at` match the in-game wording and timing.
- [ ] Each conversion is marked snapshot or aura by its wording.
- [ ] Each hand-written conversion or threshold is registered with `effect()`.
- [ ] `npx tsc --noEmit -p .` passes.
- [ ] Values checked in the app at E0 and E6.
