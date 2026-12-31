# Rotation damage

Status: approved by the owner, 2026-12-27.

Decision (owner, 2026-12-27): step 1 starts without a recorded workshop or test case files. Its check is the comparison in section 7.

Decision (owner, 2026-12-28): step 2 starts the same way. Plan: `docs/plans/2026-12-28-rotation-step-2.md`.

Decision (owner, 2026-12-28): step 3 starts the same way. Plan: `docs/plans/2026-12-28-rotation-step-3.md`.

Decision (owner, 2026-12-30): step 5 (Compare) starts the same way. Built the same day.

## 1. Problem

The calculator shows damage per hit. A damage row can only be counted once or left out, and totals stop at each ability group (`sub_total_row.tsx`, `compare_total_row.tsx`). The Compare tooltip says per-hit numbers "may be inaccurate to live rotation".

## 2. Goal

The user writes the team's actions in the order they happen, each with its own buffs, and gets a damage total for the team and for each character in it. Compare shows these for each setup. (One character at first; team rotation decided by the owner on 2026-12-29.)

Success means:

- Buffs can differ from line to line, including stack counts.
- A snapshot buff keeps its value until it is cast again.
- A line with no changes, under the same buffs as the Calculator, gives the same damage as the Calculator.
- The current Calculator and Compare numbers do not change.

Not included: computed turn order, action value, energy, automatic buff durations, and multiple enemies. The order of lines is the user's own and is not checked against SPD. Later stages, each needing the owner's go-ahead: an action value column, then buff duration warnings, then full simulation. Multiple enemies are left for later; the first step would be identical enemies, with a target count applied to AoE and Blast rows. The owner noted (2026-12-29) that several of the same enemy is rare in game, so identical enemies would not be realistic on their own.

## 3. Rotation data

Each setup has one rotation, holding the whole team's lines in order (decided by the owner on 2026-12-29). The current team keeps it next to `effectOrder`, saved teams keep it on `TSetup`, and Compare setups keep their own.

A rotation can also be saved by name. The list is kept apart from teams, and a saved rotation can be loaded on any team, replacing the current one. Lines and changes that need an absent character are kept and skipped, and the list says who is missing. Buff Order and enemy settings are not saved with it. One saved rotation can be exported to a file or copied as text, and imported elsewhere; importing adds to the list and replaces nothing. There are no default rotations (dropped by the owner on 2026-12-29).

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

- Every `ability` and `break` line names a character. A new line takes the character of the attack above it. `dot` and `aha` lines name none: the team takes part.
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
| `dot` ("Enemy turn") | One tick of everything on the enemy that deals DMG on its turn, the whole team's: DoTs (`DOT_SCALING` rows, Break DoTs included) and Break Freeze and Entanglement (`BREAK_TICKS` rows), with their stacks. Rows are listed by owner, ticked by default, and counted for whoever applies them |
| `break` | The Weakness Break hit of the character, or of their memosprite if the line says so |

The ability groups are Basic ATK, Skill, Ultimate, Talent, Technique, memosprite Skill and memosprite Talent. An enhanced attack is chosen through its toggle on the line.

A row is identified by ability group and `scaling.name`, with `_SB` added for Super Break. Rows that share a key overwrite each other in today's totals. The shared function keeps that rule, so numbers do not change. Any real clash found in step 1 is logged in `docs/kit-findings.md` for the owner to decide.

Break Freeze and Entanglement are not DoTs (added 2026-12-29): they are kept in their own list, so no detonation reads them and no DoT multiplier or bonus reaches them. Entanglement has 1 to 5 stacks. Imprisonment deals no DMG. Freeze DMG from an ability is worked out when it lands on the enemy's turn, with the caster's stats then, not at application (owner, 2026-12-29). So it is not a row of the ability: every such row is listed on the enemy turn, unticked, and the user ticks the ones that froze the enemy.

