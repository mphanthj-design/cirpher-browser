# Titanium Android Extension API Capability Matrix

**Audit date:** 2026-12-28  
**CIRPHER base:** `555784eb8c5e3f38251325395f0ad01645d07c0b`  
**Titanium Extension source inspected:** `jqssun/android-titanium-extension` commit `d82ca42350bb22105a2655c37a95ab8bc15b6df9` (2026-08-21)  
**Runtime verification:** Not performed. No Android device is attached to ADB; Chromium source checkout and Vanadium submodule are absent on the audit machine.

This document separates source evidence from runtime compatibility. A source reference means the project contains code or patches intended to use/enable the capability; it does not prove that every API method works on every Android device.

## 1. Audit scope and repository facts

- CIRPHER's tracked repository contains Titanium's build scripts, patches, extension bundling helper, and product specifications.
- The Chromium checkout is fetched later by the build workflow. At this audit, `/mnt/Dev/cirpher-browser/src` does not exist.
- The `vanadium` submodule is not initialized.
- No APK/AAB build artifact was found in the repository.
- `.gclient` downloads the latest published `titanium.crx` release asset at build time. That binary is not guaranteed to be byte-for-byte equivalent to the separately inspected extension repository `main` source commit above.
- The inspected companion extension manifest is MV3 and declares: `downloads`, `tabs`, `cookies`, `contextMenus`, `storage`, `declarativeNetRequestWithHostAccess`, and `<all_urls>` host access. CIRPHER should not copy its broad permissions by default.

## 2. API capability matrix

Status meanings:

- **Source-backed:** visible in Titanium/companion-extension source or build patches.
- **Candidate:** standard documented Chrome API, but not yet verified on the exact Titanium Android build.
- **Unverified:** no sufficient evidence in the inspected source; device test required.
- **Avoid for MVP:** unnecessary or potentially too broad for CIRPHER's first implementation.

| Capability | Evidence in inspected source | CIRPHER status | Implementation decision |
| --- | --- | --- | --- |
| Manifest V3 | Companion extension `src/manifest.json` sets `manifest_version: 3`; service worker declared. | Source-backed | Use MV3 for new CIRPHER extension code. |
| `action.default_popup` | Companion manifest declares `action.default_popup: popup.html`. Titanium patch adjusts Android extension toolbar and popup anchoring/sizing (`patch.sh`, extension sections around lines 105-127). | Source-backed, runtime unverified | Preferred initial extension UI. Test phone and tablet separately. |
| `runtime.onMessage`, `runtime.sendMessage`, `runtime.getURL`, lifecycle events | Companion `background.js`, `popup.js`, `send.js` use runtime messaging, extension URLs, `onInstalled`, and `onStartup`. | Source-backed, runtime unverified | Use a small typed message contract; validate sender and payload. |
| `storage.local`, `storage.onChanged` | Companion `common.js`, `options.js`, and `background.js` persist settings/logs and observe changes. | Source-backed, runtime unverified | Suitable for small preferences and durable state. Never put provider secrets here. |
| Extension service worker | Companion manifest registers `background.js` as service worker. | Source-backed | Treat it as suspendable/restartable. Persist state. The companion's in-memory `handledIds` set is transient and must not be copied as durable state. |
| `tabs.query/create/update/remove` | Companion `background.js` reads active tabs, opens extension pages, navigates, and closes tabs. | Source-backed, runtime unverified | Request the `tabs` permission only if sensitive tab fields are actually needed; otherwise use the narrowest API access. |
| `downloads` | Companion uses `downloads.download/cancel/erase/search/acceptDanger` and download events. Titanium patch includes Android extension install/download adjustments. | Source-backed, runtime unverified | Not required for CIRPHER AI MVP. Review dangerous-download behavior separately; do not auto-accept danger prompts for AI features. |
| `cookies` | Companion uses `cookies.getAll` and requests the `cookies` permission plus broad host access. | Source-backed, high sensitivity | Do not request for CIRPHER AI. Never transmit cookies/page credentials to an AI provider. |
| `contextMenus` | Companion builds a download-manager context menu and handles clicks. | Source-backed, runtime unverified | Optional later UX; not needed for first AI popup. |
| `declarativeNetRequest` | Companion declares `declarativeNetRequestWithHostAccess` and toggles packaged rulesets. | Source-backed, runtime unverified | Avoid for MVP unless a clearly defined network-control feature requires it. |
| Content scripts | Companion manifest injects scripts on a specific Microsoft Edge Add-ons URL pattern. | Source-backed, runtime unverified | Keep matches narrow. For page summarization, prefer explicit user action and temporary `activeTab` access over `<all_urls>`. |
| `scripting.executeScript/insertCSS` | Not used by the inspected companion manifest/source. Official Chrome API exists. | Candidate / unverified | Do not depend on it until a minimal Android test passes. |
| `activeTab` | Not declared by the inspected companion extension. | Candidate / unverified | Preferred permission model for user-triggered page access if Titanium supports the required behavior. Test before implementation. |
| `browser.*` namespace | Chrome documents aliasing of extension APIs under `browser.*` from Chrome 148. The inspected companion extension uses `chrome.*`. | Candidate, version-dependent | Keep `chrome.*` for compatibility in the first prototype; test namespace behavior before adopting `browser.*`. |
| `sidePanel` | No evidence in companion source or Titanium Android patch inspected. Chrome docs describe a desktop-style side panel. | Unverified / avoid for MVP | Do not use as the Android AI surface. Use action popup or a normal extension page. |
| Native Messaging (`connectNative`, `sendNativeMessage`) | No evidence in inspected source or patch set. | Unverified | Do not assume Android host support. Native AI should use an explicit browser/native integration, not an assumed native-messaging host. |
| Incognito split mode | Companion manifest declares `incognito: split`; Titanium patch adjusts extension/incognito behavior. | Source-backed, runtime unverified | Test profile isolation and storage separation before supporting AI in Incognito. Default to not sending Incognito content. |
| `chrome.tts`, `tabCapture`, `offscreen`, `sidePanel` | Not found in inspected companion extension source; not established by Titanium patch evidence reviewed here. | Unverified | Exclude from MVP. |
| Titanium bundled extension loading | `extensions/bundle.py`, `extensions/BUILD.gn`, `extensions/stage_bundled_extensions.inc`, `.gclient`, and `patch.sh` stage CRX assets and register external extension preferences. | Source-backed build integration; runtime unverified | Use the existing bundling path only after reviewing the fetched release asset and testing installation/upgrade behavior. |

