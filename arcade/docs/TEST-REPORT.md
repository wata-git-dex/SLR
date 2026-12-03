# Arcade 0.5.2 / SLR 3.0.2 validation

2026-12-03. Isolated SLR release worktree; original app checkout untouched. Based on published 3.0 commit be49493, preserving the earlier Notion sync baseline.

## Current integration checks

149 source tests pass, zero failures, including 80 Arcade tests and existing ratings, brand/strain identity, mixes, achievements, push and navigation. The compiled Worker v1 fixtures also pass. The authenticated read returns stable, distinct viewer subjects for two invite owners. Wrong-owner saves are rejected by local adapters; exact-parent/same-origin checks and bounded presentation tokens are tested. No production strain/rating/mix writes were used for this review.

Browser review used a loopback-only fake provider and exact staged static files. All nine games started/resumed and paused in embedded 320×568 portrait and 844×390 landscape layouts. Canvas widths were 276px and 542px respectively; no horizontal overflow. Rat Run saved score/distance 7, exited to SLR, reopened, and restored the same paused round. All Games stays in the Arcade; Exit Arcade preserves the Settings screen, scroll/focus, main entrance state and closed launch notice. The Lab shortcut uses the same host controller.

SLR theme context matched Cyrus, Amber, Piero and Felipe. Light mode with Blue accent produced light Arcade surfaces and accent #006eab after ready. Mobile header uses the owner name without a selector. Desktop 1280×720 Settings fits its collapsed controls, Lab door, ID and Arcade cabinet on one screen. 320px and 393px filter rows fit five adjacent type pills with compact actions below. No game console errors observed. A final Back-navigation check caught a blank iframe history entry; frame navigation now replaces that entry, and browser Back returns to SLR. Earlier cumulative observer logs did not recur in the corrected navigation checks.

The runtime graph uses 0.5.2 query versions throughout and scoped cache 20261203-13. Host CSS/module together are 12,151 bytes. Runtime hashes and exact totals are in build-manifest.json. Static navigation/gameplay/save paths add zero provider calls. Parent exit does not reload the main app. No additional announcement or push campaign is queued by this update; the 3.0 Lab Notice identifier is retained to avoid replay.

## Boundaries and remaining acceptance

Scores, paused rounds and Arcade XP remain local to the verified subject on this browser/origin. Earlier named prototype slots remain untouched and offer a separate export; no silent import. No cloud leaderboard or SLR profile XP writes. Direct online /arcade/ links enter through SLR; cached offline Arcade presentation context grants no API authority. Root cold-start connection requirements are unchanged.

Physical iPhone/iPad multitouch, orientation sensors, enlarged system text, installed mode, airplane-mode reopen and game feel/difficulty require user playtesting. Desktop viewport tests are preliminary layout evidence, not physical-device acceptance.

## Release and rollback

The only backend source change is adding already-derived viewerSubject to the authenticated GET response. Existing security, credentials, rate/session/mix writes, push delivery and Notion records remain intact. Publish the compatible backend first, then GitHub Pages frontend. Revert this integration commit to restore the previous frontend without resetting later Notion sync changes; backend rollback target before this update is Worker version 09350f1c-6ce9-4032-8ec6-8f56391f38c0. No schema migration in 3.0.2. Root push runtime remains 3.0.0; it is separate from the Arcade cache version.

## Earlier game-mechanics evidence

The 0.4 release exercised 900 random rounds, 200 connected mazes plus 200 loop/junction samples, 60 ordinary-input character/sector traversals, all eight Break rack clears, three solo circuit clears, pickup removal/jump timing, target-position score popups, Pairs aspect/hit tests, falling/caught/expired pills, multiball persistence, immutable checkpoints and once-only/practice-separated milestones. Game mechanics are unchanged in 0.5.2.

Existing Full Color/Retro Green renderer microbenchmarks and prior layout artifacts remain historical evidence, not new physical-phone performance claims.

## Published verification

Published runtime: commit db645ba73656fa32e1f0f26cd1cc846e9cc4c6e1. GitHub Pages build 47191478279 succeeded. Six critical live assets match their tested release hashes. Backend version 02182096-7681-43a3-bfca-044bcf23bade, deployment 9940ff8c-13ee-4e3a-adeb-d6f70d53660e, serves the additive verified-subject field with existing bindings preserved.

Live signed-in browser review confirmed the Rat name and accent match SLR, existing star ratings/profile average are displayed, Rat Break starts and pauses, and Exit Arcade returns to the same Settings screen. Landing stays closed and Lab Notice opacity remains zero. No new runtime error appeared during that live flow. No live strain/rating/mix records were created for testing. No additional push campaign was queued.

## SLR 3.0.3 responsive Settings refinement

Layout-only follow-up: the Arcade entrance occupies one cell of the two-column destination grid, leaving the fourth cell empty. iPad portrait places Settings above the destination grid; wide layouts keep Settings alongside it. Phone and narrow Split View stack the destination cards, with the cabinet capped at 360px. No backend, game, storage, XP or notification behavior changes; Arcade runtime remains 0.5.2.

Browser checks at 1280×800, 820×1180, 1180×820, 768×1024, 1024×768, 640×900, 393×852 and 320×568 show no horizontal menu overflow. The cabinet measures 280–373px wide and 228px tall; desktop width is 346px instead of the prior roughly 707px full row. Close control remains 44px. Local provider fixtures only; physical iPad/iPhone acceptance remains separate. Screenshots and geometry are recorded in the owning workspace output. Existing 149-test runtime result remains applicable; no game code changed.

## SLR 3.0.4 cabinet sign

Copy-only follow-up: the cabinet screen reads PRESS START. The 9 Games count moves into the marquee; redundant Enter Arcade and Your Lab Rat lines are removed. The whole cabinet retains its accessible Enter Rat Arcade label and existing click behavior. Loopback browser review confirmed entry and return still work. No animation, backend, game or storage changes. The separate floating-home design study is a conversation-only concept and is not included in this release.