A detonation belongs to the ability that triggers it. A DoT that is also listed as an ability row (Black Swan's Arcana) is counted only through `dot` lines.

DoTs are dealt at the start of the afflicted target's turn ([Honkai: Star Rail Wiki](https://honkai-star-rail.fandom.com/wiki/DoT)), so with one enemy every DoT on it lands together and one line stands for that moment (owner, 2026-12-29). The user places it; it is not worked out from SPD. A rotation kept with one DoT line per character is converted on load: lines in a row that differ only in the character become one.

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

- The page is for the Calculator team. A Compare setup's rotation is edited on the Compare page (section 6).
- State buttons, with Normal first.
- On screen, decided by the owner on 2026-12-28: an ability line is added by tapping it on the strip under the lines, which shows the abilities of the character picked by portrait (it replaced the "Add action" button on 2026-12-31), a `cast` line with "Add buff trigger", and it reads "Trigger". A new `cast` line goes at the end and copies the state and changes of the last line that has its buff on ("Trigger above" on an attack line was removed on 2026-12-31).
- A line becomes a `break` line from its ability list, as "Weakness Break". A `dot` line is added with "Add enemy turn". A character with a memosprite also offers its Break, worked from the memosprite's stats and the owner's element (added 2026-12-29). Its Break debuff is a second toggle in the Weakness Break Debuffs card, and ticks on enemy turns.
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
- Compare has two tabs under the setup cards, Per Hit and Rotation. The Rotation tab has a card for each setup with its team total and the difference from Main; each character's share shows on hover.
- Picking a card puts that setup's rotation editor under the cards, with no change of page (owner, 2026-12-30: opening the Rotation page from Compare was confusing).
- Added while building (2026-12-30, for the owner to confirm): a Sub setup has "Copy from Main", which copies the rotation alone. Without it, a Sub added before Main's rotation was written could only get it through "Duplicate Main", which replaces its build too.
- The totals follow the Compare Mode (Base, CRIT, or Average for the rest; the dropdown sits beside the tabs). In Percentage and Absolute Avg., a Sub card leads with the difference and shows its total small, and a card says which lines its setup skips for want of a character.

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

Naming: the screen calls Normal "Baseline" since 2026-12-31. This document and the code keep `normal`.

## 10. Abilities switch buffs on

Status: agreed and built on 2026-12-29.

Section 4.2 triggers held values again. This section decides whether a modifier is on at all.

### 10.1 Rules

- A modifier in the table of 10.2 follows casts once some line in the rotation uses its ability: off until that line, then on for it and all after it. A line with a count of 0, a DoT line or a Break line casts nothing.
- A modifier no line casts stays as Normal has it, so a rotation listing only attacks loses nothing.
- A cast wins over Normal for the modifiers it governs, because a choice made on Normal cannot be told apart from a copy of the Calculator or a default. A state or a line wins over a cast.
- Normal's panel shows what Normal holds. A line's Modifiers panel shows what that line has, casts included.
- A buff trigger line switches on what the ability behind its buff casts.
- Running out: a line can mark a buff as ended. It stays off until it is cast again. The mark is not copied to new or duplicated lines. Turn durations are not counted.
- One ally (†): the caster's line has a target picker. It starts on the next line by someone else whose ability deals damage, so a support's Skill in between is passed over, and on nobody if that character cannot take it. An ally who received it keeps it until it is ended.
- Target setting (‡): the line has the same picker. Left alone, the choice made on Normal stays.
- Cyrene's Memosprite Skill is either Minuet or an Ode on one ally (rules in 10.5).
- A character's own states and buffs from a Skill or Ultimate follow casts the same way (table 10.4, added 2026-12-29). "End buff" lists them on that character's own lines, unless they reach the team.
- Some are on as the battle starts without a Technique: Fortified Wager and Black Swan's Skill DEF Reduction (Ascension 4), Hysilens Zone (Ascension 2). Castorice's Technique has Netherwing and the Netherland.
- A line with an enhanced ability (Gallagher, Firefly) reads the state as casts have it by that line.
- Passives, talents, Eidolons, counters, Light Cones and relics are unchanged. Pre-buff kits add no modifiers to the table; the pre-buff Lingsha lacks Ult Break Effect Bonus.

### 10.2 Mapping

From each modifier's source label in the kit. Corrections by hand: Hanya's Burden and Cerydra's Military Merit are labelled Talent but applied by their Skill; Asta's Astral Blessing is her Ultimate; Peerage is left out because the Skill only upgrades to it at 6 Charge. Gallagher and Firefly switch on only from the enhanced form of the ability.

| Character | Line | Switches on |
|---|---|---|
| March 7th (Preservation) | Skill | Skill Shield Aggro & Healing † |
| Dan Heng | Skill | CRIT Skill SPD Reduction |
| Welt | Skill | Skill SPD Reduction |
| Welt | Ultimate | Welt's Imprisonment |
| Kafka | Ultimate | Kafka's Ult Shock |
| Silver Wolf | Skill | Skill Weakness Implant ‡, Skill RES Shred |
| Silver Wolf | Ultimate | Ult DEF Reduction |
| Asta | Ultimate | Astral Blessing SPD Bonus |
| Bronya | Skill | Combat Redeployment † |
| Bronya | Ultimate | The Belobog March |
| Serval | Skill | Skill Shock |
| Pela | Ultimate | Exposed |
| Sampo | Ultimate | Surprise Present DoT Vulnerability |
| Hook | Skill | Skill Burn |
| Lynx | Skill | Survival Response † |
| Luka | Skill | Skill Bleed |
| Luka | Ultimate | Ult Vulnerability |
| Topaz and Numby | Skill | Proof of Debt |
| Tingyun | Skill | Benediction ‡ |
| Tingyun | Ultimate | Ult DMG Bonus † |
| Yukong | Skill | Roaring Bowstring |
| Yukong | Ultimate | Ultimate CRIT Bonus |
| Fu Xuan | Skill | Knowledge |
| Guinaifen | Skill | Skill Burn |
| Hanya | Skill | Burden |
| Hanya | Ultimate | Hanya's Ult Bonus † |
| Huohuo | Ultimate | Huohuo's Ult ATK Bonus |
| Jiaoqiu | Ultimate | Pyrograph Arcanum |
| Lingsha | Ultimate | Befog, Ult Break Effect Bonus |
| March 7th (The Hunt) | Skill | March's Shifu ‡ |
| Fugue | Skill | Foxian Prayer ‡, Skill DEF Shred |
| Gallagher | enhanced Basic ATK | Enhanced BA ATK Reduction |
| Ruan Mei | Skill | Overtone |
| Ruan Mei | Ultimate | Petals to Stream, Repose in Dream |
| Aventurine | Skill | Fortified Wager |
| Aventurine | Ultimate | Unnerved |
| Sparkle | Skill | Dreamdiver CRIT DMG † |
| Sparkle | Ultimate | Cipher Effect |
| Black Swan | Skill | Skill DEF Reduction |
| Black Swan | Ultimate | Epiphany |
| Robin | Skill | Aria |
| Robin | Ultimate | Concerto |
| Firefly | enhanced Skill | Fire Weakness Implant |
| Sunday | Skill | Benison of Paper and Rites † |
| Sunday | Ultimate | The Beatified ‡ |
| Jade | Skill | Debt Collector ‡ |
| Boothill | Ultimate | Twilight Hunting Ground |
| The Dahlia | Skill | Dahlia's Zone |
| The Dahlia | Ultimate | Wilt |
| Tribbie | Skill | Numinosity |
| Tribbie | Ultimate | Guess Who Lives Here |
| Anaxa | Ultimate | Sublimation |
| Hyacine | Ultimate | After Rain |
| Hysilens | Skill | Skill Vulnerability |
| Hysilens | Ultimate | Hysilens Zone |
| Cerydra | Skill | Military Merit ‡ |
| Evernight | Skill | Memosprite CRIT DMG Bonus |
| Evernight | Ultimate | Darkest Riddle |
| Dan Heng • Permansor Terrae | Skill | Bondmate ‡ |
| Cyrene | Skill | Cyrene Skill Zone |
| Cyrene | Memosprite Skill | Cyrene Non-Heir DMG Bonus or an Heir's Ode, on the ally picked (10.5) |
| Yao Guang | Skill | Yao Guang's Zone |
| Yao Guang | Ultimate | Ultimate All-Type RES PEN |
| Yao Guang | Elation Skill | Woe's Whisper |
| Pearl | Ultimate | Aesthetic Archetype ‡ |
| Ashveil | Skill | Bait |
| Mortenax Blade | Ultimate | Balefire Bind |
| Rin Tohsaka | Ultimate | Ult Vulnerability |
| Himeko • Nova | Skill | Navigator's Semaphore |
| Ellen | Skill | Bite Mark |
| Astra Yao | Skill | Shine for You in Every Hue |
| Astra Yao | Ultimate | Astral Encore |
| Hearthlorn | Skill | First Mate ‡ |
| Hearthlorn | Ultimate | Ult All-Type RES PEN |
| Trailblazer (Preservation) | Skill | PMC Skill Taunt |
| Trailblazer (Harmony) | Ultimate | Backup Dancer |
| Trailblazer (Elation) | Ultimate | EMC Ult Bonus † |
| Trailblazer (Finality) | Skill | Doomsday Harbinger ‡ |

Left out: Himeko • Nova's Companion Protocol (an Assist Skill) and Trailblazer (Remembrance)'s Mem's Support (Mem's second Skill, not its attack), since a rotation has no line for either; Sunday's E6 stacks and Hearthlorn's Course, which are counters.

