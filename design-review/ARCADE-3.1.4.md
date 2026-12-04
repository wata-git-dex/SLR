# SLR 3.1.4 / Arcade 0.6.2

Cyrus requested removing duplicate desktop header commands, profile first in the sidebar, consistent appearance when resizing to shorter windows, full-width header at intermediate widths, Settings on the right under Close and Explore left, a theme-colored Arcade section outline and inset dropdown arrows. Sidebar should read as a restrained lab control panel. Phone remains the priority. Earlier publication authorization persists.

## Changes

The existing sidebar stylesheet is consolidated under a side-nav root class. A single matchMedia change listener selects desktop fine-hover/pointer windows at740px width irrespective of height, or touch tablet windows at740px width/600px height. Existing profile DOM button moves first only in sidebar mode and restores its phone position on exit. Header Search/Menu/Arcade shortcuts hide only in side mode; filters remain accessible. Main header width is100% at every breakpoint. No nested900px max-width remains. A measured header height still positions the rail. Short panels scroll internally, and button backgrounds stay transparent except Blaze/hover. Hazard trim and a thin accent border identify the panel.

Settings columns are swapped at740px and up: Explore left, Settings right below Close. Phone remains Settings first, Explore below. Lab and Arcade destination cards share a232px desktop height. The Arcade picker has one subtle theme-colored section frame and hazard trim. Game-order arrow uses native select semantics inside a wrapper with15px edge inset and34px text clearance. Main app native menus use an inset chevron. Game engines and persistence are unchanged.

## Verification

165 existing automated checks pass; exact generated runtime matches source. Fixture browser checked1440x900,1000x500,820x1180,740x400,393x852 and320x568. Short desktop stayed side-aligned with internal scroll;1000px header measured left0/right1000, and Lab button background transparent. Sidebar DOM profile-first; phone restored Lab first. Settings swapped correctly, full-width header retained, phones stack. Arcade Grid/Slider, A–Z and chevron15px/text padding34px verified;320px page had no horizontal overflow. Existing routes reused, no synthetic production rating or score writes. Physical phone/iPad touch, enlarged text, installed app and orientation acceptance remain pending.

No new startup network request or provider work. One new media-query listener replaces height-only CSS decisions; no polling. Arcade one bundle142,813 bytes (52,117 gzip), existing portraits/cache scope retained. Cache revision17. No backend, credential, XP, data migration or push campaign changes. Rollback by reverting release commit, without restoring data.

Baseline main d19f25012bf17eea28768e2349ac4f3e95f86f1e. Exact runtime and host hashes: arcade/docs/build-manifest.json; source hashes: arcade/docs/runtime-build.json. Current SLR owner unchanged. Read-only portability evidence is stored in workspace output/slr-control-panel-portability-3.1.4.json.
