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

## Unused code

Huohuo, Huohuo_B, Ashveil and Mydei look up the team slot with another character's ID. The result is never read, so nothing breaks. Converted kits drop the line.

## Not checked

- Effects that should be team-wide but are only applied to the owner, or the reverse. This needs a reading of each description.
- Buffs that reach memosprites when they should not, or the reverse.
- Numbers written directly into description text. The script cannot compare those with the code.
