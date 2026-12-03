# Arcade 0.4.0 / SLR 3.0.0 validation

2026-12-03. Release staged from `origin/main` 54d9e81 in an isolated worktree. Original SLR checkout remains untouched. Notion sync data/photo changes are included from the latest remote baseline.

## Automated

142 tests passed, zero failures: existing ratings, brand/strain identity, mixes, achievement notices, push, navigation plus 76 arcade tests. Test-only missing dependency was resolved by linking the original checkout's existing ignored `push/node_modules`; no package/version changes.

Arcade coverage includes nine engine lifecycle paths, 900 random rounds, 200 connected mazes plus 200 loop/junction samples, 60 ordinary-input character/sector traversals, all eight Break rack clears, three solo circuit clears, pickup removal/jump timing, target-position score popups, Pairs aspect/hit tests, falling/caught/expired pills, multiball last-ball life rules, power-up checkpoint round trips, legacy defaults, immutable snapshot objects, unknown-record preservation and once-only/practice-separated milestones.

## Browser, exact staged runtime

IAB: 18 cases, all nine games at 320×568 and 844×390. Each started/resumed and paused. No horizontal overflow; footer fits; control buttons >=44×44. Additional 393×852 shelf, Full Color/Retro Green contrast, handheld shape and Break level menu inspected. Pairs 8-pair landscape layout and narrow phone cards inspected. Hearts and separate lives inspected in portrait and landscape. No game console errors observed. Evidence: artifact-layout-checks.json and console-shelf.jpg.

Both screen looks exercised every renderer for three seconds at 1280×720, DPR1. Full Color paint/update/HUD p95 0.3–1.0ms; Retro Green 1.2–2.7ms. Frame-interval p95 <=10.3ms in this desktop sample. Retro Green had one 25.7ms maximum paint sample. This is a desktop microbenchmark, not physical iPhone performance or sustained FPS acceptance.

Scoped worker displayed Offline assets ready locally. Cache-hit/offline/scope/explicit-update tests pass. No physical airplane-mode or standalone-phone test is claimed. Static source introduces zero API/provider calls during gameplay or local saves.

Local root SLR displayed the 3.0.0 landing page and preserved its invite gate. Signed-in add/rate writes were covered by fixtures, not exercised against production. The main HTTPS baseline was verified as GitHub Pages v2.7.2 before publication.

## Remaining acceptance

Physical iPhone/iPad multitouch, sensors, enlarged text, installed mode, offline reopen and feel/difficulty require user playtesting. Rat Race is solo. Scores/Arcade XP are local; no SLR XP or shared leaderboard integration. Existing localhost/private-test scores remain at their original origin.

## Release and rollback

Runtime file hashes and 253,920-byte static budget: build-manifest.json. Main entries, guides and What's New introduce the Arcade. The 3.0 follow-up also updates the existing push worker/client/delivery modules for the explicitly authorized launch message. Worker entry worker.js, achievements engine, mix implementation, credential handling and Notion records are unchanged. Revert only this arcade release commit to roll back; do not reset later Notion sync commits. The scoped arcade worker stays within /arcade/.

SLR 3.0 launch follow-up: 145 source tests plus compiled Worker v1 fixtures pass. Notification capability migration preserves subscriptions/preferences. Launch event uses existing account-alert opt-in, stable per-subject ID, per-device unique delivery, explicit active-invite revalidation, same-origin Arcade tap and fixed public text. Old worker versions defer until the 3.0 capability is confirmed; no wrong device-status message is sent. The existing push source changed only for this authorized launch announcement.
