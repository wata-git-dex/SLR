# Arcade 0.5.2 / SLR 3.0.2 request budget

GitHub Pages static assets. Main adds one CSS and one module (12,151 bytes combined) to support the cabinet entrance and lazy fullscreen frame. Opening Arcade uses the existing verified viewerSubject from the existing authenticated read: zero additional authentication, Notion, Worker or database reads. No new polling, analytics, shared score writes or retries.

Arcade startup loads one HTML, two CSS, module graph, one SVG identity and one web manifest. Scoped offline installation precaches 26 static URLs (including embedded index). Budget <=60 static requests before cache/coalescing. A worker update check occurs once per frame load; updates only activate from the idle lobby. Same-version assets are versioned throughout the graph.

Gameplay, saves, export, Rat/theme changes and idle: zero application API calls. Hidden/blur/leave pauses and checkpoints locally. Parent exit unloads the frame, restores its existing SLR page and does not reload the main app or trigger its startup reads. Identity/theme events are local DOM/message events; reconnect adds no remote score reconciliation. Existing parent foreground-refresh policy is preserved.

Source inventory, not production Cloudflare measurement. Scoped cache/offline/update tests use worker fixtures. Browser review used loopback provider fixtures with no production writes. Physical phone offline/standalone acceptance remains pending.
