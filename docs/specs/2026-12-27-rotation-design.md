# Rotation damage

Status: approved by the owner, 2026-12-27.

Decision (owner, 2026-12-27): step 1 starts without a recorded workshop or test case files. Its check is the comparison in section 7.

Decision (owner, 2026-12-28): step 2 starts the same way. Plan: `docs/plans/2026-12-28-rotation-step-2.md`.

Decision (owner, 2026-12-28): step 3 starts the same way. Plan: `docs/plans/2026-12-28-rotation-step-3.md`.

## 1. Problem

The calculator shows damage per hit. A damage row can only be counted once or left out, and totals stop at each ability group (`sub_total_row.tsx`, `compare_total_row.tsx`). The Compare tooltip says per-hit numbers "may be inaccurate to live rotation".

## 2. Goal

The user writes the team's actions in the order they happen, each with its own buffs, and gets a damage total for the team and for each character in it. Compare shows these for each setup. (One character at first; team rotation decided by the owner on 2026-12-29.)

Success means:

- Buffs can differ from line to line, including stack counts.
- A snapshot buff keeps its value until it is cast again.
- A line with no changes, under the same buffs as the Calculator, gives the same damage as the Calculator.
- The current Calculator and Compare numbers do not change.

Not included: computed turn order, action value, energy, automatic buff durations, and multiple enemies. The order of lines is the user's own and is not checked against SPD. Later stages, each needing the owner's go-ahead: an action value column, then buff duration warnings, then full simulation. Multiple enemies are left for later; the first step would be identical enemies, with a target count applied to AoE and Blast rows.

## 3. Rotation data

Each setup has one rotation, holding the whole team's lines in order (decided by the owner on 2026-12-29). The current team keeps it next to `effectOrder`, saved teams keep it on `TSetup`, and Compare setups keep their own.

A rotation can also be saved by name. The list is kept apart from teams, and a saved rotation can be loaded on any team, replacing the current one. Lines and changes that need an absent character are kept and skipped, and the list says who is missing. Buff Order and enemy settings are not saved with it. There are no default rotations (dropped by the owner on 2026-12-29).

| Part | Holds |
|---|---|
| Rotation | Normal, named states, ordered lines |
| Normal | A starting point (`defaults` or `off`) and the settings changed from it |
| Named state | A name and the settings that differ from Normal |
| Line | Type, who acts (none on a `cast` line), count, optional state, its own changes, row choices |

