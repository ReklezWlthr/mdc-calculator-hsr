# Plan: Rotation step 2

Owner's go-ahead: 2026-12-28, without a workshop or test case files. Spec: `docs/specs/2026-12-27-rotation-design.md`.

| Slice | Content | Check |
|---|---|---|
| 1 | Types, settings resolver, rotation calculator | A line that copies the Calculator equals the Calculator's totals, over random teams with gear. One state override and one line override worked by hand. Timing |
| 2 | Storage with the current and saved teams | Data saved without a rotation still loads |
| 3 | The Rotation page | Type check, then use it in a copy of the app on another port |

Left for later steps: `cast` lines and held snapshots (3), `dot` and `break` lines (4), Compare and its setup picker (5).

Not covered in this step: the spec's battle-start values (Mydei's Ascension 6) follow each line's settings.
The page reads the current team directly. The spec's "takes a setup as input" comes with the setup picker in step 5.

## Result (2026-12-28)

- `scripts/kit-compare/rotation.js`: no failures over 300 teams. 30 different lines take about 250 ms.
- Page used in a copy of the app with four characters: state and line changes, custom modifier add and delete (including a memosprite one), Copy of Calculator, reload, Light Cone blocks, memosprite tab, drag to reorder by keyboard, duplicate, giving selected lines a state. One ability's totals matched the Calculator exactly.
- Not seen on screen: relic modifier blocks with relics equipped.

### Worked by hand

Castorice Basic ATK, main hit, level 1 enemy with 0% RES, four characters without relics or Light Cones.

`HP x 50% x (1 + 80% DMG) x DEF 100/121 x RES x vulnerability 130% x toughness 90%`

| Case | HP | RES multiplier | By hand | Page |
|---|---|---|---|---|
| Normal | 3,044 | 1.44 (Lost Netherland 20% and Numinosity 24% RES PEN) | 3,815 | 3,815 |
| State or line with Numinosity off | 3,044 | 1.20 | 3,180 | 3,180 |
| Line with custom HP +5,000 | 8,044 | 1.44 | 10,080 | 10,081 (read with Numinosity also off: 8,401) |

The 1 DMG difference comes from HP being shown rounded. The same line's Tribbie extra hit also rises, because Tribbie's passive adds 9% of the team's Max HP.
- The row ticks and line selection use the app's `CheckboxInput`, which cannot be operated from the keyboard.
