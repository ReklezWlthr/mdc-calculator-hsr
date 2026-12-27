# Contra-Break DMG follows the ALL-FOR-FIREFLY rules

Decided by the owner on 2026-12-27: follow the fan simulator [ALL-FOR-FIREFLY](https://github.com/Phap-Lee/ALL-FOR-FIREFLY) (`docs/ENGINE.md` section 5zh, `src/core/damage.ts`, `src/core/constants.ts`). Started without a workshop or test case files, on that decision. It replaces the half-of-Break-level formula of `aa71191`.

The source is beta 4.8.51 data. Its level multiplier of 1600 comes from a leak with no link. Nothing was checked in game.

## Rules

| Case | Formula |
|---|---|
| Contra-Break attack | 1600 x multiplier x Toughness Reduction / 10, with Weakness Break Efficiency |
| Break DMG upgraded to Contra-Break (Weakness Break, talent Break DMG) | 1600 x multiplier x (0.5 + Max Toughness / 40). A kit's toughness cap still applies |
| Both | No element multiplier. Can CRIT. Takes Contra-Time bonuses, DEF PEN and Vulnerability |
| A Contra-Break attack's Basic ATK, Skill, Ultimate and Follow-Up ATK bonuses | Not applied: CRIT Rate, CRIT DMG, DEF PEN, RES PEN, Vulnerability (DMG Boost never applies). Talent bonuses still apply, so Trailblazer E6 counts. Upgraded Break DMG was left as it was; no upgraded row on the site has one of these types |
| Converted Super Break | Also takes no Basic ATK, Skill, Ultimate or Follow-Up ATK CRIT or DEF PEN: the sim's `superBreak` requests carry no such tag. Unconverted Super Break is unchanged |
| Super Break of a unit that its own kit put in Finality: Contra-Break | 1600 x Toughness Reduction / 10 per Super Break source. No Super Break multiplier, DMG bonus, DEF PEN or Vulnerability |
| Super Break of an ally who only has upgraded Break DMG | Unchanged Super Break |

The own-state units are Boothill, Rappa, Lingsha, Firefly • Afterflare and the Trailblazer (Finality) in Break mode (`CONTRA_BREAK_STATE`).

## Assumptions

- Only level 80 is known. Other levels follow the Break level curve, scaled to 1600 at level 80 (`contraBreakLevel`).
- A Super Break source is one non-zero entry in the Super Break multiplier lists, so a custom modifier counts as one source.

## Checked

- Hand-computed values for each rule, run through the engine functions: 12 of 12 pass.
- Type check and production build pass.
- Real teams through the engine at level 80: Boothill with Fugue counts 1 source and Rappa with Fugue counts 2. Converted over normal Super Break is 0.425 for Boothill, which is 1600 / 3767.55.
- The Trailblazer (Harmony) Super Break gave 0 and is fixed (`docs/kit-findings.md`). It now counts as 1 source, and 2 with Fugue.
- Not checked: the screens in a browser, and any number against the game.

- Ability hits against type bonuses (2026-12-27): 9 failed before the change, 12 of 12 pass after. Contra-Time and upgraded Break DMG keep their bonuses.
- Converted Super Break against type bonuses: 18 failed before the change, 24 of 24 pass after. Unconverted Super Break keeps its type DEF PEN.

## Finality Leader (same source, 2026-12-27)

- The Leader is the Finality character in slot 1, or without one there the first Finality character in the lineup. The Finality Leader picker is removed, and a stored choice is ignored.
- Only the Leader's Finality Skill applies: Firefly • Afterflare's Break Effect and Dreamward SPD Reduction (also needs Finality Chorus now), and the Trailblazer's SPD and Contra-Time Vulnerability.
- Passives that work while a character is on the field stay for everyone, including the two 15% base Contra bonuses, now labelled `Talent` instead of `Finality Skill`.
- Checked: both lineup orders of Firefly • Afterflare and the Trailblazer through the engine, with and without a stored choice, 16 of 16 pass. The screen was not checked.
