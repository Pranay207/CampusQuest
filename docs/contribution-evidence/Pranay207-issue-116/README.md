# CampusQuest #116: Eats directory

Implementation: `80a0d65fbaab4e792f5dcd7475551967bde3cbeb`. Upstream base: `d32c085e1d717bba53afa193d8e41ace6b627db7`.
This branch carries evidence separately from the nine-file code submission.

## What is implemented

The existing Eats route now renders all seven places and seven menu items from
the checked-in Prisma seed. The typed local data keeps the same category, hours,
menu and location fields and uses prefixed local IDs. Search includes menu names
and landmarks; category filters include a useful empty state and reset.

Every place opens a native modal drawer with seven days of hours, prices,
coordinates, address and Campus Lore placeholders. Missing days are explicitly
unlisted. Overnight hours belong to the day they open and show "next day".
Availability badges are labelled as sample schedules, not live business status.
All four future actions are disabled with explanations. No reviews, lore, photos
or live API responses are fabricated.

## Actual browser checks

`browser-checks.json` records the observed production UI at `/eats` in Chromium:

- All seven detail sheets match their selected card, have seven hour rows,
  four disabled future actions, and no horizontal overflow.
- Close button, Escape and backdrop dismissal work. Escape restores the trigger
  focus and body scrolling. Forward and reverse Tab remain inside the modal.
- Food category gives two results; normalized menu search gives one; an unmatched
  query shows the empty state; Clear filters returns all seven results.
- List and drawer checked at 320, 390, 768, 1024 and 1280 CSS-pixel widths.
- Existing day/night switch styles the new feature. No console errors were captured.

Static screenshots use the reduced-motion preference to avoid intermediate
animation frames in the preview. The temporary media and viewport overrides
were reset and the preview tabs closed. These are genuine viewport screenshots;
full-page browser capture was unavailable. No screenshot editing or synthetic
UI was used. The guest authentication endpoints ran from the actual API locally;
the directory itself uses local seed fixtures. Live places API integration,
PostgreSQL persistence and native phone-device testing are outside this preview.

## Screenshots

| Desktop list (scrolled) | Desktop detail |
| --- | --- |
| ![Desktop list](desktop-list.jpg) | ![Desktop detail](desktop-detail.jpg) |

| Mobile list | Mobile detail |
| --- | --- |
| ![390px list](mobile-list.jpg) | ![390px detail](mobile-detail.jpg) |

| Mobile hours and menu | Night directory |
| --- | --- |
| ![Hours and prices](mobile-hours-menu.jpg) | ![Night mode](mobile-night-list.jpg) |

## Validation

Node.js 22.24.0 and the repository-pinned pnpm 9.15.4 were used.

| Command | Local result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Passed; no dependency or lockfile changes |
| `pnpm lint` | Passed |
| `pnpm typecheck` | Passed |
| `pnpm test` | 120 passed: 68 shared, 26 web, 26 API |
| `pnpm build` | Passed |
| `pnpm db:validate` | Passed |

Seventeen added tests check the seed/schema contract, exact overnight boundaries,
missing and closed days, prices, search and rendering. Existing Fastify/Prisma
deprecation warnings remain in the logs. Local machine path prefixes are
redacted; results and warnings are preserved. GitHub Actions is verified separately.

## Reproduce

1. Check out the implementation branch and run the pinned `pnpm install --frozen-lockfile`.
2. Start the repository API with a local `SESSION_SECRET`, then `pnpm dev:web`.
3. Open `/eats`, select a card, check all three dismissal actions, and try search
   and category filters. No account or live places service is needed for the local directory.
4. Check the feature at phone and desktop widths and use the existing night switch.

Existing repository sprites, fonts and theme tokens are reused with their
original attribution entries retained. No new third-party asset or dependency is added.
