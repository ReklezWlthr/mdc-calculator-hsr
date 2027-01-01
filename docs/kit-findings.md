# Kit findings

Suspected bugs found while converting kits. Conversion keeps behaviour identical, so a row is fixed only once its decision says so. Mark each one `fix`, `keep` or `unsure`.

Basis: my own reading of the code against the kit's own description text at `a0bcaf9`. Nothing was checked against game data or in the app.

Regenerate the leads with `node scripts/kit-compare/audit.js a0bcaf9`.

## Code disagrees with the description

| Kit | Where | Code | Description | Likely wrong side | Decision |
|---|---|---|---|---|---|
| EMC | Skill AoE | 30% + 30% per level | 30 + 3 | Code | Fixed the code |
| FMC | Ultimate, both modes | 120% + 80% per level | 120 + 8 | Code | Fixed the code |
| Bailu | Talent flat heal | 36 + 19.6 | 36 + 21.6 | Code | Fixed the code |
| Argenti | Ultimate AoE | 96% + 8.4% per level | 96 + 6.4 | Code | Fixed the code |
| Yunli | Ultimate | 66% + 4.7% per level | 66 + 4.4 | Code | Fixed the code |
| Aha | Talent CRIT DMG, self | 12% + 1.2% | All allies 20 + 2 (ally code matches) | Code | Fixed the code |
| BlackSwan | Arcana chance | 50% + 3%, Basic ATK level | Talent: 50 + 1.5, Talent level | Code | Fixed the code |
| Rin | Skill | 90% + 9% per level | 90 + 0.9 | Description | Fixed the description |
| Aglaea | Enhanced Basic main target | 100% + 20% per level | 100 + 2 | Description | Fixed the description |
| Evanescia | Ultimate bounce | 72% + 4.8% per level | 72 + 6.8 | Unsure | Fixed the description: 4.8% |
| Robin | Concerto Additional DMG | 72% + 4.8% per level | `{{2}}` is 9 + 0.6, but the sentence reads as this damage | Description | Fixed the description |
| Jingliu_B | Talent ATK from HP | Sums every member's Max HP, Jingliu included | HP is consumed from all **other** allies | Code | Fixed the code |
| Aha | `postCompute` | Throws `Cannot read properties of undefined (reading 'element')` for some teams with an empty slot, seen in random-team tests before and after the reorder work | Read a slot that may be empty | Code | Fixed: an empty slot adds no A2 row |

## Found while converting the last ten kits

Read from the code, not checked in game.

| Kit | Where | Suspected bug | Decision |
|---|---|---|---|
| EMC | E2 checks, `nihilux?.cons \|\| -1 >= 2` | Reads as `cons \|\| (-1 >= 2)`, so Nihilux at E1 counts as E2 | Fixed |
| EMC | E2 toggle `emc_e2` | Read from the ally's form, but not offered to allies. With Nihilux, every ally got E2 | Fixed: with Nihilux, E2 is picked on one ally |
| Cyrene | Toggle `true_knowledge` | No code read it | Fixed: needed with Ode to Reason |
| Cyrene | Toggle `cyrene_hyacine` | Hidden on purpose, Ode to Sky is not implemented | Keep |
| Cyrene | Non-Heir buff, ally memosprites | Pushed once for the ally's toggle and again for the memosprite's, so it can apply twice | Fixed |
| FMC | Finality debuff count | Counted again for every ally and memosprite in `shared` | Fixed |
| RobinSP | Memosprite's Vulnerability below 6 Vibes | Uses a different scaling from the value everyone else gets | Fixed |
| RobinSP | `Eidolon 6` RES PEN entry | Applies from E2 | Fixed: E2 grants it, so the entry is now labelled Eidolon 2 |
| Welt | Ultimate's SPD Reduction | Allies get the entry; Welt's own stats only count the Imprisonment | Fixed |
| Welt | CRIT Rate and CRIT DMG added at `c >= 6` | Tooltip entries are named `Eidolon 4` | Fixed |
| Evanescia, Sparxie, YaoGuang, AventurineSP, SilverWolfSP, Pearl | E2 checks, `nihilux?.cons \|\| -1 >= 2` | Same as the EMC row: Nihilux at E1 counts as E2 | Fixed |

## Wrong talent level

| Kit | Where | Code uses | Description uses | Decision |
|---|---|---|---|---|
| SilverWolfSP | Top Loot Box from the Ultimate | Skill level | Ultimate level | Fixed: Ultimate level |

## Scaling style

`10 + 2` uses `curved` here, while 193 of 198 values with the same growth ratio use `linear`.

| Kit | Value | Decision |
|---|---|---|
| Firefly, Firefly_B | Talent | Keep: `curved` |
| Rappa, Rappa_B | Ultimate | Keep: `curved` |
| Heartlorn | Skill | Keep: `curved` |

## CRIT DMG conversions that miss late sources

Rule: a conversion counts every non-`X_CRIT_DMG` source, including late ones. These run before the `final` stage.

| Kit | Runs at | Writes | Decision |
|---|---|---|---|
| Evanescia | Global callback, weight 999 | Elation | Fixed: runs after the `final` stage |
| Evernight | Global callback, weight 99 | Memosprite CRIT DMG | Keep: a snapshot counts what is applied when it is cast |
| RMC | Character callback, weight 99 | CRIT DMG to allies | Fixed: an aura, so it is recalculated and counts later flat parts |

## Decided and applied (2026-12-27)

