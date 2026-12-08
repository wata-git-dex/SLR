# SLR 3.1.6 — Floating phone XP ring only

Cyrus selected the XP Ring preview and explicitly authorized launch limited to this profile part. The release adds a64px progress ring around the existing avatar, a level badge, and an opaque backed name pill in Floating phone mode. All styles are scoped to Floating without side navigation. The old linear bar and separate level line hide in that mode only. Classic and desktop continue their existing presentation; the new badge is hidden there.

The ring reuses --dock-level-progress, and the badge reuses the already-derived level. No XP formula, achievement, score, API, identity or storage change. The existing profile button and click listener remain. Its accessible name now includes progress toward the next level. Unknown XP retains an em dash rather than invented data. Theme colors, light/dark surfaces and forced-colors fallbacks are supported.

Baseline main f31d4a8 (including newer Notion data/photo syncs fast-forwarded before editing). The data sync content is retained without edits. Scope: index.html profile markup/update/version/CSS reference, assets/navigation/floating.css profile-only rules, and this note. Main startup adds zero requests; the existing stylesheet URL is versioned3.1.6. Arcade runtime, games, menu/layout controls and backend remain unchanged.

Validation:165 existing automated checks pass. Browser fixture checked393x852 and320x568. Cyrus badge8 agrees with the existing Level8 line; ring13% agrees with the existing progress variable. Amber uses the expected pink accent and its own level. Name backing is solid dark with light text in dark mode, and white with dark text in light mode. Profile opens the existing profile page. At320px the profile ends at106px and Blaze begins127px, with no overlap or page overflow. Classic hides the badge. Desktop retains its40px portrait, original level line and no badge. No test rating or score submissions. Physical device acceptance is not claimed.

Rollback: revert this release commit; no data restoration required. Exact live commit/hash and deployment checks are recorded in workspace output/slr-xp-ring-release-3.1.6.json.
