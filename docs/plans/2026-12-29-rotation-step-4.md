# Plan: Rotation step 4

Owner's go-ahead: 2026-12-29. Spec: `docs/specs/2026-12-27-rotation-design.md`, section 4.1.

| Slice | Content | Check |
|---|---|---|
| 1 | `dot` and `break` lines in `rowDamage.ts` and `calculate.ts` | `scripts/kit-compare/rotation.js`: DoT lines against the shared row figures, break lines against `computeBreakDamage` |
| 2 | Both as choices in an attack line's ability list | Type check, then use it in a copy of the app |

A `dot` line counts one tick of every DoT the chosen character has on the enemy (`DOT_SCALING` rows they own, Break DoT included). Teammates' DoTs are not counted. A `break` line counts the character's own Weakness Break hit.