## 3. Titanium-specific patch evidence

The tracked `patch.sh` indicates these Android extension integration points:

- **Bundled extension registration:** injects `stage_bundled_extensions.inc` into Chromium's `ExternalPrefLoader` and calls `StageBundledExtensions` after standalone extension preferences are read.
- **Android toolbar:** adds an extension toolbar container and custom drawing/anchoring behavior for extension actions.
- **Popup behavior:** changes extension popup anchoring, file-picker interaction, and phone popup sizing.
- **Extension process handling:** raises extension process importance and adds delayed reload behavior after selected renderer termination cases.
- **Unpacked extension loading:** includes Android Storage Access Framework path handling changes in Chromium's virtual document path.
- **Install policy:** modifies off-store CRX install checks for selected marketplace domains.
- **Manifest V2 compatibility:** patch lines 96-97 change MV2 deprecation/allow flags. This is an upstream compatibility patch, not a reason for CIRPHER to start new work on MV2.

These are patch instructions, not the resulting Chromium implementation. The Chromium source tree must be fetched at the exact pinned revision before verifying that each patch applies cleanly and produces the intended behavior.

## 4. Recommended CIRPHER MVP permission set

Start with the smallest useful surface:

- Manifest V3.
- `action.default_popup` for the AI entry point.
- `runtime` messaging.
- `storage` for preferences only.
- Narrow content script match patterns only if popup + user-initiated page access cannot meet the feature.
- Prefer `activeTab` for a user-triggered current-page action, but only after an Android runtime test proves it works.
- No `cookies`, `<all_urls>`, `downloads`, `declarativeNetRequest`, `nativeMessaging`, or `sidePanel` for the first AI prototype.

The extension must show what page data will be sent and wait for an explicit user action. Do not store API keys in extension storage or packaged JavaScript. Do not transmit cookies, authentication headers, or other credentials.

## 5. Minimal device test plan

Run these tests on the exact CIRPHER/Titanium APK and record device model, Android version, Chromium version, APK hash, extension version, and results.

1. Install a minimal MV3 extension with an action popup.
2. Open and close the popup repeatedly on phone; repeat on tablet if supported.
3. Send a message from popup to service worker and receive a response.
4. Suspend/restart the service worker; verify persisted settings remain and no correctness depends on global variables.
5. Read/write `storage.local`; verify persistence after browser restart.
6. Query the active tab and open a normal extension page.
7. Test user-initiated `activeTab` access and `scripting.executeScript` separately; record permission prompts and restricted pages.
8. Verify extension content scripts do not run on internal browser pages or unrelated sites.
9. Test browser restart, extension update, and extension process termination/reload.
10. Test regular vs Incognito profile isolation; verify no page content is sent in Incognito by default.
11. Test bundled CRX install/upgrade only after confirming the exact CRX downloaded by `.gclient`.

**Pass criteria:** no crashes; popup remains usable; service worker can restart safely; permissions match the manifest; no cross-profile leakage; user can see and cancel any AI page-data transfer.

## 6. Current blockers and next engineering step

Runtime compatibility is not yet established because:

- `adb devices -l` returned no connected Android device.
- Chromium `src/` checkout is absent.
- Vanadium submodule is uninitialized.
- No CIRPHER APK/AAB is present.
- The current build hook downloads the Titanium Extension release asset separately from the inspected source checkout.

Next safe step: fetch/initialize the exact pinned Chromium + Vanadium build inputs using the existing Titanium build workflow, then build a minimal MV3 test extension and verify it on an attached Android device. Do not implement AI or Zen Focus against guessed native/extension APIs before this test.

## 7. Sources

- [Titanium Browser source](https://github.com/jqssun/android-titanium-browser)
- [Titanium Browser README and extension installation](https://github.com/jqssun/android-titanium-browser#usage)
- [Titanium Extension source](https://github.com/jqssun/android-titanium-extension)
- [Titanium Extension README](https://github.com/jqssun/android-titanium-extension/blob/main/README.md)
- [Chrome Extensions API reference](https://developer.chrome.com/docs/extensions/reference/api/)
- [Chrome browser namespace transition](https://developer.chrome.com/docs/extensions/develop/concepts/browser-namespace)
- [Chrome scripting API](https://developer.chrome.com/docs/extensions/reference/api/scripting)
- [Chrome service worker concepts](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers)
- [Chrome Side Panel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel)
