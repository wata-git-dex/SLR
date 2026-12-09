# SLR 3.2.0 — Pause, Minimize, Return

User-authorized focused update. Owner: this SLR chat / owning worktree. Peer inventory found no other active SLR owner. Baseline 44067c6 includes the latest Notion sync; no catalog, backend, rating, mix, XP, artwork, profile-ring or other navigation redesign.

Every game console has Start / Pause / Resume on its button. Esc remains the keyboard pause shortcut. Minimize pauses and returns to SLR. Ready same-owner frames stay mounted and preserve exact game state; reopening sends a redraw/reopen event, never a resume command. Active rounds fill the existing purple Arcade entries; the accessible label names the waiting game. Lobby is purple while each Rat keeps its tint. Cold launches and Retry retain the destination-before-attachment fix.

Exact-origin/source and owner guards remain. Logout/owner change discards the frame and indicator; theme changes preserve it. Checkpoints use existing versioned account-scoped stores and run IDs; no migration or remote writes. Suspended controllers clear inputs, stop RAF, cancel travel, reset clocks and checkpoint. A ready iframe that reboots while hidden receives context and suspension. Same-app minimization does not promise survival of OS process eviction; existing checkpoint recovery remains available after full reload.

Request budget: zero new API/provider calls or polling. Arcade assets lazy-load on first entry (one bundled JS request, 143,853 bytes / 52,394 gzip); retained reopen adds zero document/module requests. Main SLR freshness/auth remains unchanged. Arcade-only SW revision18; no force-refresh active game, no root caching changes, no native release or launch push.

Validation: 177 automated tests; build/source match and syntax/diff checks. Browser fixture exercised all nine games, normal SLR Add Strain access, same score and paused status after reopening, same-owner appearance changes, Classic and Floating access, desktop purple active styling. Sizes:320x568,393x852,852x393,820x1180,1440x900. Footer controls measure44px in portrait/landscape. Physical device acceptance remains pending; desktop emulation does not certify iPhone/iPad feel or OS eviction.

Deployment: GitHub Pages from this exact tested tree; compare deployed entry, host, CSS, runtime and SW hashes after success. Rollback: revert this focused commit while retaining later Notion syncs. Previous web release3.1.6/Arcade0.6.2. Local score/round schemas are unchanged and remain readable after rollback.