Line types are `ability`, `cast` (a teammate's buff), `dot` and `break`.

A setting is addressed by the character whose form holds it (or `global`), the form key, and whether it belongs to the memosprite. Characters are addressed by ID, so reordering the team keeps the rotation. Relic and Light Cone toggles whose key ends in a slot number are stored against the wearer's character ID and mapped back to the slot when used.

A target selector (such as Tingyun's Benediction) holds a slot number today (`1` to `4`, `11` to `14` for a memosprite, `0` for none). The rotation stores the target as a character ID and a memosprite flag, and maps it back to a slot when used. Default targets are resolved to a character when the rotation is created, so reordering the team never retargets a buff.

Settings resolve in this order: starting point, Normal, the line's state, the line's own changes. A later step wins. Editing a state updates every line that uses it, except for settings a line has changed itself. A line can clear a change to follow its state again.

### 3.1 Normal

A new rotation starts from `defaults`: each toggle's built-in value, whatever the app's form mode setting is. Some defaults are on or at high stacks (Acheron's Crimson Knot starts at 9).

Normal has two reset buttons:

- **All off:** switches off, stacks at their minimum. Target selectors keep their default, and so do Current HP inputs, whose minimum is not an "off" value.
- **Copy of Calculator:** the values set in the source setup at that moment. For a Compare setup, the source is that setup.

Normal never changes the Calculator, and later Calculator toggle changes do not carry into it.

Custom modifiers and custom debuffs are settings like any other. Normal, a state or a line can add an entry, change the value of an inherited one, or switch it off. The rotation gives each entry its own ID so that a change can point to it. Modifiers are stored by character ID and memosprite flag. `defaults` and `off` start with none, and Copy of Calculator brings the setup's entries across.

### 3.2 Who acts

- Every `ability`, `dot` and `break` line names a character. A new line takes the character of the attack above it.
- A line's total is the whole attack. In the per-character shares, each hit counts for whoever deals it, so an extra hit on another's line (Robin's Additional DMG) counts for its owner. A held buff is shared by all lines.
- Rotations kept before this had one character: their lines take it, and the ones set aside for other characters are dropped.

### 3.3 What still comes from the setup

Characters, traces, Eidolons, Light Cones, relics, enemy settings, weakness and Buff Order. Changing them updates the rotation.

The settings in `globalMod` (Weakness Broken, Frozen, Finality Chorus, Punchline, enemy count) belong to Normal, states and lines. `off` turns Broken, Frozen and Finality Chorus off and leaves Punchline and enemy count at their defaults. The Finality Leader follows the lineup and is not a setting.

Values worked out once when the battle starts, such as Mydei's Ascension 6, are computed from the setup and Normal, and stay fixed for the whole rotation. Technique toggles can only be changed in Normal.

## 4. Calculation

Lines are processed from top to bottom. For each line:

1. Resolve the settings.
2. Run `computeTeamStats` with them and the held snapshot values.
3. Capture any snapshot due on this line.
4. Add up the line's damage and multiply by its count.

Identical inputs, including held values, reuse an earlier result.

### 4.1 What a line counts

| Type | Counts |
|---|---|
| `ability` | The chosen ability group's damage rows that are ticked for totals by default, with their Super Break rows. The line can tick or untick rows. Heals, shields and DoT ticks are left out |
| `cast` | Nothing. It names one snapshot by effect ID and always captures it again |
| `dot` | One tick of each DoT the character has on the enemy (their `DOT_SCALING` rows), including the Break DoT from `computeBreakDamage` with its stacks. Rows are ticked by default. Teammates' DoTs are not counted |
| `break` | The character's Weakness Break hit |

The ability groups are Basic ATK, Skill, Ultimate, Talent, Technique, memosprite Skill and memosprite Talent. An enhanced attack is chosen through its toggle on the line.

A row is identified by ability group and `scaling.name`, with `_SB` added for Super Break. Rows that share a key overwrite each other in today's totals. The shared function keeps that rule, so numbers do not change. Any real clash found in step 1 is logged in `docs/kit-findings.md` for the owner to decide.

Not counted: Freeze and Entanglement damage. Break debuff toggles exist only for DoT elements.

A detonation belongs to the ability that triggers it. A DoT that is also listed as an ability row (Black Swan's Arcana) is counted only through `dot` lines.

A `dot` line uses its own settings, not those of the line that applied the debuff. Community guides say DoT does not snapshot ([Prima Games](https://primagames.com/tips/honkai-star-rail-damage-over-time-dot-explained), read from a search summary, not confirmed officially). Held snapshot buffs still apply to it while they are on.

The chance to apply a debuff is not factored in, matching current totals.

Results are non-CRIT, CRIT and average, per line, per character and for the team.

### 4.2 Snapshots

A snapshot is an effect with `kind: 'snapshot'`. Today these come from character kits only.

- It is captured on the first line where it is on, or by a `cast` line.
- Its value is held until a `cast` line casts it again, a setting that changes its amount changes (stack counts and options such as Vibes, decided by the owner on 2026-12-28), its target changes, or it is turned off and on again.
- It is cast again by a `cast` line, or by a line of its caster using the ability that casts it (decided by the owner on 2026-12-29). That needs the line to be an `ability` line with a count above 0, and the buff to be on. `core/engine/rotation/castBy.ts` names the ability for each buff, from the kit's text. The line shows what it triggered.
- No ability casts some buffs: Fugue's Ascension 6 and Rappa_B's follow a Weakness Break, The Dahlia's follows entering combat, healing or a shield, and Robin • Summeretto's follows an ally attacking, healing or shielding. Only a `cast` line triggers these again. There is no separate recast mark on lines (decided by the owner on 2026-12-28).
- Line order decides what was cast first. Buff Order only decides between snapshots captured on the same line.

`runQueue` records added stat entries for auras and skips snapshots, so recording has to be extended to them. To hold a value, the callback still runs so that its damage rows are built, what it added is taken back, and the held entries are inserted. Held entries go in before new captures, so a new capture counts them. They are stored by effect ID, recipient (character ID and memosprite flag) and entry name, because unit objects are rebuilt on every run. Entry name, not stat name, as built in step 3: Robin • Summeretto picks ATK or CRIT DMG by a comparison, and that choice is held too. Each recipient is captured separately, so a buff that reaches allies on different lines holds a value for each.

### 4.3 One damage calculation

`core/engine/rowDamage.ts` holds which rows an ability lists, what each is worth and the rule for adding them up, without React, on top of the existing damage formulas. As built in step 1:

- The Calculator takes its row list, row figures and CRIT rule from it. Its totals are still added up in the store by the row components, which hold the checkbox state.
- Compare shows the shared row figures. It keeps its own row list, totals and CRIT rule, because it decides CRIT across all setups together.
- The rotation uses the module for all of it.

`compare.js --rows` checks that the module and the screens' rules agree.

### 4.4 When something is missing

| Case | Behaviour |
|---|---|
| A line's ability or row no longer exists | The line stays, counts 0 for it and shows a warning |
| A state is deleted | Its lines fall back to Normal and are flagged |
| A character leaves the team | Lines and changes that need them are kept and ignored. Their lines count nothing and leave held buffs alone |
| A change refers to a toggle that is gone | Kept and ignored |

## 5. Screen

A separate Rotation page, replacing the unused Cycle page (`cycle.tsx`, `HsrPage.CYCLE`).

- A setup picker: Calculator, Main or a Sub setup.
- State buttons, with Normal first.
- On screen, decided by the owner on 2026-12-28: an ability line is added with "Add attack", a `cast` line with "Add buff trigger" or "Trigger above" on an attack line, and it reads "Trigger". A new `cast` line copies the state and changes of the nearest line above that has its buff on.
- A line becomes a `dot` or `break` line from its ability list, as "DoT tick" or "Weakness Break" (as built in step 4).
- Each line shows who acts, and can be changed. Totals are shown for each character and the team, and the list can show one character only, without dragging while it does.
- A list of lines on the left, with drag to reorder, add, duplicate and remove. A new line copies the state and changes of the line above. Selected lines can be given a state together.
- A panel on the right for the selected line or state, using the same controls as the Modifiers tab. A setting changed here is marked and can be reset.
- A line with nothing to hit, such as a support's Skill, shows no numbers. It holds its place in the order and triggers the buffs that ability casts.
- The ability list reads by the character's path: "Memosprite Skill" for Remembrance, "Elation Skill" for Elation, and "Enhanced Skill" for anyone else (owner, 2026-12-29).
- Enemy settings and Buff Order buttons.

The editor is one self-contained component that takes a setup as input, so it can move into a pop-up later without changes to the data or calculation.

## 6. Compare

- Each setup has its own rotation, copied from Main when the Sub setup is added, including when the Sub setup comes from a saved team. The saved team's own rotation is not changed. "Duplicate Main Setup" copies it again. Later edits to Main do not carry over otherwise.
- "Set As Main" swaps the rotations along with the setups.
- Loading a saved team as Main brings its saved rotation, or starts an empty one.
- Each setup shows the team total, each character's share, and the difference from Main.
- "Edit rotation" opens the Rotation page with that setup picked. "Back to Compare" returns to the same session.

## 7. Build order and checks

The project has no test runner. Checks extend `scripts/kit-compare`.

| Step | Build | Check |
|---|---|---|
| 1 | Shared damage calculation | A script compares row values from the baseline string constructors with the new function for many random teams with gear. Totals are set inside React, so they are compared in the running app for a named list of characters |
| 2 | Rotation page, `ability` lines, Normal, states | Hand-worked examples. An unchanged line matches the Calculator under the same buffs. Time a long rotation with four characters |
| 3 | `cast` lines and held snapshots | Capture, hold and recast for every snapshot kit |
| 4 | `dot` and `break` lines | Values match the DoT rows and the Break DMG block |
| 5 | Compare | Copy from Main works, and editing one setup leaves the others unchanged |

## 8. Risks to resolve while building

- **Damage rows added by snapshots.** Tingyun, Terravox, Cyrene and Dahlia also add rows. Decided by the owner on 2026-12-27: the row follows the line's stats, like Astra's and Robin's additional damage. Only the buff value is held.
- **Other writes.** Capture covers entries added to stat lists. Checked in step 3 (2026-12-28): no snapshot effect writes anything else.
- **Speed.** Live effects are recalculated before every snapshot, for up to 10 passes. Cost is unmeasured until step 2.
- **Default ticked rows.** Settled by the owner on 2026-12-28: they are fine as single target damage. Adding multiple enemies to the rotation later means revisiting them.

## 9. References

The design is my own analysis, informed by:

- [Fribbels hsr-optimizer, advanced rotations](https://github.com/fribbels/hsr-optimizer/blob/main/docs/guides/en/advanced-rotations.md): per-action buff activation and stack values.
- [HoYoLAB, course of action guide (Version 1.0)](https://www.hoyolab.com/article/18362112): buff durations tick on normal turns, not extra actions. Old, and no rule here depends on it.
