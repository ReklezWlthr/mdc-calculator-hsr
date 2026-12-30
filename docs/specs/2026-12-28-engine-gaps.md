# Formula gaps against ALL-FOR-FIREFLY

Decided by the owner on 2026-12-28: close the gaps found against `docs/ENGINE.md` of [ALL-FOR-FIREFLY](https://github.com/Phap-Lee/ALL-FOR-FIREFLY). Started without a workshop or test case files, on that decision. Nothing was checked in game.

## Rules

| Rule | Detail |
|---|---|
| "X% of the original DMG" effects multiply | Marked `original: true` on their MULT entry: Evernight E1, Rin E2, Hearthlorn E6, Himeko • Nova E2, Yao Guang E4, Hysilens E1. "Multiplier increases by X% of its original" stays additive |
| The same effects written on a hit | Acheron, Castorice, Silver Wolf LV.999 (Hidden MMR), Tribbie E2, Terravox E2 (damage only), Feixiao E1, Gilgamesh's buff on Saber, Himeko E6 and every DoT detonation use `ofOriginal`, which multiplies. `multiplier` adds with multiplier increases |
| Anaxa E6 covers every kind of DMG he deals | New `FINAL_DMG` stat: hits, Weakness Break, Break debuff, Super Break |
| Super Break takes elemental Vulnerability | As Weakness Break already did |
| Enemy DMG reduction applies to every formula | Weakness Break, Break debuff and Super Break now too |
| Weakness Break Efficiency is capped | Total multiplier of 3 |
| Break debuff stacks | Wind Shear up to 5. Entanglement has a 1 to 5 selector on the Break card; Compare still shows 1 |
| Firefly • Afterflare E2 fixed Toughness Reduction | Gives no Super Break, so its row is removed. The E2 text mentions none |
| The Dahlia E1 fixed Toughness Reduction | Same rule (removed 2026-12-31): the row and its toggle are gone. The Talent multiplier part of E1 is unchanged |
| Trailblazer (Harmony) Ascension 2 | Part of the Backup Dancer instance's own Super Break multiplier, so other sources no longer get it |

Break DMG and Super Break DMG bonuses now add in one bracket, as the simulator does (owner's decision of 2026-12-28, replacing the 2026-12-26 one to multiply). Not verified in game.

## Checked

- Formula checks: 16 failed before the change, all pass after.
- Real teams through the engine: Trailblazer (Harmony) with Fugue, Anaxa, Firefly • Afterflare, Evernight with Castorice, Rin with Seele, 7 of 7 pass.
- Type check passes. The screens were not checked in a browser.
