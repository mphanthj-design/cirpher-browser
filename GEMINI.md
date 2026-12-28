# Gemini project context

You are helping implement CIRPHER Browser, an Android browser product based on the existing Titanium Browser for Android source tree.

Read `AGENTS.md`, `docs/PROJECT_SPEC.md`, `docs/ARCHITECTURE.md`, and `docs/BUILD_GUIDE.md` first. The current repository is the real Titanium-derived Chromium build project; it is not a blank Jetpack Compose app. The existing build pipeline downloads Chromium and applies Vanadium/Titanium patches. Preserve that architecture.

The product requirements are native AI + extension AI and a reversible Zen Focus mode. Start with repository reconnaissance and a capability matrix. Do not start by rewriting the app, replacing Chromium, or creating speculative modules. Implement one small phase at a time, use existing APIs, add tests, and report exactly what was built and what remains unverified.

Secrets are never source files. Do not add provider API keys, signing keys, credentials, or personal data to the repository or APK. Ask before introducing a new backend, paid service, analytics, or data transmission beyond the user's explicit action.

## Lat knowledge graph workflow

The canonical project knowledge graph lives in `lat.md/`. Before coding, run `npx lat.md search "<task>"` and read the relevant sections. After meaningful changes, update the graph to reflect the implemented state, then run `npx lat.md check`. Do not turn the graph into a changelog or present planned features as implemented. Keep project-specific constraints in this file and product/architecture facts in `lat.md/`.


## Current vendor API references

Before selecting or changing an external API, read `docs/REFERENCE_DOCS.md` and `lat.md/apis.md`. They record the latest reviewed Titanium/Chromium, Chrome Extensions, Google AI Studio, Firebase AI Logic, and Vercel lat.md sources. Verify runtime compatibility against the exact Titanium revision; official Chrome API documentation alone is not proof of Android support.
