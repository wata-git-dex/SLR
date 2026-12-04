# SLR 3.1.3 / Arcade 0.6.1

Cyrus requested desktop side navigation (also suitable for iPad), a full-width Settings header, separate Settings/Explore content, neutral black Arcade background, an explicit outer shelf boundary rather than a clipped cartridge disappearing into space, real profile artwork and a more recognizable Joint Tail snake. Follow-up asks for a simple functional desktop side menu including everything needed, with phone usage remaining the priority. Prior instruction to publish when ready remains applicable.

## Implementation

Existing command buttons are reused in a side menu at 740px minimum width and 600px minimum height, for both saved phone layout choices. At 1180px, plain icon/text rows replace the narrower tablet rail. Search and Settings reuse existing functions. Phone Floating/Classic stays intact, and new sidebar-only buttons remain hidden. Main content reserves a left gutter. Header height is measured by a single ResizeObserver, so expanded filters/text changes move the rail; smaller available height constrains the rail with internal overflow rather than covering header/content. Profile shows avatar/name/level.

Settings removes the constrained header maximum and negative margins. One sticky opaque full-screen header owns its top safe inset. Content is centered separately, with Settings left and Explore right; phone stacks them. Lab/Arcade share a row on wide desktop and Profile spans below; iPad uses one destination column. Existing disclosure and destination commands are unchanged.

Arcade lobby shares SLR dark neutral colors and has a bordered shelf housing. Slider fits 3 whole desktop cards, 2 tablet cards and 1 phone card; its clipped edge stays inside the visible boundary. Grid also sits inside the housing. Exact copies of existing member icons replace the generic white mouse, mapped from the validated existing tint. Felipe Carvalho normalizes to the already supported Felipe tint. No new credential/session field. Snake head artwork gains eyes/tongue in cover and live renderer; joint body and burning tail remain. Physics/scoring/save adapters are untouched.

## Validation and boundaries

165 existing automated checks pass, including identity/source guarding, input, save/reload/owner isolation and offline exact bundle graph. Rebuilt runtime matches source. Browser fixture checked desktop 1440x900, tablet 820x1180, short 740x600, phone 393x852 and narrow 320x568. Both saved layouts use rail at large widths; phone preferences retain their original presentation. Expanded 740px header measured 191px; rail top 211px with bottom 580px in 600px viewport. Blaze/Add/Lab/Profile/Search/Settings open the existing destinations. No test submissions or production scores were created. Settings header reaches both edges; mobile content stacks. Slider arrows, full-card fit, search, Grid, real profile portrait and Joint Tail entry were checked. At 320x568, the Joint Tail canvas and footer remain within the game viewport. Physical iPad/iPhone, enlarged text, sensor rotation and installed-app acceptance remain pending.

Main cold startup adds 0 network requests. One local ResizeObserver has no polling or API work. Arcade remains lazy with one game-code bundle (142,778 bytes; 52,106 gzip). Four already public static portraits add 126,424 bytes on offline-cache install, not provider calls. No backend, data migration, profile XP or push campaign changes. Current SLR/Arcade owners unchanged. Adoption record updated in arcade/docs/native-readiness.json.

Baseline main b2e5aa512d80a6763dbbb7883c39b9a882bfcbc5. Rollback by reverting release commit; no data restoration required. Exact runtime/host hashes in arcade/docs/build-manifest.json. Preserve any concurrent Notion sync content.