- Silver Wolf counts every debuff. The DEF reduction from Cyrene's Ode to Trickery (Cipher) and the debuff of Light Cone 23024 are now counted during set-up, not inside the queue. Other debuff readers see them too: Divine-Querying Master Smith, Baptism of Pure Thought and Pioneer Diver of Dead Waters.

## Decided and applied (2026-12-26)

| Kit | Was | Now |
|---|---|---|
| Huohuo, Huohuo_B | Only allies had the E6 DMG toggle | Huohuo has it too |
| Bailu | Allies' E4 stacks were read from Bailu's setting | Each unit uses its own stacks |
| Aventurine | Allies' E2 tooltip read `Self` | Reads `Aventurine` |
| HMC E4, Hanya Ultimate, Lynx Skill | Skipped memosprites | Reach memosprites. Aglaea's Ascension 2 ATK rises with Hanya's SPD on Garmentmaker |

Rin's E4 stacking applies to Rin only, per its description. No change.

## Decided and applied (second round, 2026-12-26)

| Kit | Decision | Now |
|---|---|---|
| Archer, Dahlia | Remove duplicate implants | An element the enemy is already weak to is skipped. Dahlia also stops adding a `None` weakness. Anaxa and FMC, which count weaknesses, change with it |
| Acheron | Fix E1 | E1 is checked after every slot has registered its debuffs |
| Hanya, Lynx | Conversions see the full buffs | Every slot gets the same amount. It includes SPD and Max HP added by later callbacks, and leaves out the owner's own copy of the buff |
| Luocha | Keep | Contra-Time Overture applies with Finality Chorus off |
| Anaxa | Fix | The 5-weakness check and Ascension 6 DEF PEN count weaknesses implanted by every slot |
| FMC | Fix | The E6 check and the Finality vulnerability tiers count weaknesses implanted by every slot |
| Dahlia, HMC | Fix | The Trailblazer's E4 counts the flat 50% of Dahlia's A2 and not the 24% part, and Dahlia's A2 does not count E4, in any slot order. E4 also counts Fugue's A6 Break Effect from any slot |

A later slot's implant now counts as Anaxa's Qualitative Disclosure debuff only from `post` on. Silver Wolf's E6 and E4 row now run after `post`, so they count it from any slot.

## Deferred to the buff order work

| Kit | Question |
|---|---|
| Cyrene | Ode to Trailblaze: the value and the description use 36% to 7.2%, the stat breakdown showed 30% to 6%. Fixed the breakdown |

## Found while tracing team order (2026-12-27)

Found by moving the same team into different slots and replaying the differences. All four are fixed.

| Where | Suspected bug | How it was found | Decision |
|---|---|---|---|
| Phainon, SPD lock in `post` | SPD is cleared at Phainon's turn in team order, and March 7th and Jade do not check `SPD_LOCKED`. Their SPD stays on the transformed Phainon only when they sit after Phainon. Only Hanya checks the flag | March 7th replayed, Jade from the test output | Fixed: the SPD getters ignore bonuses while locked, and the entries are cleared at the end |
| Light Cone 23068, `finality_leader === own.ID` | With finality on, the calculation throws `Cannot read properties of null (reading 'ID')` when the wearer has no memosprite and an ally has one | Reproduced: wearer plus Trailblazer (Remembrance) | Fixed: the wearer is read from the team |
| RobinSP, A2 CRIT DMG for memosprites | `0.0015 * vibes`, the owner's own entry uses `0.015 * vibes` | Read from the code | Fixed: `0.015` |
| RobinSP, A2 memosprite check | Compares the owner's ATK (`t.getAtk()`), not the memosprite's | Read from the code | Fixed: the description says the target's ATK, so it checks the memosprite's |

Order dependence that follows existing rules:

