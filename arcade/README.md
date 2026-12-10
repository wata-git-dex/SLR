# SLR Rat Arcade — 0.8.0

SLR 3.3.0 owns this module. The header, Settings cabinet and Lab header open it in a same-origin fullscreen frame inside SLR. Exit Arcade or Minimize restores the previous SLR view, scroll and focus without replaying the entrance or launch notice. Direct /arcade/ links enter through /#arcade. No native release. The existing authenticated read now includes its already-derived viewerSubject; no new API request or write.

## Run and verify

From the SLR repository: `python3 -m http.server 8996 --bind 127.0.0.1`. Open `/arcade/?dev=1` for isolated test saves and no worker registration. `node --test arcade/games/*.test.mjs` runs the game/storage/lifecycle checks. The full SLR suite also covers existing ratings, identity, mixes, achievements, push and navigation.

`qa.html` is an explicit no-storage renderer diagnostic, not part of offline installation. It exercises each renderer for three seconds in Full Color or Retro Green.

## Boundaries

- Ten active pure game engines, plus two retired recovery engines; Canvas/SVG renderers; controller and lifecycle adapter; storage serializers separated.
- No application API, Notion, Cloudflare Worker, media, analytics, polling, or shared leaderboard requests. Rat Race and Vent Rats are retired from routes and discovery; their data remains recoverable.
- The host supplies the verified subject, display name and SLR theme. No Rat picker or color picker in hosted play. Context messages require the exact same-origin parent; no credential is copied into the frame. Saved presentation context permits cold offline Arcade play, grants no API authority, and is invalidated on observed identity removal.
- High scores, paused rounds, Escape progress, display preferences and Arcade milestones have separate versioned keys. `dev.` prefixes diagnostic saves. No SLR rating, session, mix, credential or profile XP keys are written.
- First play +5, first full clear +25, current collection +100 once Arcade XP. Rewards are once per game and verified local subject; practice earns none. Escape clear requires sector 15; Break clear requires all eight racks from rack 1. Repeat runs can improve high scores, without repeated milestone XP. These local totals do not add to SLR profile XP and cannot authorize future shared rewards.
- Scores/checkpoints are local to the browser and origin. Existing localhost/private-test data stays there; moving to the live host does not automatically transfer it. Export Progress includes readable and unreadable recovery originals. Earlier named device slots remain untouched and can be exported separately; they are not silently assigned to an authenticated owner. No cross-device sync/import is promised.
- Checkpoints on Start/Pause/leave and at most every five active seconds; Pairs changed states checkpoint after one second. Restore paused with held inputs released. Abrupt termination can lose the latest five seconds. Snapshot objects are isolated from resumed live objects.
- Scope `/arcade/` worker precaches only this static bundle. The main SLR push worker stays unchanged. Waiting updates activate only via Update Arcade in the lobby; active rounds are never force-reloaded. Install requests reload static assets to avoid a mixed HTTP-cache release.
- Active play keeps its visual orientation. Pause releases it; Resume fixes the chosen view. This is a visual web fallback, not an OS orientation lock. Both landscape directions are supported by the geometry/input adapter.

## Refinements

Two molded console styles; saved Grid/Slider shelf, larger phone covers, local search and A–Z order; full-color games; pixel hearts and separate lives; trailing Joint Tail ember; rail/crate guidance and disappearing pickups; floating match/hit scores; adaptive Pairs grid; Levels & Modes in the game menu; looped mazes with queued turns; retired solo-race data preserved; eight Break racks and falling W / S / 3× / ↓ capsules, with timed width/slow effects and multiball persistence.

Phone/tablet hardware acceptance, real multitouch, sensors, standalone offline reopening and game difficulty still need user playtesting. Desktop layout and renderer checks are preliminary evidence.

## 3.1.1 startup and browsing

The embedded entry reports bootstrap, ready and module-load failure separately. The parent probes readiness only at bounded startup points, rearms its timeout for each explicit Retry, and uses a fresh entry URL on Retry while reusing versioned modules. Close cancels pending startup work; stale blank-frame loads do not close a new launch. Exact same-origin/source checks remain intact.

Grid or Slider is saved in the existing display-preference record; old records default to an adaptive view. Phones use large cover artwork; larger screens retain cartridge art. Search and A–Z sorting are local. Games appear before Arcade Progress. Retro Green is removed from hosted shelf and Escape options; saved scores/rounds remain unchanged. The separate renderer diagnostic retains legacy visual comparison only.

## 3.1.2 installed-app startup and device input

The host attaches a fresh iframe with its destination configured before insertion on each launch/retry. Old-frame messages cannot complete a new launch. Games ship as one checked-in browser bundle: `runtime.mjs`, built from the existing 21 source modules. Main SLR startup remains lazy; no API or storage schema changes.

Rebuild after editing Arcade source:

```sh
cd arcade
CI=true pnpm install --frozen-lockfile --ignore-scripts
pnpm build
node tools/build.mjs --check
```

The lockfile pins esbuild 0.28.2; install scripts are disabled. The checked-in runtime is ready for static Pages hosting without installing dependencies during deployment. Runtime hashes and the exact source inputs are in `docs/runtime-build.json`. Target: Safari 16.4 / ES2020. Source remains directly testable with `node --test arcade/games/*.test.mjs` from the repository root.

