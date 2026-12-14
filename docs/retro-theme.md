# Retro theme

The app shell sets `data-theme="day"` or `data-theme="night"`. The theme button persists the choice in `localStorage` under `campusquest-theme`; it also works when browser storage is unavailable.

`apps/web/src/styles/theme.css` defines surface, card, text, border, focus, and semantic colors. Tailwind v4's inline `@theme` exposes matching utilities such as `bg-surface`, `text-ink`, and `text-open-green`. NES.css is imported into the components layer before these overrides so normal body text uses JetBrains Mono. Press Start 2P is reserved for headings and short accents.

## Components

```tsx
import RetroButton from '../components/RetroButton';
import RetroCard from '../components/RetroCard';

<RetroCard as="section" variant="primary" aria-labelledby="quest-title">
  <h2 id="quest-title">Your next quest</h2>
  <p>Use a readable body font for descriptions.</p>
  <RetroButton variant="success" onClick={startQuest}>
    Start quest
  </RetroButton>
</RetroCard>;
```

Both components accept `neutral`, `primary`, `success`, `warning`, and `error` variants, plus `className` and native HTML attributes. Cards default to `article`; callers supply the heading level and label. Buttons default to `type="button"` to avoid accidental form submission; pass `type="submit"` explicitly for form actions. Native button props include `disabled`, `ref`, and ARIA attributes.

## Verification evidence

- [Desktop day](screenshots/retro-theme/desktop-day.jpg) and [desktop night](screenshots/retro-theme/desktop-night.jpg): 1028 × 712.
- [Mobile day](screenshots/retro-theme/mobile-day.jpg) and [mobile night](screenshots/retro-theme/mobile-night.jpg): 360 × 712.
- [Browser observations](screenshots/retro-theme/browser-checks.json): all five routes in both themes at 360 px, theme persistence, role guards, history navigation, and navigation resetting a previously scrolled page to the top.

The recorded contrast sample covers the Explore page's text, headings, enabled buttons, navigation, and badges. Its minimum ratios were 4.95:1 by day and 6.06:1 by night. This sample does not certify every possible component state. Google Fonts loaded during the browser checks; system monospace remains the fallback when that service is unavailable.

These are frontend placeholder screens. The checks do not establish database-backed listings, real opening hours, map functionality, or production authentication. Existing sprite credits are retained in `assets/ATTRIBUTION.md`.

## Validation after the upstream update

On 14 December 2026, application commit `86db114` included upstream main `32f9d7d` and passed `pnpm db:validate`, `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, and `pnpm build`. The test run passed seven frontend tests, one API test, and one shared-package test. These command results supplement the browser evidence above; they do not repeat the earlier visual checks or establish live backend behavior.
