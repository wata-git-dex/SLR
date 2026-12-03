# SLR Rat Arcade — 0.4.0

Hosted under https://labrats.saltyviewfinder.com/arcade/ as a separate static module. SLR 2.0 owns this release. Settings and The Lab link here; Exit Arcade returns to SLR. No native release or backend deployment is part of this change.

## Run and verify

From the SLR repository: `python3 -m http.server 8996 --bind 127.0.0.1`. Open `/arcade/?dev=1` for isolated test saves and no worker registration. `node --test arcade/games/*.test.mjs` runs 76 game/storage/lifecycle tests. The full SLR suite also covers existing ratings, identity, mixes, achievements, push and navigation.

`qa.html` is an explicit no-storage renderer diagnostic, not part of offline installation. It exercises each renderer for three seconds in Full Color or Retro Green.

## Boundaries

- Nine pure game engines; Canvas/SVG renderers; controller and lifecycle adapter; storage serializers separated.
- No application API, Notion, Cloudflare Worker, media, analytics, polling, or shared leaderboard requests. Rat Race is solo, with three circuits.
- Local Rat is a device-local save slot. It is not authenticated SLR identity. Choosing a local slot or character color never changes a live SLR account.
- High scores, paused rounds, Escape progress, display preferences and Arcade milestones have separate versioned keys. `dev.` prefixes diagnostic saves. No SLR rating, session, mix, credential or profile XP keys are written.
- First play +5, first full clear +25, all nine +100 Arcade XP. Rewards are once per game and local slot; practice earns none. Escape clear requires sector 15; Break clear requires all eight racks from rack 1. Repeat runs can improve high scores, without repeated milestone XP. These local totals do not add to SLR profile XP and cannot authorize future shared rewards.
- Scores/checkpoints are local to the browser and origin. Existing localhost/private-test data stays there; moving to the live host does not automatically transfer it. Export Scores includes readable and unreadable recovery originals. No cross-device sync/import is promised.
- Checkpoints on Start/Pause/leave and at most every five active seconds; Pairs changed states checkpoint after one second. Restore paused with held inputs released. Abrupt termination can lose the latest five seconds. Snapshot objects are isolated from resumed live objects.
- Scope `/arcade/` worker precaches only this static bundle. The main SLR push worker and APIs are untouched. Waiting updates activate only via Update Arcade in the lobby; active rounds are never force-reloaded. Install requests reload static assets to avoid a mixed HTTP-cache release.
- Active play keeps its visual orientation. Pause releases it; Resume fixes the chosen view. This is a visual web fallback, not an OS orientation lock. Both landscape directions are supported by the geometry/input adapter.

## Refinements

Two molded cartridge choices; visible Retro Green shelf preview; pixel hearts and separate lives; trailing Joint Tail ember; rail/crate guidance and disappearing pickups; floating match/hit scores; adaptive Pairs grid; Levels & Modes in the game menu; looped mazes with queued turns; three solo circuits; eight Break racks and falling W / S / 3× / ↓ capsules, with timed width/slow effects and multiball persistence.

Phone/tablet hardware acceptance, real multitouch, sensors, standalone offline reopening and game difficulty still need user playtesting. Desktop layout and renderer checks are preliminary evidence.
