# Native integration audit — Chromium/Titanium Android

## Audit baseline

This is a source-level reconnaissance of the Chromium revision used by the checked-out Titanium/Vanadium pin. The Vanadium submodule is initialized at `112d89e35f651ac4d3b46d59cca592cb63f26e75`, tag `159.0.8154.112.0`; Titanium's build script derives Chromium version `159.0.8154.112` from that tag.

The full Chromium `src/` checkout is not present locally. To avoid downloading the full multi-gigabyte tree, the files below were read from Chromium Gitiles at the exact tag. This establishes source structure and candidate integration points, but does not prove that Titanium's complete patch series applies or that a modified APK builds.

## Main Android activity and toolbar lifecycle

| Concern | Exact source | Evidence | Engineering implication |
| --- | --- | --- | --- |
| Main tabbed browser activity | `chrome/android/java/src/org/chromium/chrome/browser/ChromeTabbedActivity.java` | `ChromeTabbedActivity` is the main tabbed-mode activity (around line 456). | This is the activity lifecycle owner, but avoid putting provider/network logic directly in this large class. |
| Native-ready toolbar setup | Same file, `initializeToolbarManager()` (around line 1524) | Calls `ToolbarManager.initializeWithNative(...)` after tab/layout dependencies are available. | A narrow coordinator can be attached here if it genuinely needs activity lifecycle and current-tab access. |
| Toolbar coordinator and extension UI | `chrome/android/java/src/org/chromium/chrome/browser/toolbar/ToolbarManager.java` | `initializeWithNative()` (around line 2747) owns tab selection, profile, browser controls, action registry, and toolbar coordinator setup. | Best existing orchestration boundary for a native toolbar feature; keep state in a dedicated coordinator/controller. |
| Phone toolbar drawing | `chrome/browser/ui/android/toolbar/java/src/org/chromium/chrome/browser/toolbar/top/ToolbarPhone.java` | Custom draw path explicitly lays out/draws optional button, sign-in, tab switcher, and menu controls (around lines 1687–1733). | A toolbar button is not just a layout XML change; it must respect drawing, visibility, animation, accessibility, and width/layout rules. |
| Java build inclusion | `chrome/android/BUILD.gn` | `android_library("chrome_java")` begins around line 289 and has a large dependency list. | A new native Java coordinator must be included in the correct GN target/dependency graph. |
| APK/AAB targets | Same BUILD.gn | `chrome_public_apk` around line 2120; `chrome_public_bundle` around line 2137. | Keep Titanium's GN/Ninja build pipeline; Android Studio Gradle is not a replacement. |

## Existing native AI implementation in Chromium (Glic)

The exact-tag source also contains a native AI integration named Glic:

- `chrome/browser/ui/android/actions/java/src/org/chromium/chrome/browser/ui/actions/glic/GlicActionCoordinator.java` is instantiated by `ToolbarManager.initializeWithNative()` when the action registry is available. It observes the current tab, updates the AI action state, handles Incognito by showing a disabled-state message, and forwards an explicit click through `GlicButtonDelegate`.
- `chrome/browser/glic/android/java/src/org/chromium/chrome/browser/glic/GlicUtils.java` explicitly says phones never use the Glic side panel; the side panel is for desktop and eligible tablets. This confirms that a phone UI should use a bottom-sheet-style surface rather than assume a desktop side panel.
- Glic is gated by profile eligibility and feature state; the existence of its source does not prove that Glic is enabled or available in the user's Titanium build.

**CIRPHER decision:** use Glic as a reference for lifecycle, tab observation, button state, and phone-sized AI surface. Do not make CIRPHER's provider contract a wrapper around Glic: it is a Google-owned feature with its own eligibility, profile, and backend assumptions. CIRPHER should retain its own provider-neutral coordinator and explicit page-data consent flow.

## Important extension-toolbar caveat

Chromium's `ToolbarManager.initializeWithNative()` checks the extension toolbar ViewStub, then obtains `ChromeAndroidTask`. The source comment says that task is available only on Desktop Android. The extension toolbar coordinator is created only when that task is non-null. Titanium's `patch.sh` additionally inserts an extension-toolbar ViewStub into the phone toolbar layout, adjusts a `ToolbarTablet` cast, and adds custom drawing in `ToolbarPhone`.

Therefore, the patch is evidence of an intended phone integration path, but it is not enough to conclude that the extension toolbar coordinator is active on a standard Android phone. The actual phone runtime path must be traced in the exact patched build. CIRPHER must not depend on an extension-toolbar button as its only native AI entry point.

## Titanium extension packaging path

1. The root `.gclient` hook invokes `extensions/bundle.py` and downloads the Titanium extension CRX from the companion repository's `releases/latest/download/titanium.crx` URL.
2. `extensions/bundle.py` reads the CRX header to derive the extension ID, reads the manifest version, updates `extensions/dist/bundled.json`, and adds the CRX to the extension asset GN lists.
3. `patch.sh` copies `extensions/dist` into the Chromium tree, injects `stage_bundled_extensions.inc`, adds the asset target to `chrome/android/BUILD.gn`, and calls `StageBundledExtensions` from Chromium's `ExternalPrefLoader`.