- Lushaka and Luocha's Finality Overture go to the first slot. Set bonuses with a SPD or stat threshold then follow that unit.
- With no chosen finality leader, the first finality character in the team is the leader (Light Cones 23070, 21067, 23068).
- Snapshots read the buffs applied before them (Bronya, Sunday, Sparkle, Tingyun, Astra, Robin Summeretto, Dahlia's A2, Bondmate).
- Robin Summeretto picks ATK or CRIT DMG by comparing ATK when she casts. Cerydra's Military Merit, an aura, then changes with that choice.
- Robin's Ultimate, an aura, changes with the Tingyun snapshot she reads.
- Silver Wolf's Quantum implant depends on which implant was applied first.
- Two units with the same Light Cone or set can give different values by order. This disappeared once the random teams had no duplicates, and was not replayed case by case.

Those Many Springs (Cornered, Unarmored) is not order dependent. The test renumbered its picker as if it were a team slot.

## Duplicate Light Cones (2026-12-27)

| Light Cone | Suspected bug | How it was found | Decision |
|---|---|---|---|
| The Finale of a Lie (23056) | With two wearers, only one gets the Umbra Devourer ATK bonus, and which one depends on team order. The non-stacking check covers the wearer's own ATK as well as the enemy debuff | Random teams where units of the same path share a Light Cone | Fixed |
| Resolution Shines As Pearls of Sweat (21015) | Two wearers stack two Ensnares | Raised by the owner | Fixed: the first wearer in team order holds it |

## Targeting check (2026-12-27)

Who receives each effect, measured through the engine for all 113 kits with E6, all traces and all toggles on, then compared with the description text. Light Cones and relic sets are not covered. Items 1 to 33 are fixed. The "Code" column describes the behaviour before the fix.

### Wrong recipients

| # | Kit, effect | Code | Description | Decision |
|---|---|---|---|---|
| 1 | Jade, Skill SPD +30 | Every ally character except Jade, whoever is picked. A picked memosprite gets none | The Debt Collector | Fixed |
| 2 | Aha, Emanator of Elation | The whole team, whatever is picked, even None | One ally other than Aha | Fixed |
| 3 | Heartlorn, First Mate buffs on the owner | The E6 condition is reversed | Heartlorn gets them only at E6 | Fixed |
| 4 | HimekoNova, E4 RES PEN | Reads `nova_assist`, which no toggle defines, so allies never get it | All allies | Fixed |
| 5 | Fugue, E6 Break Efficiency | Also given to Foxian Prayer recipients | Fugue only | Fixed |
| 6 | Lingsha, Ultimate Break Effect | Lingsha only | All allies | Fixed |
| 7 | March, Skill aggro | The toggle is in `teammate`, so an ally target never gets it | The shielded ally | Fixed |
| 8 | Sunday, E1 DEF ignore on a memosprite | 16% plus 40% (from code) | 40% for the summon | Fixed |
| 9 | Sunday, Technique DMG% | The whole team | The one ally Sunday targets | Fixed |
| 10 | Huohuo and Huohuo_B, Ultimate ATK | Huohuo gets it too | Excluding Huohuo | Fixed |
| 11 | Jiaoqiu, E1 DMG% | Allies only, not Jiaoqiu. The value is also 48% | Allies, 40% | Fixed |
| 12 | SilverWolfSP, E1 Vulnerability | Owner only | Enemy debuff, so the whole team | Fixed |
| 13 | Welt_B, Ultimate and Technique SPD Reduction | Owner does not count them | Enemy debuff. Already fixed for Welt | Ultimate fixed. The Technique entry read a toggle that nothing defined and is now removed |
| 14 | Luocha, A4 ATK Reduction | Owner only, affects the debuff list | Enemy debuff | Fixed |

### Memosprites missing

| # | Kit, effect | Code | Description | Decision |
|---|---|---|---|---|
| 15 | RuanMei, Skill Break Efficiency | Ally memosprites missing | All allies | Fixed |
| 16 | YaoGuang, Skill Elation | Memosprites missing | All allies | Fixed |
| 17 | YaoGuang, E2 SPD and Elation | Memosprites missing | All ally targets | Fixed |
| 18 | RobinSP, Technique DMG% | Own memosprite missing | All allies | Fixed |
| 19 | Aglaea, E2 DEF ignore and E6 RES PEN | Garmentmaker missing | Aglaea and Garmentmaker | Fixed |
| 20 | Aglaea, E1 Vulnerability | Garmentmaker missing | Enemy debuff | Fixed |
| 21 | BlackSwan, A6 DMG% | Memosprites missing | All allies | Fixed |
| 22 | BlackSwan and BlackSwan_B, E1 RES reduction | Memosprites missing | Enemy debuff | Fixed |
| 23 | Cyrene, Ode to Trickery DEF reduction | Memosprites missing (from code) | Enemy debuff | Fixed |
| 24 | Terravox, E6 Vulnerability | Memosprites missing | Enemy debuff | Fixed |
| 25 | Rappa_B, A6 Break Vulnerability | Memosprites missing | Enemy debuff | Fixed |
| 26 | Pearl, E1 Elation | Memosprites missing (from code) | All allies | Fixed |
| 27 | Hycilens, E2 DMG% | Memosprites missing | All allies | Fixed |
| 28 | Hyacine, E6 RES PEN | Little Ica missing | All ally targets | Fixed |
| 29 | Moze, Pearl and YaoGuang, additional DMG on allies' attacks | No row on memosprite talent attacks | After any ally attacks | Fixed |

### Not implemented

| # | Kit, effect | Code | Description | Decision |
|---|---|---|---|---|
| 30 | Terravox, E4 DMG taken -20% | Not implemented | Bondmate | Fixed, character only |
| 31 | March, E6 healing | No heal row | Shielded allies | Fixed: one row in March's Skill damage list per ally with the shield toggle, using their final Max HP and March's Outgoing Healing |

### Toggles that nothing defines

| Kit | Condition | Decision |
|---|---|---|
| Welt_B | `welt_tech` | Removed: Imprisonment already slows the target |
| Yukong | `sushang_c2` | Removed: left over from Sushang's kit |

### Follow-up fixes

| Kit, effect | Before | Decision |
|---|---|---|
| Cyrene, non-Heir DMG bonus | Reached memosprites | "Ally character": character only. Fixed |
| Cerydra, Military Merit additional DMG | Filter already excludes memosprite hits | No change needed |
| Astra, Ultimate additional DMG | A branch added a row for memosprite hits typed as Basic ATK; no kit has one | Character only. Removed the branch |
| Ellen, Sharkboo follow-up | Not tagged as a summon attack | Tagged |
| Super Break from a summon's hit | Ignored summon DEF ignore (Sunday E1 gave 16%) | 40%, the same as the hit itself. Fixed |

### Wording to decide

| # | Question | Where | Decision |
|---|---|---|---|
| 32 | Does "ally character" include that character's memosprite? The code is inconsistent: Gilgamesh E6 excludes memosprites, the others include them in part or in full | FMC Skill, Heartlorn First Mate, FireflySP A4, Terravox Bondmate, Dahlia E1 and E6, Sparkle A6, Bailu A6 | "Ally character" excludes memosprites, "ally target" includes them. Fixed |
| 33 | BlackSwan_B's Talent DEF ignore at 7+ Arcana applies to all allies' DoTs. The description reads as Arcana's DoT only | BlackSwan_B | Arcana only. Fixed |

## Found while changing Contra-Break (2026-12-27)

| Kit | Suspected bug | How it was found | Decision |
|---|---|---|---|
| HMC, Backup Dancer | Super Break DMG is 0 unless another source adds a multiplier. The kit writes its 100% base plus the A2 bonus into `SUPER_BREAK_DMG` and nothing into `SUPER_BREAK_MULT`, which the formula multiplies by. The description says 1 instance. In Finality its instance is also missing from the converted Super Break count | Run through the engine: HMC alone and Boothill with HMC, with and without Finality | Fixed: 100% is a multiplier entry and `SUPER_BREAK_DMG` holds only the A2 bonus. 2026-12-28: A2 moved into that same multiplier entry, so it no longer boosts other Super Break instances |

## Light Cone and relic targeting (2026-12-27)

Who receives each effect, measured through the engine for all 179 Light Cones and 68 relic sets with every toggle on, then compared with the description. Rule used: "ally character" excludes memosprites, "allies" and "ally target" include them. G1 to G29 are fixed or answered (2026-12-27). The "Code" column describes the behaviour before the fix.

### Wrong recipients

| # | Gear | Code | Description | Decision |
|---|---|---|---|---|
| G1 | Into the Next Storm (23069), Skill DMG | Added when the team has a Finality character | Added when the team has none |Fixed |
| G2 | Flowing Nightglow (23026), Cadenza DMG | Wearer only | All allies |Fixed |
| G3 | Day One of My New Life (21002), All-Type RES | Wearer only | All allies |Fixed |
| G4 | We Are Wildfire (21023), DMG reduction | Wearer only | All allies |Fixed |
| G21 | Whereabouts Should Dreams Rest (23025), Break DMG taken | Every ally | Break DMG from the wearer only. The SPD reduction is team-wide |Fixed |
| G22 | Thus Does Life Shine (23068), Dawnlight DEF ignore | Every ally | The wearer only |Fixed |
| G23 | Voyage Begins Where Roads End (23070), Contra-Break Boost and Crosslume | Any wearer of the path | Only when equipped by Trailblazer: Finality |Fixed |
| G24 | Dreamlit Actor (133), 16% Elation | The wearer can switch it on for themself | One **other** ally target |Fixed. The toggle is gone from the wearer's tabs, memosprite tab included |
| G25 | Chorus (20005) ATK and Mediation (20019) SPD, memosprites | Given with the toggle off, and 20005 skips its no-stack check | Follows the toggle and the no-stack rule |Fixed |

### Memosprites missing

For G5 to G16 the wearer's own memosprite misses the effect too, where the wearer has one (measured for the relic sets and read in the code for the planar sets).

| # | Gear | Description | Decision |
|---|---|---|---|
| G5 | Fleet of the Ageless (302), ATK | All Party targets |Fixed |
| G6 | Broken Keel (310), CRIT DMG | All Party targets |Fixed |
| G7 | Penacony (312), DMG | All other Party targets of the same Type |Fixed |
| G8 | Subspace ASC Center (330), Break Effect | All allies |Fixed |
| G9 | Diviner of Distant Reach (130), Elation | All allies |Fixed |
| G10 | Divine-Querying Master Smith (132), Comburent DMG | Ally targets |Fixed |
| G11 | Amphoreus (323), SPD | All allies |Fixed |
| G12 | City of Converging Stars (326), CRIT DMG | All allies |Fixed |
| G13 | Devil Hunter set (136), CRIT DMG | All allies |Fixed |
| G14 | Dreamville Adventure (21036), DMG | All allies |Fixed |
| G15 | Pursuit of the Wind (21056), Break DMG | All allies |Fixed |
| G16 | A Borrowed Rest for the Weary (21063), Contra-Time CRIT DMG | All allies |Fixed |

### Memosprites that should not get it

| # | Gear | Description | Decision |
|---|---|---|---|
| G17 | Messenger (114) SPD and Watchmaker (118) Break Effect | All Party characters |Fixed |
| G18 | A Grounded Ascent (23034), Era Engraved By Golden Blood (23048), Elation Brimming With Blessings (24006) | One ally character |Fixed |

### Confirmed by the owner

| # | Question | Where | Decision |
|---|---|---|---|
| G19 | Can the wearer receive the buff when they heal, target or attack themselves? The toggle is offered to other allies only | Night of Fright ATK (23017), Time Waits for No One (23013), 23034, 23048, 24006 |Yes. The wearer is offered the toggle |
| G20 | "Attacked by an ally target" raises the attacker's SPD: does this include the wearer? | Why Does the Ocean Sing (23047) |Yes. The wearer is offered the toggle |
| G26 | Does "the wearer's allies" include the wearer? The code includes them | Earthly Escapade Mask (23021) |No, teammates only. Fixed |

Take Flight Toward A Pink Tomorrow (22006) depends on a specific wearer. It was read in the code, not measured, and nothing wrong was found.

### Not about recipients, seen in the same code

| # | Gear | Suspected bug | Decision |
|---|---|---|---|
| G27 | Though Worlds Apart (23051) | The healing rows check the toggle of 23049, so they do not appear |Fixed |
| G28 | Scent Alone Stays True (23032) | The 150% Break Effect check reads the recipient's Break Effect, not the wearer's |Fixed |
| G29 | Long Road Leads Home (23035) | Charring raises all DMG taken instead of Break DMG taken and has no second stack. The wearer's Break Effect passive is missing |Fixed. Charring is now a stack count |

### Found while fixing

| # | Gear | Suspected bug | Decision |
|---|---|---|---|
| G30 | Why Does the Ocean Sing (23047) | The no-stack check looks in VULNERABILITY while the effect goes to DOT_VUL, so two wearers stack. The debuff count is also read with the recipient's slot rather than the wearer's |Fixed: the first wearer in team order holds it |
| G31 | Until the Flowers Bloom Again (23058) | The description says it cannot stack, and nothing checks that |Fixed: the first wearer in team order holds it |
| G32 | Devil Hunter set (136) | The description requires a Finality-type Innate Trace, and any wearer gets the effect |Fixed: a kit with a trace named Finality qualifies |
| G33 | Relic toggles shown for another unit | The list names 135, a wearer-only effect, and leaves out 133, which is team-wide |Fixed |

## Known limits

Decided behaviour, not bugs.

| Limit | Effect | Why it stays |
|---|---|---|
| Mydei's Ascension 6 does not count Max HP from Fu Xuan's Technique (2026-12-27) | With Fu Xuan in the team, up to 6% of her Max HP (at Skill level 10) is missing from the HP this passive reads, so CRIT Rate and Incoming Healing from it can be lower. Nothing is lost if Mydei already starts at 8,000 HP or more. Her Skill's Max HP still counts everywhere else | The app has no Technique toggle for Fu Xuan, and one would matter to Mydei alone. The pair is rare. Add the difference under custom modifiers if needed |

## Applied without the state the description asks for (2026-12-28)

Found while checking what Technique damage still receives. Checked in the engine on 2026-12-29.

| Kit | Description | Code | Decision |
|---|---|---|---|
| Rappa E1 | DEF ignore only in the Sealform state from her Ultimate | 20% DEF ignore always (15% pre-buff), so her Technique got it too | Fixed: needs Sealform, which also keeps it out of Technique damage |
| Black Swan E1 | RES reduction only on enemies with Wind Shear, Bleed, Burn or Shock | Read as 25% reduction always | Not a bug: it does not apply without Arcana or another of the four states |

## Unused code

Huohuo, Huohuo_B, Ashveil and Mydei look up the team slot with another character's ID. The result is never read, so nothing breaks. Converted kits drop the line.

## Not checked

- Numbers written directly into description text. The script cannot compare those with the code.

## Calculator and Compare differ (2026-12-27)

Read from the code while moving row damage into `core/engine/rowDamage.ts`. Not reproduced in the app. Behaviour left as it was.

| Where | Suspected bug | Decision |
|---|---|---|
| RES, corrected and fixed 2026-12-28 | Compare did not apply Absolute Weakness (Silver Wolf LV.999 E6) to Break DoT, Super Break or bonus Super Break rows; normal hits, including Break hits, were already right. The Calculator was right throughout | Done: the three calculations take the debuff list |
| Super Break totals, fixed 2026-12-28 | Compare always totalled the non-CRIT value | Done: follows CRIT and average once converted to Contra-Break, as the Calculator does. Not viewed in the app |

## Other characters' True DMG (2026-12-28), fixed 2026-12-28

Robin Summeretto, Cipher and Aha deal True DMG from a tally that is typed in, so it does not depend on another row. The rest is a share of a hit and is calculated again as a `True` row, the method Mem's Support used before it was fixed. Measured through the engine (600 random teams with gear per kit), average damage of the copy against its share of the original. Not reproduced in the app. Behaviour left as it was.

| Source | Hit copies that differ | Copy ÷ expected | Super Break copies (all differ) |
|---|---|---|---|
| Cyrene Skill Zone | 1017 of 7898 | 0.30 to 4.22 | 132, 2.08 to 7.58 |
| Tribbie E1 | 737 of 10421 | 0.37 to 6.51 | 94, 4.17 |
| Astra E1 | 26 of 2325 | 0.59 to 1.00 | 24, 4.17 |
| Firefly Afterflare E6 | 72 of 663 | 0.77 to 2.92 | 5, 5.00 |
| Phainon E6 | 0 of 159 | | 6, 2.78 |
| Seele butterfly (30% of Ultimate) | 886 of 4077 | 0.48 to 1.45 | none |
| Silver Wolf LV.999 sword (20%) | 163 of 707 | 0.71 to 8.50 | none |

Seele and Silver Wolf are compared with their main Ultimate hit, which is my reading of the text.

Rows added later get no copy, as with Mem's Support before: Cyrene 107 of 9560 eligible rows, Tribbie E1 363 of 12323, Astra E1 1 of 2757. Mostly Great Boon, Concerto, Pearl and Benediction extra hits. Phainon, Firefly, Seele and Silver Wolf were not counted.

| Decision | |
|---|---|
| Use `trueOf` for these, and copy after all rows are built | Done |

After the fix, over 600 random teams per kit with Break DoT switched on: every copy equals its share of the original (including Super Break) and no other row changed. Missed rows were counted for Cyrene, Tribbie E1 and Astra E1 only, with none found.

Owner, 2026-12-28: "the total DMG of this attack" includes extra hits from any unit, such as Concerto, Military Merit and Tribbie's own. Tribbie E1 and Phainon E6 copy them.

| Finding | Status |
|---|---|
| Astra E1 has the same wording but copied only rows of type Basic ATK, which left out those extra hits. | Fixed (owner, 2026-12-28): it now copies every damage hit in an attack that deals Basic ATK DMG, including extra hits from other effects, Garmentmaker's hits in Aglaea's Joint ATK and Rappa's Break DMG hit |
| Silver Wolf LV.999's Skill AoE had no damage type and its Talent Elation hit was Basic ATK DMG, so Astra E1 treated the Skill as a Basic ATK DMG attack. | Fixed (owner, 2026-12-28): both hits are Skill DMG, so Astra E1 does not copy the Skill. The Talent Elation hit on the Basic ATK stays Basic ATK DMG |

Silver Wolf LV.999's sword is 20% of the whole loot box over all enemies (owner, 2026-12-28), fixed. The calculator otherwise models one enemy.

## Extra hits a memosprite deals itself (2026-12-28), fixed 2026-12-28

Owner's rule: an extra hit takes the stats of whoever the text says deals it, usually "[buffer] deals". Hits that name the buffer already carry their `overrideIndex` (Robin, Tribbie, Astra, Seele, Moze, Jade, Cipher, Cerydra). Hits the attacker deals, such as Great Boon, use the attacker's stats. The exception is the memosprite's version, such as `Great Boon DMG (Mem)`: it has no `Servant` type, so it uses the owner's stats. Read from the code. Behaviour left as it was.

| Decision | |
|---|---|
| Calculate these with the memosprite's stats | Done for Great Boon (Yao Guang) and Pearl's Elation Skill extra hit. Mem's Support now follows the memosprite's buff for them |

## Damage rows that share a name (2026-12-27, traced 2026-12-28)

Totals are keyed by row name, so of two rows with the same name in one ability only the later one is counted. Found over 100 random teams with gear for each of the 113 kits, then traced with controlled toggle settings through the engine. Not reproduced in the app.

### Mem's Support (Trailblazer: Remembrance), fixed 2026-12-28

| Fault | Effect | Fix |
|---|---|---|
| The memosprite's pass registered the kit's row callbacks again, reading memosprite forms as unit forms | With a toggle on a memosprite tab, rows were listed twice, and at E0 the Trailblazer's own hits got True DMG, so the total was too high | The `post` step returns for the memosprite (`x.SUMMON_ID`) |
| Rows in the supported unit's list that belong to a teammate (`overrideIndex`) were copied too | Total too high | Only rows that belong to the supported unit are copied |

Several allies can hold Mem's Support at once (owner, 2026-12-28: rare and not very practical in play, but possible). Since the second fix, each row is copied once however many hold it.

Checked over 1500 random RMC teams with gear, memosprite toggles only on units that have a memosprite, 1307 of them with two or more holders. Before: 5147 repeated names with identical values, 111 with differing values, 252 copies for a unit without the buff. After: none of the three, and nothing changed outside the Mem's Support rows.

### Mem's Support missed hits added or replaced later, fixed 2026-12-28

Mem's Support copied the hit lists before later steps had finished them. Extra hits from other effects got no True DMG, and Blade's Ultimate, Firefly's Enhanced Skill and Sparxie's Ultimate replace their whole list, which discarded the copies. The copy now runs after every other row is built. Which unit deals a hit is read from `overrideIndex`, as before (my reading of the game text "DMG dealt by the target"; not confirmed in game).

The owner's copy now also covers `MEMO_TALENT_SCALING`. The copied rows show at the end of each list.

Checked over 3000 random RMC teams with gear: eligible hits without a copy went from 2209 to none (the count leaves out DoT and `Servant` rows, and `MEMO_TALENT_SCALING` in the old build; a separate run found no `Servant` row without its copy), with no repeated names, no copies for a unit without the buff, and nothing changed outside the Mem's Support rows.

### Super Break of a Mem's Support copy, fixed 2026-12-28

Super Break ignores a row's `multiplier`, so the True DMG copy of a Toughness-reducing hit showed the full Super Break DMG, not its percentage. The copy now takes its share of the original (see below). Checked on 2163 Super Break copies: all equal the percentage of the original. Bonus Super Break rows (`SUPER_BREAK_SCALING`) still get no True DMG copy.

### Mem's Support copies worked out from the original, fixed 2026-12-28

A copy used to be calculated again as a `True` row, so it lost what depends on the original's property. About 4100 of 39500 copies differed from percentage times original, in both directions. A copy now carries `trueOf` (the original hit and the share), and the calculator works out the original and takes the share, including Super Break, CRIT and average. The CRIT rule follows the original too, so a Break hit's copy no longer CRITs.

Checked over 3000 random RMC teams with gear: all 39487 hit copies and 2163 Super Break copies equal the share of the original in all three totals, and no other row changed. Break DoT detonations take the share on their debuff figure; a second run with Break DoT switched on matched all 39899 hit copies (405 of them Break DoT) and 2163 Super Break copies. The Compare page and the tooltips were not checked in the app. True DMG rows of other characters are calculated as before and have not been checked.

### Rarer repeats

| Rows | Likely source, not reproduced | Decision |
|---|---|---|
| `Recorded Healing DMG` | Two wearers of Time Waits for No One, both toggled on the same unit. Their values can differ, and one is dropped | Fixed: a second wearer's row carries their name |
| `... Trend Burn Detonation` | Unknown. The name carries the wearer's name, so two wearers would not clash | |
| `Warmth - Trailblazer` | Two Trailblazer forms in one random team, which the game does not allow. Nothing to fix | |

## Found while moving "of the original DMG" effects (2026-12-28)

| Kit | Where | Suspected bug | Decision |
|---|---|---|---|
| Himeko | E6 `Additional DMG [x2]` | The row and its total hold one instance, though the Eidolon gives two | Fixed: 80%, both hits on the one enemy |
| Aha, EMC, Silver Wolf LV.999 | Rows split by `multiplier: 1 / enemy_count` | A multiplier increase would add to the share instead of multiplying it. No current buff reaches these rows | |
| Cyrene | Ode to Law with Cerydra's `military_merit` set to None, and Ode to Earth with Terravox's `bondmate` set to None | The engine read slot -1 and threw, so the Calculator broke. Found by the rotation check | Fixed: no one gets the buff |
| Silver Wolf, both versions | `sw_implant` options when a team slot is empty | The list held a blank option, which turned the implant off on the Calculator but not on the Rotation page | Fixed: no blank option |
| Engine | Slot order | The same team and settings in another slot order can total slightly differently (10 of 400 random teams in the rotation check). Cause not traced | |

Checked on 2026-12-29:

- `multiplier: 1 / enemy_count` rows: unchanged, still no current effect.
- Slot order: with targets kept on the same character, 60 of 500 random teams differed, against 177 when targets were left on slot numbers. The largest differences are effects that go to the first slot (Finality Overture, Lushaka). The rest look like snapshot order or SPD thresholds following from them, which was not traced case by case.
- `Recorded Healing DMG`: reproduced with two wearers of 23013 on one unit, and fixed.
- `... Trend Burn Detonation`: not reproduced.

## Found while adding Break lines to the rotation (2026-12-29)

- With two Trailblazers in one team, which the game does not allow, the light cones that match their wearer by name (`base.NAME === own?.NAME`) put their DoT on both. Kafka's and Hycilens's detonations read every unit's list, so they would count it twice. Rotation `dot` lines read the chosen character's list only. Not changed.

## Found while mapping modifiers to abilities (2026-12-29)

- Asta's "Astral Blessing SPD Bonus" (`asta_ult`) takes its title and text from her Talent (`...talents.talent`), so the tooltip describes Charging. The value added is the Ultimate's SPD. Fixed.

## Found while checking the Aha Instant line (2026-12-29)

- Pearl's "Aesthetic Archetype" selector defaults to `'1'` but leaves Pearl out of its options, so with Pearl in the first slot it starts blank. Read in `Pearl.ts`. Fixed.

## Found while answering what Source Energy does (2026-12-29)

- Himeko • Nova's "Max Main DMG" row adds the Source Energy bonus (`source_energy >= 3`) without checking Ascension 6, which grants it. The separate "A6 Enhanced Source Energy Bounce" row does check. Also, the row's bounce count stays 9 (18 at E6) whatever the setting is. Read in `HimekoNova.ts`, not tested in game. Fixed: the setting is gone and the bonus follows Ascension 6, which also gives the Source Energy it asks for as the Ultimate is used. The bounce count is unchanged.

## Found while labelling modifiers (2026-12-31)

- Himeko's `himeko_c2` toggle (E2, enemy HP at 50% or lower) takes its title and text from Eidolon 3 (`...talents.c3`), so the tooltip describes the level bonus. Fixed: the toggle now reads Eidolon 2.
- Hanya's "E4 SPD Bonus" (`hanya_c4`) gives 20% SPD at Eidolon 4 or higher, but the kit's own text puts that SPD on Eidolon 2 ("Two Views"); Eidolon 4 ("Four Truths") only extends the Ultimate. Read in `Hanya.ts` and `text/Hanya.ts`, not tested in game. Fixed: the toggle is `hanya_c2` and unlocks at Eidolon 2.
- Aglaea's E2 DEF PEN toggle (`aglea_c2`) gives `0.15 * f.aglea_c1`: it reads the E1 toggle, so the stack number does nothing beyond on or off and the value is 15% with E1 on. The kit's text says 14% per stack, up to 3. Read in `Aglaea.ts`, not tested in game. Fixed: 14% per stack.
- Hysilens's four E1 DoT toggles (`hycilens_e6_*`) take their title and text from Eidolon 6 (`...talents.c6`), so the tooltip does not describe E1. The row labels use E1's own name. Fixed: the toggles read Eidolon 1.
- The Light Cone Thus Does Life Shine (`23068`) names "Shine Bright Like Her" as the source of both of its buffs, which is the name of `23067`. Read in `lc_conditionals.ts`. Fixed.
- Some Light Cone toggles inflict a debuff (`addDebuff`) but carry no `debuff: true`, so their card says Buff. Enemy-only effects: Mushy Shroomy's Adventures (`21064`), Until the Flowers Bloom Again (`23058`, plus the wearer's ERR), Colors for Tomorrow (`23055`, plus healing), Reforged in Hellfire (`23059`). Effects that also buff allies: Into the Next Storm (`23069`). Held by the wearer, so Buff may be right: The Finale of a Lie (`23056`), This Love, Forever's Blank (`23052_a`). Read in `lc_conditionals.ts`, not tested in game. Fixed: `21064`, `23058`, `23055`, `23059` and `23069` show Debuff; `23056` and `23052_a` stay Buff on purpose, as the wearer holds the state.
- Race to the Horizon (`22008`) and Reminiscence (`20022`) take a stack count, but the value is never multiplied by it: any count above 0 gives one stack. Read in `lc_conditionals.ts`. Fixed.
- Time Woven Into Gold (`23036`) at 6 stacks adds its Basic ATK DMG once; the passive says each stack adds it. Read in `lc_conditionals.ts`. Fixed.
- Shattered Home (`20009`) gives ATK%; the passive says the wearer deals more DMG. Read in `lc_conditionals.ts`. Fixed.
- Yet Hope Is Priceless (`23028`) ignores 16% DEF at base in the code; the passive text in `lightcone.ts` says 20%. Fixed to the passive text's 20% to 36%, not checked in game.
- A Thankless Coronation (`23045`): the toggle's second ATK bonus is not gated on 300 Max Energy. Read in `lc_conditionals.ts`. Fixed.
- Breakdown source names that are not the Light Cone's: "Maze Restaurant Forever" (`22005`, The Forever Victual), "New Melody" (`23063`, Rise and Sing), "Scene Alone Stays True" (`23032`, Scent Alone Stays True). Fixed.
- With several wearers of Dreamlit Actor, each ticked "10+ Banger" row adds its own 12% CRIT DMG: `calculate_artifact.ts` has no `checkBuffExist` guard on it, unlike most team-wide relic effects. The set's text does not say either way. Confirmed by the owner on 2026-12-31: they stack in game, so this is correct.
- Test Planar Ornament 1 (`331`) gives its higher CRIT Rate (12%) from 120% Break Effect in `artifacts.ts`; Nanoka's 4.8.52 data says 160%. Fixed.
- Heartlorn's "Overture C-Time Boost" (`heartlorn_talent`) applied whenever ticked, though Finality Overture only happens during Finality Chorus. Reported by the owner from the game. Fixed: the toggle shows and applies only with a Finality character in the team. It is not tied to the Chorus toggle, as the buff lasts 3 turns and can outlive the Chorus (owner, 2026-12-31).
- Luocha's "Luocha: Overture" (`luocha_overture`) gives the first ally 20% SPD and 30% ATK whenever ticked, with no check for a Finality character in the team. Read in `Luocha.ts`, not tested in game. Fixed: it requires a Finality character, and still applies with Finality Chorus off.
- Silver Wolf LV.999's Elation Skill rows show DMG with or without Godmode (`MEMO_SKILL_SCALING` in `SilverWolfSP.ts`). The kit's text gives the plain Elation Skill ("Pro-Gamer Move") Hidden MMR only; the DMG belongs to the Enhanced one. Found on 2026-12-31. Fixed: the rows show only in Godmode.


