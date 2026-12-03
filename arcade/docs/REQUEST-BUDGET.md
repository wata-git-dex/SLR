# Arcade 0.4.0 request budget

Static GitHub Pages module at `/arcade/`; host verified by HTTPS headers before release. No provider/API traffic is introduced by arcade navigation, gameplay, idle, saves, export, profile or display changes. No app polling, retries, remote score writes or analytics.

Startup loads one HTML, two CSS, module graph, one SVG identity and one web manifest. Initial offline installation adds one scoped worker and 24 static precache URLs. Budget: <=55 static requests before browser caching/coalescing. A worker update check occurs once per page load; browser-managed update discovery is separate from application polling.

Background/hidden pauses play and checkpoints locally; zero application network calls. Reconnect has no remote reconciliation. Returning to SLR uses the existing main-app startup policy. Its requests are outside this module's zero-API budget.

Source inventory, not production Cloudflare measurement. Offline static modules are tested by mocked worker cache and scope tests. A physical phone's offline/standalone acceptance remains pending.