The use of a mutable `latest` release URL is a reproducibility risk. Before a production CIRPHER build, pin the companion CRX to an explicit release/version and record its SHA-256; do not silently change the upstream release mechanism in this reconnaissance phase.

## Candidate product integration

### AI Native

- Keep AI orchestration, provider selection, consent preview, and request lifecycle in a small CIRPHER-owned coordinator/service rather than expanding `ChromeTabbedActivity` with provider code.
- Use the existing activity/tab suppliers to obtain the current tab only after a user action.
- For the first native UI, prefer a stable app-menu or browser-owned surface over assuming the extension toolbar is active on phones.
- Share only a narrow request/response contract with the companion extension. Provider credentials must remain outside the APK and extension bundle.
- The current source audit does not yet identify a complete, verified Android-safe provider SDK/backend. Do not embed a raw Gemini/OpenAI key or send page data automatically.

### Zen Focus

- Treat Focus as a reversible browser UI state, not as a page script or a second browser.
- The eventual implementation should coordinate browser controls, system bars, back navigation, accessibility, and a visible exit affordance.
- Do not directly hide arbitrary root views or suppress origin/security indicators until the exact Chromium browser-controls and fullscreen lifecycle has been traced and tested.
- Exact-tag follow-up confirms a promising app-level integration seam: `TabbedModeTabDelegateFactory` composes the per-tab visibility delegate with the app-level delegate; `RootUiCoordinator` exposes that composed delegate; and `ComposedBrowserControlsVisibilityDelegate` returns `HIDDEN` when any child delegate requests it. A CIRPHER-owned visibility delegate can therefore be added without bypassing the compositor. This is a source-level candidate, not yet compiled or device-tested.
- `BrowserControlsManager.hideAndroidControls()` is not sufficient: its source comment explicitly limits it to the Android controls view and directs composited toolbar visibility to `BrowserControlsVisibilityDelegate`. Do not use it as the Focus mechanism.
- Do not commandeer persistent web fullscreen as Focus state until page fullscreen/video ownership and lifecycle are resolved. Keep system bars visible in the first Focus milestone.
- Detailed exact-tag evidence, controller contract, lifecycle rules, implementation sequence and acceptance tests: [Zen Focus implementation plan](ZEN_FOCUS_IMPLEMENTATION_PLAN.md).

## Build integration options to validate before implementation

1. A CIRPHER-owned Java `android_library` GN target under a dedicated directory, depended on by `//chrome/android:chrome_java`; this keeps feature code separate from upstream classes.
2. Minimal hooks from `ChromeTabbedActivity` / `ToolbarManager` to create and destroy that coordinator at the appropriate lifecycle point.
3. A separate native UI resource target only if the chosen surface needs custom layouts, strings, or drawables.

Do not add the target until the exact Chromium source tree has been populated and the existing Titanium patch script has applied successfully. The source-only audit cannot validate GN dependency closure or compile-time APIs.

## Verification status

- Confirmed: exact Titanium/Vanadium pin and its derived Chromium version.
- Confirmed from exact-tag Chromium source: tabbed activity, toolbar manager lifecycle, phone toolbar drawing path, extension toolbar conditional, native Glic action coordinator and phone form-factor guidance, and GN APK/bundle targets.
- Confirmed from tracked Titanium scripts: extension CRX staging and phone toolbar patch instructions.
- Runtime-confirmed on the physical phone: MV3 action popup, runtime messaging, storage read/write, tabs.query, and user-initiated activeTab + scripting on Kenh14.
- Runtime-confirmed on 2026-12-28: the CIRPHER AI MV3 service worker can be terminated through the Chromium DevTools Protocol and is restarted when the open popup sends its next runtime message; the popup receives the expected offline mock response after restart. This verifies the basic suspend/restart wake-up path, not persistence of extension storage.
- Not yet confirmed: storage persistence after full browser restart, Dân trí's exact error, actual extension-toolbar coordinator availability on the phone, whether Glic is enabled in the installed Titanium build, and any CIRPHER native code build.

## Source links

- [Chromium ChromeTabbedActivity.java at 159.0.8154.112](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/android/java/src/org/chromium/chrome/browser/ChromeTabbedActivity.java)
- [Chromium ToolbarManager.java at 159.0.8154.112](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/android/java/src/org/chromium/chrome/browser/toolbar/ToolbarManager.java)
- [Chromium ToolbarPhone.java at 159.0.8154.112](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/browser/ui/android/toolbar/java/src/org/chromium/chrome/browser/toolbar/top/ToolbarPhone.java)
- [Chromium chrome/android/BUILD.gn at 159.0.8154.112](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/android/BUILD.gn)
- [Chromium GlicActionCoordinator.java at 159.0.8154.112](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/browser/ui/android/actions/java/src/org/chromium/chrome/browser/ui/actions/glic/GlicActionCoordinator.java)
- [Chromium GlicUtils.java at 159.0.8154.112](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/browser/glic/android/java/src/org/chromium/chrome/browser/glic/GlicUtils.java)
