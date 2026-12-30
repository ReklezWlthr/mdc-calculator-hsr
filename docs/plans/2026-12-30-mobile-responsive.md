# Mobile responsive layout: plan and estimate

Status: parked (Dec 30th, 2026). Not approved, nothing built.

The plan and sizes are our own analysis, not from a reference.

## Where it stands

- The app is forced to a minimum width of 1440px (`pages/_app.tsx:36`) and uses no responsive breakpoints.
- 64 of 93 component files have fixed widths, column grids or hover tooltips.
- All modals share one wrapper (`src/presentation/components/modal.tsx`), but many set their own widths.
- Tooltips open on hover only (`src/presentation/components/tooltip.tsx`).
- Dragging uses dnd-kit `PointerSensor` with no touch sensor (`components/rotation/line_list.tsx`, `modals/buff_order_modal.tsx`).

## Approach

- Add phone-only overrides (`max-md:`) and leave the desktop classes alone.
- Move the minimum width from `_app.tsx` to page level, and lift it only on phones for finished pages, so every stage can ship.
- Start with the Damage Calculator: its 9-column tables, modifier panel and tooltips settle the patterns.

## Stages

| Stage | Contents | Size | Changed lines |
|---|---|---|---|
| 1. Foundation | Menu drawer, tap-friendly tooltips, modal sizing, screen height with browser bars, input sizes (iOS zooms small inputs), viewport | M | 150 to 250 |
| 2. Damage Calculator | Page and tables | L | 300 to 500 |
| 3. Team Setup | Stacked columns, relic cards | S | 100 to 150 |
| 4. Card pages | My Characters, My Builds, Relic Inventory, Import / Export | M | 250 to 400 |
| 5. Modals | The remaining ones of the 22; pull forward as pages need them | L | 300 to 500 |
| 6. Rotation and Compare | Densest pages, plus touch dragging | L | 500 to 800 |

Total: about 1,600 to 2,600 changed lines, 2 to 5 hours of Claude's working time. Stages 1 and 2: 35 to 80 minutes (about 24 build-and-check steps in all, 5 to 12 minutes each). User testing and review are extra and likely set the calendar time. Rough until stage 2 is done.

Recommendation: build stages 1 and 2, then decide on the rest.

Also update the About > Notes line that says mobile and vertical screens are not recommended.

## Open questions

1. Phones only, or tablets too? Recommended: phones only.
2. Can Rotation and Compare stay desktop-only for now? Recommended: yes (drops stage 6).

## Before starting

- Demand is unknown. The device breakdown in Google Search Console, if in use, shows the phone share of search traffic.
- Data is stored in the browser, so a phone starts empty until a UID or backup import.
- Layout can be checked at phone width; tapping and dragging need a real phone.
- Merge `feat/rotation` into `main` first and work on a separate branch (it was 17 commits ahead and touches many of the same files).
- Tap targets: at least 24×24 CSS px ([WCAG 2.2, 2.5.8](https://www.w3.org/TR/WCAG22/#target-size-minimum)).
