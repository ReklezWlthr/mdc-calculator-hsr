# Plan: Rotation step 3

Owner's go-ahead: 2026-12-28. Spec: `docs/specs/2026-12-27-rotation-design.md`, section 4.2.

| Slice | Content | Check |
|---|---|---|
| 1 | Holding in `effectQueue.ts` (rules in `core/engine/snapshots.ts`), carried from line to line in `calculate.ts` | `scripts/kit-compare/snapshots.js`: capture, hold, recast, off and on, target change, cast line, for every snapshot effect. `compare.js --rows` over all kits unchanged |
| 2 | `cast` lines on the page | Type check, then use it in a copy of the app |

Held values are grouped by effect, recipient and entry name, not by stat name: Robin • Summeretto picks ATK or CRIT DMG by a comparison, and that choice is part of what is held. A recipient that gets nothing from the effect loses its held value, which covers both a target change and off and on.

## Result (2026-12-28)

- `scripts/kit-compare/snapshots.js`: no failures over 377 cases, 15 effects.
- `compare.js --rows`, all 113 kits against the previous commit: identical with nothing held.
- `scripts/kit-compare/rotation.js`: no failures over 1500 teams.
- Jingliu (pre-buff) ATK from team HP is capped on the test gear, so the script never saw its value move. Tested once with teammates below the cap: captured 868.61, held at 868.61 after their gear was added (fresh cast 1,349.79), and 1,349.79 after a recast.
- Cyrene's values did not move in that script either; her Ode to Trailblaze was tested by hand (held ATK 842.7 while a fresh cast gave 967.9).
- Page used in a copy of the app: held buffs with their source line, a cast line, a cast line whose buff is off, adding a cast, changing the character, no character chosen, empty team.
- No snapshot effect in any kit writes anything other than stat list entries.

## Changed after use (2026-12-28)

The recast box on ability lines was removed: it did the same job as a cast line. A cast line takes one buff again while the others stay held, so two buffs that read each other (Evernight and Sparkle's CRIT DMG) include each other after a cast. `rotation.js` compares state and line changes with the Calculator only when one buff at most is held.

## Settled with the owner (2026-12-28)

- A held buff is cast again on a line that changes a setting which changes its amount (`reads` on the effect): Fugue's A6 stacks, Robin • Summeretto's Vibes, Sparkle's Cipher, Cyrene's Ode to Trickery and Evernight's Ode. Each was tested by changing it on a line. Going back to the old setting casts again with that line's stats.
- The Buff Order window on the Rotation page says the order applies to buffs cast at the same moment.
