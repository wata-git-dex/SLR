# SLR 3.1.0 — Floating navigation

Owner: the existing SLR task, isolated `arcade/main-site-20261203` worktree. No other active task owner was found. Approved by Cyrus after the interactive mockup. Baseline: `8c1882b98340b0360b48a4c579468849bbd10fd2`; the live HTML matched that source before edits.

Floating is the default: profile avatar/name/real level on the left, Blaze centered, Arcade/Add Strain/Lab on the right. Appearance → Menu layout offers Floating and Classic. Classic retains its capsule, labels and header Arcade shortcut. The floating header has Search, existing filter disclosure and Settings. All commands reuse existing handlers; Arcade exit restores SLR. Existing Lab tabs, sheets and full-screen Settings retain their own navigation.

## Boundaries and efficiency

The only new persisted value is `slr_appearance_layout:<normalized member>`, using the existing per-Rat, device-local appearance storage adapter. Missing/invalid/read-blocked preferences default to Floating. This is a local visual preference; it is not synchronized or an authentication grant. No data migration. No API/session, provider, worker, service-worker, game-score, draft, notification, or rating-write changes. No launch push. The app notice and both guides explain the layout choice.

New code performs zero provider requests, fetches, polls or retries on startup, layout switches, hidden/offline/foreground or navigation. Startup adds one static stylesheet (7,158 bytes; 1,997 gzip); icons are inline and the avatar uses an existing local account asset. Existing freshness, request coalescing, authorization and offline draft behavior remain intact. Source inspection is the basis for this request delta; no production idle-load experiment was generated.

Read-only portability scan: workspace `output/slr-floating-portability-20261203.json`. Web preference boundary assessed and tested; no native distribution claim.

## Validation

- 151 tests pass: appearance/account isolation/storage failure, navigation, ratings/identity, achievements, mixes, notifications, Worker and Arcade suites.
- Browser preview uses only a local fixture backend and an invented invite code. No production writes.
- Floating checked at 320×568, 393×852, 820×1180, 1024×768, 1440×900 and 852×393: no page horizontal overflow, out-of-viewport controls, action overlap or header-brand overlap. Shortcut targets 46px; Blaze 66px. Short landscape uses a horizontal shortcut row.
- Classic checked at 320, 820 and 1440px widths. Choice survives reload; it stays isolated from another Rat's appearance. Amber gets her own avatar/pink palette; Cyrus blue/light also checked. Level matches My Lab in fixture.
- Add Strain opens existing form and hides dock, Blaze opens existing launcher, Profile opens My Lab, Arcade loads and exits back to SLR; header search focuses the existing input. No browser console errors observed.
- Physical iPhone/iPad safe-area, keyboard and text enlargement acceptance remains untested. Desktop viewport checks are preliminary responsive evidence.

## Release and rollback

GitHub Pages canonical site: https://labrats.saltyviewfinder.com/ . Preserve main-branch Notion sync data. Only listed navigation files, profile render hook, appearance tests, guides and this evidence belong to this release. Backend remains untouched. Final deployed commit and asset hashes are recorded in workspace `output/slr-floating-release-3.1.0.json`.

Rollback: revert this navigation release commit while retaining later data-sync changes. Classic is also available immediately as a local visual fallback; no data restoration or Worker rollback is required.