Pearl's Elation Add DMG is not in the table. It lands on each ally's next attack only (built 2026-12-31): Pearl's Elation Skill, in an Aha Instant or through the Elation Trailblazer's Ultimate on her, sets it up on everyone, without stacking. Each ally's next attack line counts it once, whatever the line's count; in a repeated Instant it counts in every one. Allies after Pearl in the same Instant take it there. Silver Wolf LV.999's Elation Skill outside Godmode does not spend it. With no Elation Skill from Pearl it is not counted, and a tick by hand wins either way. The buff's toggle is on in every line whatever Baseline holds, as the rule alone decides what counts; a state or a line can still switch it off.

### 10.3 Techniques

Some Techniques switch a buff on or use a Skill as the battle starts. Each character in the table gets a "Technique used" setting, on by default (owner: most players use every Technique), which has the listed modifiers on, and held values captured, from line 1. It only affects modifiers that some line casts; the others already follow Normal. A buff its Technique started stays on until a line marks it ended. From the Technique text:

| Character | What the Technique does | On from line 1 |
|---|---|---|
| Tribbie | Gains Numinosity | Numinosity |
| Ruan Mei | Uses Skill | Overtone |
| Astra Yao | Uses Skill | Shine for You in Every Hue, and its held ATK |
| Yao Guang | Uses Skill | Yao Guang's Zone |
| Dan Heng • Permansor Terrae | Uses Skill on the Bondmate | Bondmate, and its held ATK |
| Evernight | Gains the Skill's effect | Memosprite CRIT DMG Bonus, held |
| Cerydra | Uses Skill on Military Merit | Military Merit. Peerage needs 6 Charge, so it is not switched on |
| Hearthlorn | Uses Skill on the combat starter | First Mate |
| Himeko • Nova | Uses Skill each wave | Navigator's Semaphore |
| The Dahlia | Deploys the Skill's Zone | Dahlia's Zone |
| Cyrene | Deploys the Skill's Zone | Cyrene Skill Zone |
| Fugue | Applies the Skill's DEF Reduction | Skill DEF Shred |
| Kafka | Applies the Ultimate's Shock | Kafka's Ult Shock |
| Boothill | Enters the Ultimate's state | Twilight Hunting Ground |
| Lingsha | Applies Befog | Befog |
| Luka | Applies the Skill's Bleed | Skill Bleed |
| Hanya | Applies Burden | Burden |
| Fu Xuan | Activates the Skill's Matrix | Knowledge |
| Yukong | Gains Roaring Bowstrings on attacking into battle | Roaring Bowstring |
| Firefly | Applies a Fire Weakness each wave | Fire Weakness Implant |
| Pearl | Gains Aesthetic Archetype | Aesthetic Archetype |
| Welt | May Imprison on entering battle | Welt's Imprisonment |

