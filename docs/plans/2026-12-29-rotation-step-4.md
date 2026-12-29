# Plan: Rotation step 4

Owner's go-ahead: 2026-12-29. Spec: `docs/specs/2026-12-27-rotation-design.md`, section 4.1.

| Slice | Content | Check |
|---|---|---|
| 1 | `dot` and `break` lines in `rowDamage.ts` and `calculate.ts` | `scripts/kit-compare/rotation.js`: DoT lines against the shared row figures, break lines against `computeBreakDamage` |
| 2 | Both as choices in an attack line's ability list | Type check, then use it in a copy of the app |

A `dot` line counts one tick of every DoT the chosen character has on the enemy (`DOT_SCALING` rows they own, Break DoT included). Teammates' DoTs are not counted. A `break` line counts the character's own Weakness Break hit.

## Result (2026-12-29)

- `scripts/kit-compare/rotation.js`, 1500 random teams with every DoT switched on: no failures; 896 had DoT damage.
- `scripts/kit-compare/snapshots.js`: no failures.
- Used in a copy of the app with Kafka: a DoT line with one and two DoTs and with none, a Break line, and changing a line's type.