## Kit text compared with game data (2026-12-31)

Source: Dimbreath turnbasedgamedata. Not checked in game.

### Fixed

| Kit | What was wrong | Now |
| --- | --- | --- |
| Anaxa | Skill and Ultimate multipliers 40% and 150% at Lv.1 | 35% and 80% |
| Cipher | Skill Weaken and ATK buff scaled with level | 10% and 30% at every level |
| Lingsha_B | Ultimate multiplier 75% at Lv.1 | 90% |
| Luocha_B | E2 Shield 10% of ATK | 18% |
| Bailu, Jingliu_B | E3 and E5 level boosts on the wrong abilities | Match the game |
| JingYuan, Terravox, Welt_B | Tooltip multipliers | Match the game |
| Mydei, EMC | Fixed number in E1 and E4 text | Match the game |
| Blade | Ultimate text used the wrong placeholder for adjacent targets | Fixed |
| Sparkle, Sparkle_B, Firefly, Firefly_B | E3 and E5 level boosts on the wrong abilities | Match the game |
| Natasha, Mydei, Castorice, PMC, Pearl | Values that drifted above Lv.1 | Match the game |
| Luocha | E2 Shield 10% of ATK | 18%, as the older kit (owner, 2026-12-31) |
| Castorice | Memosprite Talent text showed its Lv.6 healing at every level | Follows the level |
| Jade | A2 and A6 swapped, so the ATK per Pawned Asset was gated on A2 | Text swapped back, ATK now needs A6 |
| Rappa | A2 text said 1 Charge (base version) | 2, per the Novaflare text on Gachabase 4.8.52 |
| Anaxa | A4 team DMG 40% | 50%, text and calculation |
| Anaxa | E4 text said 3 stacks (calculation already capped at 2) | 2 |
| Ashveil | E6 DMG 3% per Gluttony | 4%, text and calculation |
| Sushang | A4 2% per Sword Stance | 2.5%, text and calculation (the game prints it as 2%, the data is 0.025) |
| Luka | Technique text said 2 stacks of Fighting Will | 1 |

