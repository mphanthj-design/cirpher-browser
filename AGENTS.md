# CIRPHER Browser — agent rules

1. Read `GEMINI.md`, `docs/PROJECT_SPEC.md`, and `docs/ARCHITECTURE.md` before editing.
2. Inspect the existing Titanium/Chromium implementation before proposing or changing code. Do not invent Android modules, APIs, extension capabilities, or build targets.
3. Keep changes narrow. Preserve upstream patches, submodule references, build scripts, workflow permissions, and license/copyright notices unless a task explicitly requires a change.
4. Do not replace the Chromium engine with a WebView, a web-only mock, or a separate demo app.
5. Do not claim a feature builds or works until the relevant Android build and device/emulator test actually pass. Record commands, results, and limitations.
6. Never commit API keys, OAuth tokens, keystores, passwords, signing files, user data, or generated Chromium output. Use GitHub Actions secrets or an approved backend for secrets.
7. Do not put Gemini/API provider secrets in JavaScript, extension bundles, APK resources, or source control.
8. Keep Manifest V3 service-worker constraints and Titanium's real extension API support in view. Do not assume desktop-only APIs such as `chrome.sidePanel` exist on Android.
9. Keep native AI and extension AI as separate presentation surfaces over a shared, replaceable provider interface. Require explicit user action before sending page content to an AI provider.
10. Zen Focus must be reversible, accessible, and must not bypass origin/security indicators, permission prompts, safe browsing, or browser privacy controls.
11. Before finishing, run the narrowest relevant tests, inspect `git diff`, and report changed files, test results, unverified assumptions, and next steps.
