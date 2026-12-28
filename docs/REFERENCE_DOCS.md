# Current Official API and Platform References

**Last reviewed:** 2026-12-28  
**Collection method:** Firecrawl live fetch (`maxAge: 0`) plus upstream Git references.  
**Purpose:** Keep CIRPHER implementation decisions aligned with current upstream browser code and official platform documentation. This is a source index and compatibility guide, not a claim that every listed API is implemented by Titanium.

## Upstream browser and extension projects

| Source | Current evidence captured | Why it matters |
| --- | --- | --- |
| [Titanium Browser repository](https://github.com/jqssun/android-titanium-browser) | `upstream/main` resolves to `d81aa6627983aa72d9213d5e886ac306753decf1`, matching this repository's inherited base. | Authoritative source for Android browser code, patches, build scripts, and extension integration. |
| [Titanium releases](https://github.com/jqssun/android-titanium-browser/releases) | Latest published tag observed: `v159.0.8154.112`, released 2026-12-18; tag commit `f568918e11e8265748d9c8f172c0d3dc74ef86f5`. `main` is a later/different commit and must not be replaced by the release tag without reviewing the diff. | Version and binary reference. The release page lists arm64 APK/AAB artifacts and checksums. |
| [Titanium Extension for Android](https://github.com/jqssun/android-titanium-extension) | Latest published tag observed: `v0.0.1` (2026-07-15); release assets were uploaded 2026-08-21. The repository README describes Android extension installation and marketplace support. | Reference implementation for Android-specific extension UX and packaging. Review its `main` branch as well as release assets; do not assume the release tag contains the latest source. |
| [Titanium Extension releases](https://github.com/jqssun/android-titanium-extension/releases) | Latest release page currently points to `v0.0.1`; it lists `titanium.crx` and `titanium.zip`. | Check this before changing the inherited `.gclient` extension-download hook. |

### Upstream status and update policy

At review time, `upstream/main` is the exact commit already inherited by CIRPHER (`d81aa66`). The latest published browser release tag is a separate commit (`f568918`). Do not blindly reset the CIRPHER base to a release tag: first inspect the commits between the branch and tag, submodule pins, patch set, build workflow, and extension hook. Keep the `upstream` remote fetch-only.

The Titanium README confirms extension installation from Chrome Web Store (with Desktop site), local CRX/ZIP, and unpacked extensions through `chrome://extensions` and Android's Storage Access Framework. It also describes the built-in Titanium extension as the route for additional Android-specific behavior. These are product-level capabilities; individual Chrome APIs still require runtime tests.

## Chromium Android build platform

- [Official Chromium Android build instructions](https://chromium.googlesource.com/chromium/src/+/main/docs/android_build_instructions.md)
- [Chromium Android documentation index](https://chromium.googlesource.com/chromium/src/+/main/docs/)

The current official build guide specifies Linux x86-64, at least 8 GB RAM (more than 16 GB recommended), and at least 100 GB free disk. The documented flow uses `depot_tools`, `fetch android`, `build/install-build-deps.sh`, `gclient runhooks`, GN configuration, and `autoninja`. These are upstream Chromium requirements; Titanium's scripts and patches add project-specific steps. Do not replace Titanium's `build.sh` with a generic `chrome_public_apk` command without checking its target configuration.

## Chrome Extensions platform APIs

| Official reference | API / behavior | CIRPHER implementation guidance |
| --- | --- | --- |
| [Chrome Extensions API reference](https://developer.chrome.com/docs/extensions/reference/api) | API index; page reports last updated 2026-12-21. | Treat API availability as a per-API and per-runtime question, not as blanket Android support. |
| [Browser namespace transition](https://developer.chrome.com/docs/extensions/develop/concepts/browser-namespace) | Chrome 148+ exposes the same extension API objects under both `chrome.*` and `browser.*`. | Titanium's Chromium 159 line is new enough by version, but verify the actual runtime and promise behavior before standardizing on `browser.*`. Keep compatibility fallback if supporting older bases. |
| [Action API](https://developer.chrome.com/docs/extensions/reference/api/action) | MV3 toolbar action and `default_popup`. | Preferred initial AI extension surface: an action popup, because Titanium documents extension popup behavior on Android. Test phone and tablet layouts. |
| [Tabs API](https://developer.chrome.com/docs/extensions/reference/api/tabs) | Tab lookup, navigation, and messaging-related operations. | Use only the smallest permissions needed; test against Titanium's actual runtime. |
| [Scripting API](https://developer.chrome.com/docs/extensions/reference/api/scripting) | MV3 script/CSS injection; requires `scripting` plus host permissions or `activeTab`. | Prefer user-initiated `activeTab` flows where practical. Verify injection on restricted/internal pages and Android. |
| [Extension service workers](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers) | Event-driven background context; unloaded when dormant and cannot access the DOM. | Do not rely on persistent globals or timers. Persist state and make event handlers restart-safe. |
| [Service worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle) | Documents idle shutdown and lifetime changes; page's own last-updated marker is 2023-05-02. | Treat lifecycle details as stable guidance but re-check when adopting newer runtime behavior. |
| [Side Panel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel) | Chrome 114+, MV3; creates a desktop-style side panel alongside a page. | The documentation does not establish support in Titanium Android. Do not make it a dependency; use `action.default_popup` or a normal extension page until a device test proves otherwise. |
| [Manifest V3 concepts](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3) | MV3 architecture and migration guidance. | New CIRPHER extension work should target MV3 unless a verified Titanium-specific requirement dictates otherwise. |

**Important distinction:** Titanium's project supports extensions and includes Chromium patches, but the general Chrome API catalogue is not a compatibility promise for Titanium on Android. For every API used by CIRPHER, record: manifest permission, minimum Chromium version, Android runtime test, phone/tablet behavior, and graceful fallback.

### Initial extension capability policy

1. Start with MV3 `action.default_popup`, `runtime` messaging, storage, and narrowly scoped content scripts.
2. Use `activeTab` for explicit user-triggered access to the current page where possible; avoid broad host permissions by default.
3. Design background logic for service-worker suspension and restart; persist state instead of relying on globals.
4. Treat `sidePanel`, desktop DevTools APIs, desktop capture, and other desktop/ChromeOS-specific APIs as unavailable until independently verified on Titanium Android.
5. Do not assume a Chrome API listed in official docs is implemented or enabled in the Titanium runtime. Maintain a tested capability matrix as code is added.

## Google AI Studio and Gemini integration

| Official reference | Current documented behavior | CIRPHER implication |
| --- | --- | --- |
| [Google AI Studio Build mode](https://aistudio.google.com/docs/aistudio-build-mode) | Supports GitHub import, multi-file editing, GitHub two-way sync, and ZIP export. Web apps use a server runtime; Android apps use Kotlin/Jetpack Compose. | Use Build mode to inspect and make controlled source changes only after repository import/access is verified. Preserve the Chromium build system and review diffs before syncing. |
| [Google AI Studio Android apps](https://aistudio.google.com/docs/aistudio-android) | Generates a standard Gradle/Kotlin/Compose Android app. Android projects are client-side only; server-side runtime and secrets management are not available in Android mode. | This is not a replacement for Titanium's Chromium C++ build pipeline and does not establish that AI Studio can compile this browser fork. |
| [Firebase AI Logic: Get started](https://firebase.google.com/docs/ai-logic/get-started) | Official client SDK guide for Gemini API; Android supports Kotlin/Java. Page reports last updated 2026-12-18. | Candidate native Android provider integration; review current SDK/BoM, model availability, and Firebase project requirements before implementation. |
| [Firebase AI Logic App Check](https://firebase.google.com/docs/ai-logic/app-check) | Firebase documents App Check enforcement for Firebase AI Logic and client attestation. The page reports automatic enforcement for projects from 2026-11-02. | Do not embed a raw Gemini API key in the APK. If calling models directly from Android, use Firebase AI Logic with App Check and configure debug/release attestation correctly. |

AI Studio's Android builder is a useful way to prototype a separate Kotlin/Compose app, but its documented output is a standard Android Gradle project. CIRPHER remains a Chromium/Titanium source build. The safest handoff is therefore: import the existing repository in Build mode where supported, run the reconnaissance instructions first, keep changes narrow, and continue to use the Titanium/Chromium build pipeline for APK validation.

For the browser extension, do not expose a Gemini key in extension JavaScript or packaged files. Use a properly authenticated backend/proxy or another approved secure provider path. Firebase AI Logic's Android SDK does not automatically solve credential protection for a browser extension.

## Vercel Labs lat.md

- [Canonical repository](https://github.com/vercel-labs/lat.md)
- [Official documentation](https://www.lat.md/)
- [CLI command reference](https://www.lat.md/docs/commands)
- [Quick start](https://www.lat.md/quick-start)
- [npm package](https://www.npmjs.com/package/lat.md)

CIRPHER initialized the official CLI (`lat.md` package version `0.13.14`) and uses `lat.md/` as its project knowledge graph. Run `lat check` after graph changes. The CLI's generated `AGENTS.md` is tool-owned; project-specific rules belong in `GEMINI.md` and project knowledge belongs in the graph.

## Refresh procedure

Before changing an API integration or Chromium base:

1. Fetch the official source page live and record its last-updated marker where provided.
2. Check the upstream repository's current branch and release tag separately.
3. Read the API's permission, availability, minimum-version, lifecycle, and platform notes.
4. Verify the API against the exact Titanium revision on an Android device or emulator.
5. Update this reference page and the relevant `lat.md/` sections; run `lat check` and `git diff --check`.

Do not equate a successful documentation fetch with runtime compatibility or a successful build.
