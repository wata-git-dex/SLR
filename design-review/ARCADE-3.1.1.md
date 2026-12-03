# SLR 3.1.1 / Arcade 0.5.3

Cyrus authorized publication after requesting the launch repair, per-control shadows, header/status-area blend, games-first shelf, removal of Retro Green, larger phone covers, search/order and saved Grid/Slider options, plus desktop/laptop/iPad Floating optimization.

## Findings and changes

The user's first Arcade launch reached the slow-loading message; explicit Retry succeeded. In a separate live browser check, first loading eventually succeeded and a subsequent launch was quick. A permanent failure cause was not established. The launch lifecycle now has a bootstrap message, explicit module-import errors, a repeatable exact-origin/source readiness handshake, bounded startup probes, a rearmed timeout and refreshed entry URL for explicit Retry. Close cancels pending startup; stale blank-frame loads do not close a fresh launch. Cached game modules remain versioned. No automated navigation-retry loop or credential transfer.

Floating loses the broad bottom gradient and retains shadows only on individual controls. Dark header backing gradients from black to the existing app background; safe-area inset ownership is unchanged. At 740px and up, right-side actions form a low horizontal group. Smaller widths retain the vertical stack. Position/size changes no longer animate through each other during resize. Classic remains available.

Grid/Slider is an additive field in the existing device display-preference record; old records default adaptively. Search and A–Z are local. Hosted games stay full color, including when a legacy Retro Green preference exists. Console/Handheld styles remain. Games precede Arcade Progress. Phone covers enlarge the artwork, and Slider uses native horizontal scroll snapping with previous/next controls. Scores, round serialization, engines, identity and API boundaries remain unchanged.

## Validation and release scope

157 source tests pass, including failure/retry/readiness origin guards, late/blank-frame races, preference compatibility and the exact offline module graph. Browser fixture checked nine game launchers and Escape map/sector entry, Grid and Slider, search and no matches, A–Z, reload persistence, a terminal Rat Break score save/return, and Arcade entry/exit. A long automation batch hit the browser-tool timeout; checks resumed from the observed game state. No unresolved game failure was found.

Floating viewport checks: 320×568, 393×852, 640×900, 768×1024, 820×1180, 1024×768, 1280×800 and 1440×900. No action overlap, page horizontal overflow or out-of-viewport controls after the transition fix. Horizontal arrangement starts at 740px. Grid/Slider checked at 320, 820 and 1440px with overflow limited to the intended shelf. Dark header backing and absent wide fade verified through rendered styles. Physical iPhone/iPad safe-area, touch swiping and keyboard acceptance remain for device playtesting.

Main cold startup adds no provider requests. Arcade remains lazy: one new tiny local catalog module when opened. Readiness probes are messages, not network requests. Explicit Retry reloads only the entry document; modules retain their version cache. Worker installation keeps main-app routes excluded and activation idle/explicit. No backend or push campaign changes. No game-score migration or deletion.

Baseline main: `24bd34d63775ec19f06c088f1a3948057204402e`. Only these requested files belong to this release. Canonical host: https://labrats.saltyviewfinder.com/ . Preserve later Notion sync data. Rollback by reverting this release commit; no backend rollback or data restoration. Exact publication and hashes: workspace `output/slr-arcade-shelf-release-3.1.1.json`.
