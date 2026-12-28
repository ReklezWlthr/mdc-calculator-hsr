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
- Page used in a copy of the app with four characters: state and line changes, custom modifier add and delete, Copy of Calculator, reload, Light Cone blocks, memosprite tab. One ability's totals matched the Calculator exactly.
- Not done: a calculation by hand (equality with the Calculator stands in for it), relic modifier blocks on screen.
- The row ticks and line selection use the app's `CheckboxInput`, which cannot be operated from the keyboard.
