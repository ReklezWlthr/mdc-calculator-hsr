# Design: user-controlled order of conversions and thresholds

Date: 2026-12-26. Status: approved for implementation, step 1a started 2026-12-26. Code baseline: `c9c2737` (revised after the kit conversion).

Approved so far: the purpose (match in-game timing), approach B (move conversions and thresholds into a single queue, in steps) and the rules in 1.1. The user can move every conversion and threshold.

Statements without a reference are the author's own analysis.

## 1. Goal and scope

A user can change the order in which conversions and thresholds apply, per team setup, and see the result in the calculator and in Compare. A position means the moment the effect is cast or applied.

- **Conversion:** reads a calculated stat and grants a stat that reaches other characters (Robin's ATK buff).
- **Threshold:** reads a calculated stat and grants something to its own character, including a bonus that grows with the excess (Cerydra A2, Sunday E6, Aventurine A2, Gepard A6).
- **Calculated stats:** HP, ATK, DEF, SPD, CRIT Rate, CRIT DMG, Break Effect, Effect Hit Rate, Effect RES, Elation.

Out of the queue: plain additive buffs, damage row builders, and reads of values that nothing changes during combat calculation (Max Energy, Max SP, base stats, out-of-combat SPD through `getOFCSpd`).

### 1.1 Rules confirmed by the product owner

| Rule | Example |
|---|---|
| A conversion is a loop only with another of the same type (ATK into ATK, HP into HP, Break Effect into Break Effect). The percent-of-caster part of a same-type conversion never feeds another conversion of that type, whether snapshot or aura | E4 does not count the 24% part of Dahlia A2 |
| A cross-type conversion (HP into ATK, SPD into Elation) gives an ordinary buff that every conversion counts, and it reads everything, same-type output included | Robin counts Lynx E4's ATK; Gallagher A2 counts the Trailblazer's E4; Yao Guang's Elation counts Hanya's SPD and is then shared |
| Flat parts and percent-of-base buffs do feed conversions | E4 counts Dahlia A2's flat 50%; Robin counts Tingyun |
| A snapshot counts a flat part only if it is already applied when the snapshot is cast. An aura counts it at any time | |
| A threshold counts everything applied by then, including conversion output. The exception is one that turns a stat into the same stat, which follows the same-type rule | Mydei and Tribbie A4 (HP into HP) leave out Fu Xuan's and Lynx's percent parts |
| A check that only grants a buff, not a stat, runs at the very end. It is not listed for reordering | Iron Cavalry, Gallagher A2 |
| An ATK check counts team-wide ATK buffs | Firefly, Rappa, the ATK ornaments |
| Robin • Summeretto's ATK is a snapshot and takes its turn by team position | |
| A bonus that stays on its owner is a threshold | Gepard, Silver Wolf, Jiaoqiu, Lingsha, Welt, Aglaea (so it counts Hanya's SPD) |
| Sunday E6 and Aventurine A2 are thresholds, not conversions | |
| A conversion does not count the owner's own copy of the buff | Hanya, Lynx |
| Exception: Lynx E4 turns HP into ATK, so it counts all of Lynx's Max HP, including Lynx's own Skill and Fu Xuan's | |
| Castorice's Netherwing receives no HP buff of any kind. Its HP is fixed | |

Source: the product owner, from a written answer they supplied as a screenshot. It has not been checked in game.

Success criteria:

1. With no saved order, results match the current build, apart from the differences listed and approved in step 1b.
2. Moving an entry changes results only through what it reads or writes.
3. The order survives reload, save team and Compare, and works in a production build.

## 2. Design theory foundation

- **Order as data.** Each effect is an object with an ID and a `run` function, so it can be sorted, stored and shown. This is the Command pattern (Gamma, Helm, Johnson and Vlissides, *Design Patterns*, 1994).
- **Fixed layers around a variable middle.** Magic: The Gathering resolves continuous effects in fixed layers ([Comprehensive Rules](https://magic.wizards.com/en/rules), rule 613). Here only the middle layer is user-controlled.
- **Determinism.** `Array.prototype.sort` is stable since ECMAScript 2019 ([ECMA-262](https://tc39.es/ecma262/#sec-array.prototype.sort)), so equal keys keep registration order.
- **Why not automatic ordering.** A dependency graph with topological sorting (Kahn, *Communications of the ACM*, 1962, [doi](https://doi.org/10.1145/368996.369025)) would choose the order for the user, which defeats the goal. It also needs cycle handling.

## 3. Current behaviour (verified in code)

`computeTeamStats` (`src/core/engine/computeStats.ts`) runs: self conditionals, shared conditionals, custom stats, relic conditionals, Light Cone conditionals, post conditionals, relic set `half` and `add`, then `runFinalCallbacks`.

`runFinalCallbacks` runs:

1. For each character in slot order: that character's `CALLBACK` entries sorted by `weight`, then the summon's entries.
2. After all characters: `globalCallback` entries sorted by `weight`.

Consequences:

- A character entry with weight 999 still runs before a global entry with weight 1.
- A character entry that reads a teammate's stat depends on slot order.
- Some entries are pushed onto `_.last(team).CALLBACK` (Tribbie, Firefly, Firefly_B, Rappa_B) so that they run late. They are global effects in practice.
- Conversions also run outside callbacks, at fixed stages (section 6.3). Reordering the callbacks alone cannot reach them.

### 3.1 Converted kits

54 of the 113 character kit files use `defineKit` (`kit.ts`, see [kit-format.md](../kit-format.md)). Their buffs apply at these points:

| `at` | Where it runs | Stage in this design |
|---|---|---|
| omitted | Set-up | Not in the queue |
| `post`, converts a stat | Owner's `postCompute` | 2 |
| `post`, gated on debuffs, weaknesses or constants | Owner's `postCompute` | Not in the queue |
| `late` | Target's `CALLBACK`, weight 0 | 1 |
| `final` | `globalCallback`, weight 10000 (Bronya, Sunday Beatified; Sparkle does the same by hand) | Fixed tail, see 4.7 |
| `post` with `refresh` | `postCompute`, then recalculated by a `globalCallback` at weight 4 (Hanya, Lynx) | 2, see 4.8 |

## 4. Queue design

### 4.1 Three stages

| Stage | Content | Order |
|---|---|---|
| 1. `setup` | Constants, debuff-gated buffs, out-of-combat SPD checks, entries that add debuffs | Fixed by weight |
| 2. `convert` | Conversions and thresholds | User order, default weight otherwise |
| 3. `output` | Damage row builders, row rewrites, cleanup | Fixed by weight |

Stage 3 must keep the current relative weights. Examples: Dr. Ratio builds rows at -999 and later entries append to rows; Castorice clears the summon's HP arrays at 999 and has to stay after every HP conversion.

### 4.2 Entry shape (C4 L4, see 5.4)

Converted kits register through `kit.ts`, so the queue is wired in one place for them. A buff that converts or checks a calculated stat gains `id` and `kind`, and `defineKit` turns it into an `Effect`. The `id` is explicit because stat and name repeat within a kit (Dahlia E6, Anaxa A4). Legacy kits, relic sets and Light Cones register by hand.

```ts
interface Effect {
  id: string                       // stable across recalculation
  label: string                    // "Robin: Concerto ATK"
  ownerId: string                  // character ID of the source
  stage: 'setup' | 'convert' | 'output'
  kind?: 'snapshot' | 'aura' | 'threshold' // stage 'convert' only
  weight: number                   // default position
  memo: boolean                    // registered for a summon
  run: CallbackType
}
```

Entries run strictly one at a time. A threshold sees exactly what ran before it. There is no "calculate all, then write all" step, because it would make reordering inside that step meaningless.

### 4.3 Entry IDs

Format: `<ownerCharacterId>:<source>:<key>`.

| Source | Example |
|---|---|
| Character kit | `1309:kit:concerto_atk` |
| Relic set (owner is the wearer) | `1309:relic:<setId>` |
| Light Cone (owner is the wearer, or the giver for team and ally effects) | `1309:lc:<weaponId>` |

Rules:

- IDs use character IDs, never slot numbers, so reordering the team keeps the saved order.
- **Effects pushed onto a teammate** (for example Sunday's Beatified, registered on the target) use the giver's ID. The target is not part of the ID, so changing the target keeps the position.
- **Summon registrations.** `postCompute` and `preComputeShared` run again for `SUMMON_STATS`, so one effect can register twice. Both instances share one ID, appear once in the list, and run together: character first, then summon (`memo: true`).
- **Several targets** of one effect also share one ID and run together in slot order.
- A split callback (4.4) gets one ID per part.
- Assumption to confirm: a team never holds the same character ID twice.

### 4.4 Mixed callbacks

Some callbacks convert stats and also push damage rows. Each is split into a stage 2 entry (stats) and a stage 3 entry (rows): Cerydra P3, Cyrene, Firefly, Firefly_B, Terravox, Tingyun, Welt. RMC and Mydei need the same check during implementation. Splitting is the main risk of regression, because the row part may rely on a local value computed by the stat part.

### 4.5 Applying a saved order

1. Build the default sequence of stage 2 entries (by weight, then registration).
2. Take the positions occupied by IDs that appear in the saved order.
3. Refill those positions with those entries in saved order.

An entry that is new (new character, new relic set, app update) therefore stays at its default position. Saved IDs with no matching entry are ignored and kept, so swapping a character out and back restores the order.

### 4.6 Error handling

- Duplicate IDs in the saved array: keep the first occurrence.
- Missing or malformed saved value: use the default order.
- Development check: warn when two different effects register the same ID.

### 4.7 CRIT DMG snapshots

Bronya, Sunday (Beatified) and Sparkle are snapshots, so they can be moved. Their default position is the end of stage 2, which keeps the earlier rule that they count every CRIT DMG source, including late ones. Moved earlier, they count only what is applied by then. They do not count each other's percent-of-caster parts. A later one counts the flat part of an earlier one (for example Bronya's 20%).

### 4.8 Evaluating snapshots and auras

- A snapshot computes its amount once, at its position, from what is applied by then.
- An aura is applied at its position. Its amount is recalculated after each later entry, in place, so later thresholds read the current value. `refresh` in `kit.ts` already recalculates this way.
- The recalculation replaces `refresh`, `settle`, `REFRESH_WEIGHT` and the `key` tag once the queue exists.
- Lynx's entry keeps its internal order: Skill HP, flat HP, then E4 ATK.
- Constant grants bundled inside a conversion callback (Cerydra A6 SPD, Yao Guang E2) move to stage 1.

**Rule of thumb for the type** (provided by the product owner), read from the ability text:

| Type | Typical wording | Behaviour |
|---|---|---|
| Aura | "While on the field", "While in the state", "While the Zone is active" | Recalculated whenever stats update |
| Snapshot | "When entering combat", "When using Skill or Ultimate" | Calculated once when applied, locked until it expires or refreshes |

"When" and "while" are the clearest signs. A turn limit says nothing, because some states have one too. Text with neither word is judged case by case by the product owner.

| Type | Conversions |
|---|---|
| Snapshot | Hanya, Dahlia A2, Astra, Cyrene (Ode to Time), Lynx, Robin (Summeretto), Terravox, Tingyun, Bronya, Sunday (Beatified), Sparkle, Evernight |
| Aura | Harmony Trailblazer E4, Robin, Cerydra, Fu Xuan, RMC, Yao Guang, Ruan Mei |
| Stays on its owner, so a threshold | Pearl, Tribbie A4, Aglaea |

Cyrene's text says "Effective for the entire battle", which the wording does not cover; its type is the product owner's call.

### 4.9 What a conversion reads

| Reader | Counts | Leaves out |
|---|---|---|
| Same-type conversion, snapshot or aura | Flat parts, percent-of-base buffs, threshold output, cross-type output | Percent-of-caster parts of same-type conversions |
| Cross-type conversion | Everything applied by then | Nothing |
| Threshold | Everything applied by then | Nothing |

Only same-type percent-of-caster parts go to the `X_` stat, and only same-type readers skip it. Stats with no `X_` version carry the converted amount on the entry (`converted`, read through `unconverted` in `kit.ts`). Cross-type output is written to the plain stat. `X_CRIT_DMG` also holds enemy-side bonuses, so a cross-type reader of CRIT DMG uses `getConvertibleCritDmg`.

Bronya, Sunday, Sparkle and RMC write the percent part to `X_CRIT_DMG` and the flat part to `CRIT_DMG`, so the flat part feeds later CRIT DMG conversions.

## 5. C4 model

Notation: C4 model, Simon Brown ([c4model.com](https://c4model.com)).

### 5.1 L1 System context

```mermaid
flowchart LR
  user[Player] -- builds teams, sets order --> app[HSR damage calculator]
  app -- fetches character data through its API route --> enka[enka.network]
```

This feature adds no external system.

### 5.2 L2 Containers

```mermaid
flowchart LR
  ui[Next.js web app in the browser] --> store[(localStorage)]
  ui --> api[API route getHSRUser]
```

Only the browser app and its `localStorage` data change. Note: `next.config.js` sets `output: 'export'` and the build also lists `/api/getHSRUser` as a server route; this feature does not touch it.

### 5.3 L3 Components

```mermaid
flowchart TB
  kits[Kits, relic sets, Light Cones] -- register Effect --> queue[Effect queue]
  stores[teamStore, setupStore] -- effectOrder --> hook[useCalculator]
  hook -- effectOrder --> engine[computeTeamStats]
  engine --> queue
  queue -- entry metadata --> hook
  hook --> list[Order list in calculator and Compare]
  list -- up, down, reset --> stores
```

### 5.4 L4 Code

| Unit | Change |
|---|---|
| `src/domain/stats.ts` | `Effect` type beside `CallbackType`; `ordered` and `compareWeight` replaced once all sites register effects |
| `src/core/engine/effectQueue.ts` (new) | Pure functions: group by ID, sort by stage and weight, apply saved order |
| `src/core/engine/computeStats.ts` | `runFinalCallbacks` uses the queue; new optional input `effectOrder`; returns the stage 2 entry list |
| `src/data/lib/stats/conditionals/kit.ts` | `id` and `kind` on buffs, registration as `Effect`; `refresh` removed |
| `src/core/hooks/useCalculator.ts` | New `orderOverride`; added to the `useMemo` dependencies |
| `teamStore`, `setupStore` | Store `effectOrder` |
| Order list component (new) | Stage 2 entries with up, down and reset. No drag library is installed |

## 6. Inventory

The tables label an entry "conversion" or "threshold" by what the code computes. The rules in 1.1 decide the `kind`: an entry whose output stays on its owner is a threshold, even when labelled "conversion" below. Re-label during step 1.

Read from the code with a script, then checked by hand for the entries that were unclear. Line numbers refer to `c9c2737`; entries in converted kits are named, not numbered. Recheck during implementation.

### 6.1 Callbacks for stage 2 (listed)

Characters (`src/data/lib/stats/conditionals/characters`):

| File:line | Reads | Kind |
|---|---|---|
| Aglaea:424 | SPD | conversion |
| Aha:436 | SPD | conversion |
| Astra:411 | ATK excluding conversions | conversion |
| Astra:502 | ATK | threshold |
| AventurineSP:509 | SPD | threshold |
| BlackSwan:332, BlackSwan_B:365 | EHR | conversion |
| Boothill:399, Boothill_B:346 | Break Effect | conversion |
| Cerydra:260 | ATK, SPD | conversion, split |
| Cerydra:371 | ATK | threshold |
| Cyrene:842 | HP, CRIT Rate | threshold, split |
| Evanescia:495 | CRIT DMG | conversion |
| Evernight:605 | CRIT DMG | conversion |
| Firefly:360, Firefly_B:356 | ATK, Break Effect | conversion, split |
| FuXuan:236 | teammate HP excluding conversions | conversion |
| Gallagher:355 | Break Effect | conversion |
| Heartlorn:563 | SPD | threshold |
| Hycilens:526 | EHR | conversion |
| Jiaoqiu:336 | EHR | conversion |
| Jingliu_B:370 | team HP | conversion |
| Lingsha:496, Lingsha_B:410 | Break Effect | conversion |
| Mydei:388 | HP | conversion |
| Pearl:472 | DEF | conversion |
| Pearl:513 | Elation | conversion (writes Outgoing Healing and rows), split |
| RMC:367 | teammate CRIT DMG | conversion |
| Rappa_B:375 | ATK | conversion |
| Robin:307 | ATK excluding conversions | conversion |
| RobinSP:498 | ATK, HP | conversion |
| RuanMei:322 | Break Effect | conversion |
| SilverWolfSP:510 | SPD | threshold |
| SilverWolfSP:525 | CRIT Rate | threshold |
| Sunday: E6 `critOverflow` (self and ally) | CRIT Rate | conversion |
| Terravox:293 | ATK excluding conversions | conversion, split |
| Tingyun: `post` callback, weight 2 | ATK | conversion, split |
| Tribbie:312 | HP | conversion |
| Welt:392 | EHR | conversion, split |
| Xueyi:319 | Break Effect | conversion |
| YaoGuang:417 | SPD, Elation | conversion |

Relic sets (`src/data/db/artifacts.ts`), lines: 459 (Break Effect), 948 (EHR), 985 and 1048 (CRIT Rate), 1077 (Effect RES), 1102, 1277 and 1454 (SPD), 1245 (HP), 1318 and 1508 (ATK), 1482 (Break Effect).

Light Cones: `lc_bonus.ts` 180 (DEF), 301 (EHR), 391 (Effect RES), 799 (SPD), 968 (Break Effect), 1105 (CRIT DMG). `lc_conditionals.ts` 1223 (HP), 2380 (Break Effect).

Superseded for buff-only entries (rule in 1.1): these now run at the output stage and are not listed for reordering. Black Swan (both), Gallagher A2, Heartlorn A6, Hycilens, Rappa_B A6, Ruan Mei A6, Xueyi, the Outgoing Healing parts of Lingsha and Hyacine (reversed in 9.3), relics 119, 306, 309, 311, 320, 322 and 332, and Light Cones 21014, 21039, 23001, 23028, 23032 and 23039.

### 6.2 Callbacks that stay out of the list

Stage 3, read stats only to build damage rows: Aglaea:448, Blade:330, Blade_B:358, EMC:439, Sparxie:496, Sparxie:509, `lc_bonus.ts` 548 and 884.

Excluded because the read value is fixed: `artifacts.ts` 1417 (Max Energy), 575 and 708 (out-of-combat SPD).

All other callbacks read no calculated stat and go to stage 1 or stage 3. Each needs an explicit stage during step 1. Entries that rewrite rows (`calculate_artifact.ts` ATK bonus, MBlade, `lc_bonus.ts` 1896, Hycilens detonation) and Castorice's cleanup belong to stage 3.

### 6.3 Conversions outside callbacks, to move into stage 2

Kit buffs (`at: 'post'`):

| Kit: buff | Effect | Reaches |
|---|---|---|
| Aventurine A2 | DEF to CRIT Rate | self |
| Dahlia A2 | Break Effect to Break Effect | other characters |
| Gepard A6 | DEF to ATK | self |
| HMC E4 | Break Effect to Break Effect | allies |
| Hanya Ultimate | SPD to SPD | chosen allies |
| Lynx Skill, E4 | HP to HP and ATK | chosen allies |
| SilverWolf A6 | EHR to ATK | self |

Legacy kits and relic sets:

| File:line | Where it runs today | Effect |
|---|---|---|
| Cipher:412 | postCompute | SPD threshold |
| Cyrene:1108 | postCompute | SPD threshold |
| Fugue:391, 397 | postCompute | Break Effect threshold |
| FuXuan:268 | postCompute | HP conversion |
| Hyacine:516 | postCompute | SPD threshold |
| Kafka:283, 308 | preCompute, preComputeShared | EHR threshold |
| `artifacts.ts` 882, 906, 1014 | relic `half` | SPD threshold |
| `artifacts.ts` 932 | relic `half` | EHR to ATK |

Today all of these run before any callback. Their default position is therefore ahead of the callback entries, so callbacks that read what they write (Break Effect and SPD checks) still see it.

They are also where slot order still decides results. Cipher, Cyrene, Hyacine and FuXuan see Hanya's or Lynx's buff only when that character is in an earlier slot. Stage 2 fixes this with explicit default weights (step 1b).

Special cases:

- `Aglaea.ts:236` sets the summon's base SPD from Aglaea's SPD while creating the summon. It is part of summon construction, so it stays where it is and is not reorderable.
- `FuXuan.ts:276` computes a heal row from HP at postCompute time. Moving conversions later can change what it sees. Move the row to stage 3.

### 6.4 Debuff and weakness reads

These are not stat conversions and stay out of the list. One slot dependence remains: Anaxa's Qualitative Disclosure can register its debuff during `postCompute`, and Silver Wolf's E6, also applied there, misses it when Silver Wolf is in an earlier slot. **Fixed:** Silver Wolf's E6 is `at: 'late'` (both variants), and the E4 damage row is pushed from a set-up callback. The row is not in stage 3 because rows that copy it, such as Mem's Support, can be built first.

## 7. Out-of-combat path (`calculateFinal`, `battle = false`)

`calculateFinal` (`src/core/utils/calculator.ts`) is used by the Import and Team Setup pages. It runs `CALLBACK` entries in registration order, without sorting, with empty debuffs, weakness and team. The only callbacks registered on that path come from `lc_bonus.ts` (through `calculateBase`); relic `add` and `half` are not called there.

Design: `calculateFinal` calls `effect.run` in registration order, as today. It ignores the saved order. Every `lc_bonus.ts` entry must keep working with an empty team.

## 8. Saved order

- `effectOrder: string[]` on the current team (`teamStore`), on each saved team (`TSetup`) and therefore on each Compare setup (`TSetupPlus`).
- `localStorage` (`useLocalUpdater`) already stores the current team and saved teams. The current team's order needs a new field in that JSON and in hydration. Old data without the field uses the default order.
- Save team copies the current order. File export and import on the Import page must carry the field.
- When "store data" is off, nothing is kept, as today.
- Calculator and Cycle use the current team's order. Each Compare column passes its own.
- Reset removes the saved array.

## 9. Delivery steps

Each step is shippable and has its own commit.

| Step | Work | Expected result change |
|---|---|---|
| 1a | `Effect` objects and the queue, registered in `kit.ts` for converted kits. Sort key reproduces today exactly: character entries by slot then weight, then global entries by weight | None |
| 1b | New default order: stage, then weight, independent of slot. Cross-character readers get a weight above own-stat conversions | Yes. Every difference is listed for approval |
| 2 | Move section 6.3 into stage 2, split mixed callbacks and switch reads to tags (4.9), a few characters at a time. Remove `refresh` and `settle` | Only where listed and approved. Readers of SPD and HP start to see Hanya's and Lynx's complete amounts |
| 3 | `effectOrder` in stores and the engine, then the list in calculator and Compare | None without a saved order |

Merging the two queues is not enough on its own to remove slot dependence: two entries of equal weight from different characters still run in registration order. Step 1b therefore needs explicit weights for the entries that read a teammate (Bronya, Sparkle, Sunday Beatified, FuXuan, Jingliu_B, Tribbie, RMC).

### 9.1 Step 1a as built

- An effect is the callback itself with `id`, `label` and `kind` attached by `effect()` (`src/domain/stats.ts`), not a separate object with a `run` field.
- Only listed entries carry metadata. `stage` is not stored yet; step 1b adds it to every entry.
- `src/core/engine/effectQueue.ts` builds and runs the queue. `computeTeamStats` returns the listed entries as `effects`.
- Post-stage conversions (6.3) join in step 2, so `effects` does not include them yet.

### 9.2 Step 2 as built (slices A and B)

- Conversions and thresholds from 6.3 are queue entries: `at: 'convert'` in `kit.ts`, `effect()` elsewhere. `refresh` and `settle` are gone.
- Givers and early thresholds form a band (`EARLY_WEIGHT`) that runs ahead of the other entries.
- Differs from 4.8: an aura is recalculated at three points (end of the band, after the casts below weight 999, and after the latest ones), not after every later entry. A threshold between those points, such as Fugue A6, reads the earlier value.
- Fugue A6 and Dahlia A2 share one weight, so team order decides whether each sees the other.
- Lynx E4 already follows its 1.1 exception, and Fu Xuan's Max HP is cast just ahead of it.
- Netherwing's HP bonuses are cleared in the output stage, after every effect.

### 9.3 Step 3 as built

- Decided 2026-12-27: conversions and thresholds are both listed (question 6), every entry is shown (question 3), and `calculateFinal` stays unsorted (question 4).
- `effectOrder` is on the current team and on saved teams, and so on Compare setups. `computeTeamStats` takes it and applies it as in 4.5.
- `effects` now lists the entries in the order they ran. Before, it followed registration order.
- See 9.4 for how live effects are calculated.
- The list is a pop-up (`buff_order_modal.tsx`), opened from the calculator's top bar and from each Compare setup. Rows move by dragging (`@dnd-kit`, added with the owner's approval) or with up and down buttons.
- Saving keeps the places of names that have no effect in the current team (`mergeOrder`). A row away from its default position shows that position ("was #3").
- Each row shows the character and `source` above the `label` (2026-12-27). Relic and Light Cone rows would show the wearer and the kind of gear above its name; all of them are thresholds today, so none is listed (9.4).
- Exception to the rule in 1.1, decided 2026-12-27: Lingsha's and Hyacine's Outgoing Healing is worked out with their entry, so both halves of each passive read the same stats. Both are thresholds, so they are not listed (9.4).
- `yarn.lock` was edited by hand for the new packages: `yarn add` dropped the Next compiler entries of other platforms.

### 9.4 Thresholds are live (2026-12-27)

The owner confirmed the in-game behaviour: a threshold is an aura that is always on once the ability is learnt. This replaces the threshold rules in 1.1, 4.8 and question 6, and the decision to list thresholds in 9.3.

- Thresholds are not listed and have no saved position. Saved IDs of thresholds are ignored.
- Thresholds, and auras already cast, are worked out again before every snapshot and at the end, until nothing changes (at most 10 passes). This replaces the three recalculation points.
- Checks that need an active state are auras: Aglaea, Tribbie A4, Mydei (Vendetta), Silver Wolf LV.999's Talent.
- Jingliu_B's ATK from team HP is a snapshot: it follows the HP she consumes when attacking.
- Mydei A6 is worked out once when the battle starts, from the HP he starts with: out-of-battle HP plus Techniques (buffs named `Technique`). It is a plain callback: not listed and not movable.
- Fugue A6 is a snapshot: a Weakness Break triggers it and it lasts 2 turns. To be confirmed by the owner.
- Space Sealing Station, Belobog and Talia add their bonus as a separate `2-Piece` entry, so that it can be taken back.

## 10. Testing without a test runner

- `scripts/kit-compare/compare.js --gear` runs random teams with relic sets and Light Cones against a git baseline or a snapshot directory.
- Fixtures cover every listed entry, with each cross-character pair in both slot orders, with and without summons.
- Step 1a must show zero differences. Later steps produce a difference report.
- Unit-style checks for `effectQueue`: unknown IDs, stale IDs, duplicates, new entries keeping their default position.
- `tsc --noEmit` after every step.
- A production build in a temporary copy (the dev server uses `.next`), then a manual check of the list in the calculator and Compare.

Adding a test runner would make this permanent. It is a separate decision.

## 11. Business considerations

- **TCO.** No new dependency, service or infrastructure. The cost is maintenance: every new kit effect must declare an ID, label, stage and weight. No time or money estimate is given.
- **Operational complexity.** One queue replaces two. The new failure mode is a missing or duplicated ID, caught by the development warning. A changed ID silently drops that entry back to its default position, so IDs are treated as a stored data contract.
- **Handover.** A contributor needs one rule: if it reads a calculated stat and writes one, register it in stage 2. This rule belongs next to the `Effect` type and in `kit-format.md`.
- **Extensibility.** The same metadata can later show each entry's reads and writes, mark entries with no effect in the current team, or share an order between users. None of these are in scope.

## 12. Open questions

1. **Robin SP default position.** Answered: a snapshot among the other team-wide ones, in team order.
2. **In-game order is not verified** for any effect. The current order remains the default, and the user decides what matches.
3. Should entries with no possible effect in the current team be hidden or shown greyed out? Proposed: show all in the first release.
4. `calculateFinal` ignores weights. Should it sort them? Proposed: leave unchanged.
5. Can a team contain the same character twice? The ID scheme assumes not.
6. Which entries does the list move? Thresholds must be listed, because a conversion can count what they grant and they can count what a conversion grants. Only the order between two conversions has no effect, unless one grants a flat part that the other counts. Decide before step 3.
