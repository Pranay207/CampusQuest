# CampusQuest #115: starter campus verification

Code commit: `5c59b6c34ab4774c2842ce6f5b433fa4b679b78b`. Upstream base: `d32c085e1d717bba53afa193d8e41ace6b627db7`.

The submission consists of four files: the Tiled JSON map, an unmodified Kenney Tiny Town 1.1 tilesheet, its original CC0 notice, and two attribution rows. This branch adds evidence separately from the pull request.

## Map and preview

- 56 by 40 cells, with 16 by 16 pixel tiles (896 by 640 pixels).
- Main Gate, planted central road, Admin, an L-shaped CC-3 block, and a hostel courtyard.
- `ground`, `structures`, `details`, and an invisible `collisions` tile layer; `landmarks` and `labels` are object layers.
- `collisions` has 500 occupied cells. Zero is walkable, every occupied cell is solid. All five landmark points are connected to the spawn through walkable cells.
- The six-cell Main Gate opening and both courtyards remain clear. Buildings, fence, trees and solid props are included in the mask.
- One embedded tileset, with the relative image path `starter-tileset.png`. No absolute machine paths in the map.
- The layout is stylized; it is not a surveyed campus plan.

![Tiled 1.12.2 rendering](map-render.png)

![Phaser 3.90.0 runtime preview and checks](phaser-preview.jpg)

![Collision mask over the map](collision-overlay.jpg)

## Verification

Tiled 1.12.2 imported the JSON, exported it to TMX, exported that TMX back to JSON, and rendered the result with `tmxrasterizer`. All three commands exited zero. The four tile arrays survived the round trip unchanged. The map also opened in the Tiled editor. `map-checks.json` records tile references, embedded image resolution, footprint coverage and route connectivity.

The separate `preview.html` loads the submitted JSON and image into Phaser 3.90.0 Canvas and Arcade Physics. A 12 by 12 dynamic body collides with the actual hidden tile layer, enabled with `setCollisionByExclusion([-1])`. Eight runtime checks passed: gate crossing, Admin, CC-3, hostel, fence, tree, the full boulevard lane, and a control that temporarily disables the collider and confirms the Admin wall becomes traversable. The collider is restored after the control. The runner advances the real Arcade Physics engine using `World.singleStep()` at the configured 60 Hz, independently of browser animation timing. Each check observes 60 physics steps; the full boulevard check observes 120. End positions and blocked flags are in `phaser-checks.json`.

This is an isolated import/physics preview, not an implementation of the future CampusQuest Phaser game or native-device validation. It exercises the supplied collision data with a 12-pixel body; a future game controller still needs to attach its own collider and choose its body size. Text labels are explicitly rendered by the preview from the Tiled object layer.

Project checks passed in the contribution worktree:

| Command | Result |
| --- | --- |
| `pnpm lint` | Passed |
| `pnpm typecheck` | Passed |
| `pnpm test` | 103 tests passed: 68 shared, 9 web, 26 API |
| `pnpm build` | Passed |
| `pnpm db:validate` | Passed |

The corresponding logs are included. Local path prefixes are replaced with `$CHECKOUT`, `$EVIDENCE`, or `$TILED`; results and warnings are preserved. Local checks do not establish the GitHub Actions outcome.

## Reproduce

1. Check out this evidence branch. Open `assets/tiles/campus-starter.json` in Tiled 1.12.2. Its image resolves from the same directory.
2. To render a PNG, run `tmxrasterizer assets/tiles/campus-starter.json campus-preview.png` from the checkout root.
3. To run the separate physics preview, serve the checkout root with `python -m http.server 8000 --bind 127.0.0.1`, then open `http://127.0.0.1:8000/docs/contribution-evidence/Pranay207-issue-115/preview.html` and click **Run physics checks**. This preview uses a version-pinned CDN copy of Phaser, protected by SRI; its bytes were verified against the npm package used locally (`phaser-source.json`). Network access to the CDN is needed.
4. Click **Show collision overlay** to inspect occupied cells. The square can be moved with the arrow keys when the automated checks are idle.

## Asset source

Kenney, [Tiny Town 1.1](https://kenney.nl/assets/tiny-town), CC0. The committed image is byte-identical to `Tilemap/tilemap_packed.png` in the [author's OpenGameArt archive](https://opengameart.org/sites/default/files/kenney_tiny-town.zip).

- Archive SHA-256: `9768692dccff1d706408a5aedd6ca4f6cd1409506cbc84cb2f862919764be977`
- Tilesheet SHA-256: `3a54d99ecde790d4fdea207a3644cf130fc56fa838f1beb1507c185a95b8e902`
- Original license notice: `assets/tiles/starter-tileset.LICENSE.txt`.
