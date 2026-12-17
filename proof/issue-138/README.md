# CampusQuest #138 review evidence

Component commit: `e39447f2332710d8965fcc35431c873b4275a645`

`dialogue-demo.gif` contains 42 actual browser captures of the component running in a local Vite fixture. It shows typing, Space to reveal text, Enter to advance, keyboard reply selection, the new dialogue branch, and Escape returning focus to the opener. The viewport is 1280 x 720. Idle gaps are shortened, and the GIF uses a shared palette. The fixture uses 95 ms per grapheme for visible recording; the component default is 28 ms.

`desktop-replies.jpg` shows the focused reply and quick actions. `mobile-375.jpg` uses a 375 x 812 emulated viewport. `browser-checks.json` records the measured widths and scrolling checks at 375 x 812 and 320 x 568, including the night theme and keyboard focus reaching the final action after long text. The original captures are preserved locally.

The campus scene and vendor portrait are existing repository assets. Their original credits remain in `assets/ATTRIBUTION.md`.

## Reproduce the fixture

Use a checkout of the component commit above with dependencies installed. Copy `fixture/dialogue-preview.html` to `apps/web/dialogue-preview.html` and `fixture/dialogue-preview.tsx` to `apps/web/src/dialogue-preview.tsx`. Run:

```sh
pnpm dev:web --host 127.0.0.1 --port 5188
```

Open `http://127.0.0.1:5188/dialogue-preview.html`. The fixture exposes the reusable component with example dialogue and caller-supplied action URLs. Remove the two temporary preview files after reviewing it.

## Validation

The component branch passes `pnpm lint`, `pnpm typecheck`, `pnpm test` (131 tests, including 20 new dialogue interaction tests), and `pnpm build`. Formatting and Git whitespace checks also pass. Browser checks covered keyboard focus and activation, branch changes, close/focus restoration, wrapping of unbroken text, and scrolling to the last action. Responsive checks used emulated viewports.