## Found while redesigning the Modifiers panel (2027-01-01)

Pre-existing, and left as is unless the Decision says otherwise. Basis: my own reading of the code, not checked in the app.

| Kit | Where | What looks wrong | Decision |
|---|---|---|---|
| Cipher | `teammate` list | Names `exposed` and `pela_tech`, neither of which is a row in the kit, so both entries are empty | Fixed: lists her team-wide toggles, Skill Weaken and E2 (owner, 2027-01-01) |
| Gilgamesh | `teammate` list | `gil_saber_buff` resolved to no row in a team without Saber; may be intended | Entry removed: the toggle is Saber's and only acts with her (owner, 2027-01-01) |
| Firefly • Afterflare | Dreamward and other rows spreading `talents.finality` | The text file defines no `finality` talent, so the row has no source label, level or tooltip title | Fixed: Dreamward reads `summon_skill` (owner, 2027-01-01) |
| Castorice | Inverted Torch row and its SPD buff | The +40% SPD row (Inverted Torch) was gated on A2 and labelled as A2; her text puts it at A4 | Fixed (owner, 2027-01-01) |
| Cipher | E4 Additional DMG | Only applied while the recorded DMG tally was above zero; it depends on the target being the Patron | Fixed: own Patron toggle (owner, 2027-01-01) |
| Cipher | E1 ATK buff | The +80% ATK gated by the E1 toggle is named "Eidolon 2" in the stat breakdown | Open |
