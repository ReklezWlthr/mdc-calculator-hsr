# Technique damage takes only battle-start buffs

Status: built, 2026-12-28.

## Problem

Technique damage lands as the battle starts, but the calculator gave it every toggled buff, including Ultimates, Skills and stacks built in combat.

## Rules

The dealer starts the battle with their own Technique. Allies used their non-attacking Techniques first. Nobody has taken a turn.

| Counts | Does not count |
|---|---|
| Non-attacking Techniques, and what they put on the team or the enemies directly | Skills or Talents a Technique casts by itself (Ruan Mei and the rest) |
| Start-of-battle passives, Light Cones and relic sets | A hit's own debuff |
| Passives that need no toggle | Other characters' attacking Techniques |
| Memosprite-on-field bonuses, when the dealer's Technique summons the memosprite | Stacks gained together with the hit |
| Seele's Amplification, Fu Xuan's Matrix of Prescience | Ultimates, Skills, follow-ups, kills, built-up stacks |

Jiaoqiu's Ashen Roast is left off: his Technique applies it along with its own damage, and nobody has tested the order.

## Yunli

Her Technique is a counter cast after battle start. It comes after everything else and before every true auto-cast, so
her pass also keeps (`LATE_OPENERS` in `battleStart.ts`):

- Luocha's Abyss Field. Luocha's Contra-Time Overture needs the Finality state and stays off.
- What a teammate's damaging or attacking Technique attaches: Pela, Serval, Hook, Natasha, Kafka, Luka, Hanya, Gallagher, Guinaifen (Firekiss), Jiaoqiu (1 Ashen Roast stack), Firefly (Fire Weakness), Asta (1 Charging stack, 2
  against Fire Weakness; inferred, since Charging comes from their Talent).

Evidence: user's in-game tests (after Luocha and Fu Xuan, before Ruan Mei) and the user's rulings on the general order.
Hanya's Burden stays off unless switched on: it triggers when an ally uses a Basic ATK, Skill or Ultimate, and it is
not known whether the counter does. The list of
Techniques was read from the kit descriptions; none of them was tested against the counter.

## Evidence

| Rule | Basis |
|---|---|
| Himeko's and Tribbie's Techniques raise the opening hit | Tested in game with Asta's Technique, 2026-12-28 |
| Other non-attacking Techniques do the same | Inferred from those two tests |
| A hit gets none of its own debuff | [KQM Pela guide](https://hsr.keqingmains.com/pela/) for Pela; the project owner's ruling for the rest |
| Fu Xuan's Matrix of Prescience raises an attacking Technique's hit | Tested in game with Mydei's Technique, 2026-12-28 |
| Everything else | The project owner's rulings, 2026-12-28 |

## How it works

`computeTeamStats` runs a second pass when a team member has Technique damage rows, with the forms filtered by `battleStartForms`. Yunli gets one more pass of her own. The result hangs on each character's stats as `BATTLE_START`. The hits in the Technique list are the second pass's rows, and the row components read its stats and debuffs. Which list a row sits in decides this, not the row's own type, because some Techniques deal Ultimate or Follow-Up DMG. Damage that ticks on a later turn (damage over time, Freeze) stays on the usual stats.

Custom modifiers and enemy settings are the user's own input and apply to both passes.

## Limits

- The Finality state is entered during combat, so the battle-start pass runs with it off. Punchline is a setting and
  applies to both passes. Damage over time keeps the usual pass, including its Contra mode.
- Only one teammate can open a fight. The calculator does not know which, so for Yunli it counts every attacking
  Technique's effect that is switched on. Switch off the ones that did not open.
- Luocha's Abyss Field on an attacking Technique other than Yunli's is untested and stays off, so those figures may read
  low.
- Lingsha E6 lowers RES whenever Lingsha is in the team, with or without Befog.
- The stat panel shows the usual stats, so a Technique tooltip can show different ATK or DMG% from it.
