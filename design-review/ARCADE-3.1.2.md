# SLR 3.1.2 / Arcade 0.6.0

User authorized device/input/save verification, repairing first Arcade entry requiring Retry, improving framed cartridge presentation in Grid/Slider, and publishing when ready. User clarified that the installed Home Screen app is already current. This is a hosted PWA release; no native distribution or backend change.

## Changes

The host configures a new iframe destination before attaching it on every launch and Retry; a previous blank or stale child window cannot complete the new handshake. Previously the hidden blank frame was reused and navigated synchronously. The exact iOS failure was not reproduced in the browser fixture, so this is a startup hardening fix, not a claim of physical-device acceptance. Startup game code is bundled from 21 source modules into one 142,048-byte runtime (51,874 bytes gzip), avoiding the cold module waterfall. Static hosting remains intact, dependencies are locked and install scripts disabled. The worker precaches the exact new runtime and activates updates only on the existing idle/explicit path.

Pointer ownership prevents a second finger from stealing paddle drag or cancelling the first. Action source sets preserve movement while another touch or keyboard key releases. Pointer cancel/lost capture, pause and disposal release held controls. Engines, scoring rules and storage keys are preserved. Embedded safe-area ownership moves to the parent; the child has no duplicate padding. Standalone play retains env-inset fallback.

Game cards now have a subtle themed housing containing art, title, Play and best score. Both shelf modes, search, ordering and Console/Handheld are retained. Games remain above Arcade Progress. Floating controls and Classic are unchanged; larger layouts were rechecked.

## Evidence

165 automated checks pass. These include startup lifecycle and stale child races, touch ownership and simultaneous controls, all nine engines through store re-instantiation and owner isolation, score dedup/corruption/storage failure checks, the existing 900 randomized rounds and 180 checkpoint/resume rounds. Bundle source freshness, exact offline entry graph and install without lifecycle scripts verified.

Isolated fixture browser: all nine games start and pause on 393x852; saved rounds reopen on iPad-sized viewports. Full parent reload preserves a paused Rat Break round and existing 125-point best. Escape Resume Saved restores its paused adventure. Slider Next moves scrollLeft 344px without launching a game; Grid, search, A–Z, narrow 320px no page overflow, and entry/exit/re-entry pass. Landscape 852x393 canvas and all Escape controls fit; tablet 820x1180 and 1180x820 and desktop 1440x900 controls remain inside viewport. Simulated top 59px/bottom 34px safe areas produce a 759px iframe at 393x852; controls remain inside that usable space. Native swiping, multitouch feel, physical sensor rotation, installed-app offline/restart and Home Screen first-load need user-device acceptance.

Browser automation logs showed a MutationObserver non-Node error during some injected observation operations, as on the previous release. Local page error-event diagnostics remained empty; no failing app action was observed. Do not treat that automation message as a confirmed application defect or ignore a future physical report.

## Boundaries and efficiency

No backend/provider/API changes, identity changes, rating or mix writes, cross-device sync, push campaign or score migrations. Scores and checkpoints remain per Rat on each device. Main app startup adds no request; Arcade remains lazy. One game-code request replaces 21 modules, with no polling or automatic navigation loop. Read-only portability scan is saved in workspace output/slr-arcade-device-audit-20261204.json. Adoption evidence updated in arcade/docs/native-readiness.json.

Baseline main 9a00981ef27d817dd32779192a5b0c9cc713b736. Rollback by reverting this release commit; no data restoration required. Runtime exact hashes are in arcade/docs/build-manifest.json and docs/runtime-build.json. Physical device acceptance is explicitly pending.