- A Technique that has its own modifier (Bronya's, Robin • Summeretto's, and others) is in the same row, which turns that modifier on or off, self-only ones included. Sunday's goes to one ally, so it stays under that ally's modifiers.
- Only one dimension Technique can be active, and only one character starts the battle by attacking. The setting does not enforce either. The user turns off what did not happen.

### 10.4 Own states and buffs

| Line | Switches on |
|---|---|
| Skill | Seele (Skill SPD Boost), Blade (Hellscape), Boothill (Standoff), Cipher (Skill Weaken, Skill ATK Bonus), Gilgamesh (King's Acknowledgement), Trailblazer Preservation (Skill DMG Reduction), Aha (Emanator of Elation, with a picker) |
| Ultimate | Saber (Enhanced Basic ATK), Clara, Hook (Enhanced Skill), Topaz, Sushang, Yanqing, Yunli (Parry), March 7th The Hunt (Enhanced Basic ATK), Gallagher (Enhanced Basic ATK), Firefly, Jade, Rappa, The Herta (ATK and Enhanced Skill), Aglaea, Castorice (Netherwing and Netherland), Phainon, Cyrene, Silver Wolf LV.999, Mortenax Blade, Aventurine Waveflair |

Those used up by the next attack in game (Saber, Hook, Yunli, March, Gallagher, Jade) stay on until "End buff". Counters, Herta's HP condition and Cerydra's Peerage are not in the table.

### 10.5 Cyrene's Odes (added 2026-12-29)

- A line with Demiurge's Memosprite Skill, or a buff trigger line for it, picks Minuet of Blooms and Plumes (no target) or one ally.
- Left alone, it is Minuet. With exactly one Heir in the team whose Ode runs out (Aglaea, Mydei, Anaxa, Hysilens), it goes to that Heir.
- On an ally, the line counts no Minuet damage. A Chrysos Heir gets their Ode; anyone else gets the non-Heir bonus. Hyacine gets neither: her Ode comes with any use (section 12).
- Dan Heng • Permansor Terrae's Ode to Earth comes with any use, Minuet included, as the kit text reads "When Demiurge uses Memosprite Skill".
- Whole-battle Odes (Trailblazer, Tribbie, Castorice, Cipher, Phainon, Cerydra, Evernight) stay on and are never listed under "End buff". The rest stay on until marked as ended.
- Ode to Trickery counts the enemy as the Patron. Ode to Life and Death starts at all 100% overflow. How much there is depends on timing, which is not tracked, so it is typed on the line that differs. A choice made on Normal for either stands.
- An Ode no line picks stays as Normal has it.
- Values that come from Cyrene's stats are taken again when she uses an Ode, on anyone, or on a buff trigger line for it. A Minuet line leaves them as they were.

## 11. Aha Instant

Status: agreed and built on 2026-12-29, as one line.

Rules (owner, and the kit text): every Elation character in the team uses their Elation Skill once, in order of Participant ID (lowest first, confirmed by the owner on 2026-12-29), with Aeon ★ Aha last. Every one of them takes the same Punchline.

| Participant ID | Character |
|---|---|
| 104 | Pearl |
| 116 | Yao Guang |
| 120 | Trailblazer (Elation) |
| 144 | Sparxie |
| 146 | Evanescia |
| 156 | Aventurine • Waveflair |
| 999 | Silver Wolf LV.999 |
| none (last) | Aeon ★ Aha |

- The line has its own Punchline, count, state and modifiers. It starts from the Punchline the line would have anyway, and the next added attack does not copy it.
- It unfolds to each character's total and hits. Which hits count is chosen per character.
- A buff from one Elation Skill reaches those after it in the same Instant and not those before (Yao Guang's Woe's Whisper). A buff marked as ended runs out before the first of them.
- Aha's True DMG is worked out from the Instant itself: the counted non-True DMG of everyone in it, their own hit included, for each of Base, CRIT and Average. The typed "Aha Instant Total DMG" only applies to an Elation Skill line.
- Elation Skill lines stay available for uses outside an Instant, such as after Trailblazer (Elation)'s Ultimate.
- Aha's Technique is entered as an Instant at Punchline 20.
- Not included: when an Instant happens (the user places it), and the Certified Banger given out afterwards, which stays a modifier the user sets.

## 12. Tallies (agreed and built 2026-12-29)

### 12.1 Little Ica's healing tally

- The tally starts at 0. Only the healing on the rotation's lines is in it, "Total Healing Tally" is offered on a line only, and Normal's is not used.
- A value typed on a line replaces the running one from that line. New, duplicated and trigger lines do not copy a typed value.
- Skill and Ultimate: the ally heal for each teammate and memosprite on the field except Little Ica, plus Little Ica's own. Technique: the same allies.
- Only memosprites on the field are healed, followed line by line. Evey: from battle start, gone after an enhanced Memosprite Skill, back with Evernight's Skill or Ultimate. Netherwing: Castorice's Ultimate or Technique, gone after her Memosprite Talent line (most players detonate at once). Garmentmaker: Aglaea's Skill, Ultimate or Technique, gone when Supreme Stance is ended. Mem, Demiurge and the Songbirds: from the ability that summons them. One the rotation never summons is taken to be there, Netherwing apart. A memosprite acting on a line is there.
- Memosprite Talent: one heal, or in After Rain one on the hurt ally and one on everyone, Little Ica included. These are lines the user adds.
- Eidolon 1: any line that attacks in After Rain adds its heal by itself. A Talent line adds nothing.
- Little Ica's Memosprite Skill deals its damage from the tally, then clears 50% of it (12% at Eidolon 6). Each use on a line with a count above 1 sees what the one before left. An empty tally deals nothing.
- Ode to Sky: each use of Demiurge's Memosprite Skill, on anyone or no one, gives Hyacine 2 stacks. While she has one, what she heals counts for more; her Skill and Ultimate then use one up. Little Ica's heals are not raised.
- Confirmed by the owner: overhealing counts, and stacks add up with no cap. The kit text states neither.

### 12.2 Cipher's Patron and Robin • Summeretto's E1

- Each starts at 0 and takes non-True DMG from every line: hits, DoT, Break, Super Break, teammates' extra hits and Aha Instants. It is kept in Base, CRIT and Average.
- Cipher: 12% of it, times 1.5 at 140 SPD or 2 at 170 with her Ascension 2, times 1.5 at Eidolon 1. At Eidolon 6 her follow-up attack tallies 28% instead of 12%, before those two bonuses. The enemy is always taken to be the Patron, so the 8% on other enemies is not used. Ode to Trickery offers no Non-Patron choice, as Cipher's own settings have none.
- Cipher's Ultimate deals True DMG from the tally as the line began, then clears it, her own hit included. Eidolon 6 returns 20%.
- Robin, from Eidolon 1: all of it. The Songbirds' Memosprite Skill deals True DMG from the tally as the line began, adds its own hit, then clears 50%.
- A typed value replaces all three figures. It is offered on the owner's lines only, and the row shows on the line that spends it.
- Cipher's Eidolon 4 damage no longer depends on the typed figure being above 0.
- Confirmed by the owner: the SPD and Eidolon 1 bonuses multiply. Overflow damage does not count in game; enemy HP is not tracked, so nothing is taken off.
- Assumed: the order within a line is as above.

## 13. Starting values (owner, 2026-12-29)

Recorded for reference. No default was changed for them: counters keep their higher built-in values, since nothing counts them up from line to line.

- A stack with no start stated in its kit starts a battle at 0, Gluttony included. Netherwing's Breath Count starts fresh at 0.
- Certified Banger starts at 20. Aha's Technique adds a free Aha Instant at Punchline 20, so with it everyone starts at 40.
- Pearl's Technique gives Pearl 20 more (kit text). Pearl's Banger is capped at 50, or 75 once Aha has made the Path of Elation ascend. The app raises the cap whenever Aha is in the team.
- Evanescia also starts at 20, but turns Energy into Certified Banger: in endgame modes that start at 50% Energy, that Energy becomes Banger too.
- That Instant comes before the Skills that Techniques cast, so it does not benefit from Yao Guang's. A rotation that opens with it has to switch that buff off on the line.


## Stat Priority

A dialog, opened from the editor's toolbar, ranks what a change to one character's relics would do to the team's Average total. The toolbar is on the Rotation page and on Compare's Rotation view.

- Substats: one medium roll of each, on a copy of one of their relics (a 5-star one if they wear any).
- Main Stats: each other main stat of their Body, Feet, Sphere and Rope, keeping level, rarity and substats, even where that relic could not exist. Element DMG is offered for their own element only.
- The whole team total is compared, so a support's stats count through what they give the others.
- Turn order and energy are not worked out. SPD substats only count through buffs that read SPD, and the row says so. A main stat swap to or from SPD or Energy Regen Rate is shown as not compared.
- Ranking starts when the dialog opens, or the character or tab changes, one at a time. The button is off while the rotation deals no DMG.
