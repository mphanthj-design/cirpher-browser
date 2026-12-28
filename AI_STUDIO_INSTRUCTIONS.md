# Google AI Studio — implementation handoff

Use this repository as the source of truth. Read `GEMINI.md`, `AGENTS.md`, `docs/PROJECT_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/BUILD_GUIDE.md`, and `docs/REFERENCE_DOCS.md` before editing. Use `lat.md/apis.md` for current API compatibility rules.

## Tooling boundary

Google AI Studio Build mode documents GitHub import and two-way sync. Its Android builder generates a separate Kotlin/Jetpack Compose Gradle app; Android mode is client-side only and does not replace the Chromium/Titanium C++ build pipeline. Use Build mode for repository reconnaissance and controlled edits only. Verify private-repository authorization in the actual GitHub connection flow, review every diff, and keep Titanium `build.sh` as the APK build authority.

## First task: reconnaissance only

Do not change code in the first pass. Inspect the real source tree and report:

1. The Android app entry point, activities/fragments, toolbar/menu, tab model, navigation and settings architecture.
2. The exact Chromium/Titanium build targets and how Android Java/Kotlin resources are included.
3. The extension runtime version and supported Android APIs, including popup/options pages, service workers, content scripts, storage, tabs, scripting, downloads and messaging. Verify from code/tests, not desktop Chrome assumptions.
4. How the bundled Titanium extension is downloaded and packaged through `.gclient`, `extensions/bundle.py`, and the Chromium build.
5. The smallest safe integration point for Zen Focus and native AI.
6. A capability matrix with source file paths, evidence, API limitations, tests and confidence.

## Then propose a phased plan

- Phase 1: minimal Zen Focus state and exit behavior, no AI/network work.
- Phase 2: companion MV3 AI extension with a mock/local provider interface and explicit send action.
- Phase 3: native AI entry point using the same provider contract.
- Phase 4: secure provider/backend integration, tests, documentation and packaging.

For each phase, list exact files to change, acceptance tests, build commands and rollback plan. Wait for review of the plan before broad implementation.

## Hard constraints

- Do not replace Titanium/Chromium with WebView or a standalone demo app.
- Do not remove or rewrite upstream patches/build scripts without evidence and a migration plan.
- Do not assume desktop-only APIs (especially `chrome.sidePanel`) are supported on Android.
- Do not embed API keys or signing secrets in source, extension bundles or APKs.
- Do not transmit page content without a user-initiated action and clear preview/consent.
- Keep changes minimal and testable; report failed or unavailable builds honestly.