The parent owns embedded iOS safe-area insets; the child uses the remaining viewport. Standalone games retain their own safe-area fallback. Pointer capture belongs to the first canvas contact, and held actions track independent touch/keyboard sources. Pointer cancellation, lost capture, pause and disposal release controls. Framed cartridge cards group art, title, Play and best score in both Grid and Slider. Device progress remains local to each Rat on each device; this release does not add cross-device score sync.

## 3.1.3 sidebar and shelf refinement

Desktop and tablet windows at least 740px wide and 600px tall use one labelled side menu for either phone layout preference. Desktop at 1180px uses plain icon/text rows; tablet uses a narrow rail. Search and Settings reuse existing commands. A ResizeObserver measures the real main-header height so the rail stays below expanded filters; short windows scroll the rail instead of overlapping the header. Smaller/short landscape windows retain existing phone controls. Settings uses a full-width opaque sticky header and separate Settings/Explore columns which stack on phones.

The Arcade lobby uses SLR neutral black surfaces. A bordered shelf encloses both Grid and Slider; Slider fits 3 complete cards on desktop, 2 on tablets and 1 on phones. Player portraits use exact copies of the 4 existing public SLR icon assets, selected by the already validated tint, with no new identity field. The Arcade-scoped worker precaches these 126,424 bytes of portraits for offline presentation. Main startup adds no request; Arcade still loads one game bundle. Joint Tail's paper head has eyes and a forked tongue; its burning ash remains the tail. Game mechanics and saves are unchanged.

## 3.1.4 responsive control panel

Desktop pointer/fine-hover windows at least 740px wide keep side navigation even below600px tall; touch tablets use it at740px wide/600px tall. A single matchMedia change listener toggles the side-nav class and moves the existing profile button first, restoring phone DOM order below the breakpoint. Short desktop panels scroll internally. Header shortcuts already in the sidebar are hidden only while side navigation is active. The header has no900px width cap. Neutral button surfaces, an accent hazard strip and a restrained border make one control panel.

At tablet/desktop widths, Explore is on the left and Settings is on the right below Close. Phones keep Settings first in one column. The whole game-picker section has a thin theme-colored outline and top hazard trim. A wrapper-owned chevron is15px from the game-order menu edge, with34px right text padding; main app native form menus use the same inset arrow convention. No engine, save, identity, API or XP behavior changes.

## 3.2.0 — Pause and Minimize

All nine console dashboards show Start, Pause or Resume directly on their button (Esc remains the pause keyboard shortcut). Minimize pauses the controller, clears held inputs and the RAF, checkpoints to the existing owner-scoped round store, and hides the iframe. SLR remains usable. Reopen reuses that ready browsing context without a network reload and shows the paused round; it never starts playing automatically. The main Arcade entries have purple accents and fill when a round is waiting. Arcade UI uses purple; Rat artwork keeps its profile tint.

The first cold launch and an explicit Retry still attach a fresh destination-configured frame. A canceled pending launch unloads. Logout or a different verified owner discards a retained frame; theme changes for the same owner preserve it. This is same-open-app minimization, not guaranteed background execution: full reload / OS process eviction falls back to existing saved rounds and their normal game entry. No extra polling, API request, XP write or storage migration. No server or native release.

## 3.3.0 — Three New Games, Focused Lineup

- Joint Engineering (`pipes`): ten deterministic, solvable boards. Place straight/elbow pipes, rotate or erase, then test the animated source-to-lounge flow. Keyboard arrows select; X places/rotates,1–3 choose tools, Enter tests. No timer or loss on a failed test. Board clears persist and entry selects the next uncleared board.
- Hotbox Survivors (`survivors`): three difficulty modes, three-minute arena runs, automatic bubbles, crystals and three upgrade paths. Move with arrows or hold/drag in the arena. Upgrade selection halts simulation and RAF; choosing resumes. The Cleanup Chief arrives at180seconds; defeating it finishes the run. Damage grace period, bounded entity counts and owner-scoped checkpoints.
- Hotbox Defense (`defense`): eight waves on three paths. Select a tower and tap a socket to build, select existing towers to upgrade, Send Wave when ready. Leaf Turret, Bubble Cannon and Sticky Flask have distinct damage/range/slow behavior. No background simulation between waves. Keyboard arrows select, Space builds, Z upgrades,1–3 choose towers, Enter sends a wave.

The shared console retains Start/Pause/Resume, Game Menu, Minimize, owner-scoped scores and save warnings. New native action buttons remain mounted while money/selection changes so a live kill cannot interrupt a touch. All other games and main SLR behavior remain intact. Quest has an explicitly non-playable development note, pending story/world design. Card and Munchie Heist concepts are not added.

Retirement does not delete data: score/round registries retain race/vents IDs; historical milestones and the previously earned collection bonus stay earned. Active collection completion uses ten IDs, awards at most one collection bonus, and does not farm repeated runs. Expansion clear history uses new `slr.arcade.expansion.v1.<verified owner>` records; unreadable originals and quota failures remain exportable/in memory. This is local Arcade XP, not authenticated SLR profile XP.

Validation:198 automated checks, including all ten puzzle solutions, legal-policy wins on all three defense maps, legal movement/upgrade wins against the survivor boss across three seeds, retirement recovery, quota/corrupt state handling, owner isolation, touch cancellation and new-game bridge tests. Browser fixture checked actual pointer/keyboard play, puzzle completion/next board, board-history reload, tower building/upgrade, natural crystal upgrade selection, frozen upgrade time across minimize, and320/393px phone,852x393landscape and820x1180tablet layouts. Physical iPhone/iPad acceptance remains pending.
