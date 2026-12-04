# SLR 3.1.5 — Blaze directly below Profile

Cyrus approved desktop sidebar order: Profile, Blaze, Lab, Add Strain, Arcade, Search, Settings. Existing nodes and command listeners are reused. The responsive navigation adapter prepends Profile and Blaze to the flattened desktop group. On return to phone layout it restores Profile inside the classic group and Blaze outside it, after Arcade and before desktop-only utilities. Saved Floating/Classic preferences, commands, scores and all API behavior remain intact. No Arcade runtime release is needed for this root navigation-only change.

Baseline main: 7daabf226a36a22f984b039ac014009b13cafccf. Scope: index.html and this evidence note. No new requests, polling, data writes or storage changes. Validate repeated desktop/phone transition in the fixture, including Classic and Floating, and a Blaze open/close. Rollback by reverting the release commit.

Validation: 165 existing automated checks pass. Browser fixture cycled desktop1440, phone393, short desktop1000, phone320 and desktop1440 again; sidebar order restored exactly and phone Blaze remained outside the group. Blaze opened its existing launcher. Classic at393x852 retained its64px Blaze control at bottom840px/right377px. No test rating or score was submitted. Physical device acceptance is not claimed.
