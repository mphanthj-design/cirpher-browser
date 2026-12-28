# Titanium Android Extension API Capability Matrix

**Audit date:** 2026-12-28  
**CIRPHER base:** `555784eb8c5e3f38251325395f0ad01645d07c0b`  
**Titanium Extension source inspected:** `jqssun/android-titanium-extension` commit `d82ca42350bb22105a2655c37a95ab8bc15b6df9` (2026-08-21)  
**Runtime verification:** Partial, on a physical Xiaomi Android 15 device using Titanium `159.0.8154.112` (details and exact PASS scope are recorded in Sections 6 and 10). Chromium source checkout and Vanadium submodule are still absent, so native build/patch verification remains outstanding.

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
| `action.default_popup` | Companion manifest declares `action.default_popup: popup.html`. Titanium patch adjusts Android extension toolbar and popup anchoring/sizing (`patch.sh`, extension sections around lines 105-127). Device shows extension actions in toolbar; user confirms an extension installs and works. | Source-backed; extension installation/action UI observed, custom popup not yet tested | Preferred initial extension UI. Test popup interaction and phone/tablet separately. |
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

## 6. Device runtime verification (2026-12-28)

**Device:** Xiaomi 23021RAAEG (`tapas_global`), Android 15 / API 35, ABI `arm64-v8a`.

**Browser:** package `io.github.jqssun.helium`, Titanium `159.0.8154.112`, versionCode `815411274`. The installed package is separate from Chrome (`com.android.chrome`).

**Observed results:**

- `adb devices -l` reports the phone as `device` (USB authorized).
- The Titanium process is running.
- `chrome://extensions/` renders the extensions management UI and Developer mode is enabled (verified from an ADB screenshot).
- The UI shows AdBlock and the built-in Titanium extension enabled. The user reports a separately installed extension also works; its name/API coverage has not yet been independently recorded.
- `/proc/net/unix` exposes `@chrome_devtools_remote`.
- `adb forward tcp:19222 localabstract:chrome_devtools_remote` succeeds. Port 9222 was already occupied on the Ubuntu host, so a free alternate port was used.
- `GET http://127.0.0.1:19222/json/version` returns package `io.github.jqssun.helium`, Browser `Chrome/159.0.8154.112`, Protocol-Version `1.3`, and a browser WebSocket debugger URL.
- `GET http://127.0.0.1:19222/json/list` returns three page targets at the time of test: `chrome://extensions/`, the AdBlock Chrome Web Store page, and `chrome-native://newtab/`.

**Conclusion:** remote debugging of Titanium page targets over ADB/CDP is confirmed. This is stronger than merely detecting the phone in `chrome://inspect`. Extension popup, service-worker target visibility, and individual extension APIs remain unverified until the CIRPHER smoke extension is loaded and its button is run.

### Reproducible CDP connection

```bash
adb devices -l
adb -s a08af65e forward tcp:19222 localabstract:chrome_devtools_remote
curl -sS http://127.0.0.1:19222/json/version
curl -sS http://127.0.0.1:19222/json/list
```

Open `chrome://inspect/#devices` in desktop Chrome/Canary and enable **Discover USB devices** for the standard GUI workflow. The manual ADB forward is useful when automatic discovery fails or when scripting CDP access. Remove the forward when finished with `adb -s a08af65e forward --remove tcp:19222`.

**Important scope distinction:** Android Developers' `setWebContentsDebuggingEnabled(true)` instructions are specifically for apps embedding Android `WebView`; they require changing that app's source code. Titanium exposes a Chromium browser DevTools socket directly, so its live browser tabs are debugged through the discovered `chrome_devtools_remote` socket. Do not confuse the WebView setup flag with Titanium's already-observed CDP endpoint.

### CIRPHER smoke fixture — runtime results

**Executed on device:** 2026-12-28, Titanium `159.0.8154.112`, Android 15 / API 35. Extension ID: `mjpfkedkdmolibcdbocbodfmhfcffgin`.

| Test | Observed result | Status |
| --- | --- | --- |
| MV3 extension installation and popup rendering | Popup titled `CIRPHER MV3 test` opened as a `chrome-extension://.../popup.html` page target. | Pass |
| `chrome.tabs.query({active:true,currentWindow:true})` | Returned one active tab and a tab ID. `url` was `null` on `chrome://extensions/`, consistent with restricted URL visibility for this permission set. | Pass for query; URL access not established |
| `chrome.storage.local` | Write then read returned `storage-write-ok`. | Pass |
| Popup → service worker messaging | `runtime.sendMessage` received `{ok:true, worker:"alive"}` and echoed the payload. | Pass |
| Service worker DevTools target | CDP `/json/list` exposed a `type: "service_worker"` target for `service-worker.js`. | Target discovery pass; lifecycle suspend/restart not yet tested |

**Conclusion:** Titanium supports this tested subset of Manifest V3 on the tested phone: action popup, runtime messaging to a service worker, storage.local read/write, and tabs.query. Do not generalize this result to every Chrome Extension API. `activeTab`-based page access, `scripting.executeScript`, URL visibility on normal HTTPS pages, persistence after browser restart, and service-worker suspension/restart still require separate tests.

### CIRPHER smoke fixture prepared

Location in repository: `tests/android-extension-smoke/`. A copy is on the phone at `/sdcard/Download/cirpher-android-extension-smoke/`; a ZIP is also at `/sdcard/Download/cirpher-android-extension-smoke.zip`. It requests only `storage` and `activeTab` and tests: popup rendering, `runtime.sendMessage` to the MV3 service worker, `storage.local` read/write, and `tabs.query`. It has been loaded and run successfully as documented above.

## 7. Current blockers and next engineering step

- Extension service-worker suspend/restart lifecycle has not yet been verified.
- `scripting.executeScript` and user-initiated `activeTab` access pass on Kenh14.vn; Dân trí needs a retest with the exact error captured.
- Persistence after a full browser restart remains unverified.
- Chromium `src/` checkout is absent; Vanadium submodule is initialized at the exact Titanium 159.0.8154.112 pin; no CIRPHER APK/AAB exists.
- Exact-tag Chromium Gitiles source reconnaissance now maps `ChromeTabbedActivity`, `ToolbarManager`, `ToolbarPhone`, and GN APK targets. See [the native integration audit](NATIVE_INTEGRATION_AUDIT.md). The complete Titanium patch application and phone extension-toolbar coordinator path are still unverified.
- The current build hook downloads the Titanium Extension release asset separately from the inspected source checkout.

Next safe steps: verify service-worker suspend/restart and storage persistence after a full browser restart without losing the user's current session; retest Dân trí while capturing its exact error; and trace the extension-toolbar coordinator's availability on a standard Android phone. Do not begin a full Chromium build or claim a CIRPHER APK exists before the exact patch series and build prerequisites are validated.


## 8. Android CLI and current official debugging references

Google's Android CLI is installed locally at `/usr/local/bin/android`, currently reporting `1.1.17123800`. The CLI reports a newer version `1.1.17205650` is available; it has not been updated during this audit. Official Android CLI documentation now includes device interaction (`android input`), screen capture/inspection (`android screen`), UI hierarchy inspection (`android layout`), APK analysis (`android analyze`), profiling, and device mirroring (`android device hub`). These can complement ADB/CDP: use Android CLI for device/UI-level actions and Chrome DevTools/CDP for browser internals.

## 9. Sources

- [Titanium Browser source](https://github.com/jqssun/android-titanium-browser)
- [Titanium Browser README and extension installation](https://github.com/jqssun/android-titanium-browser#usage)
- [Titanium Extension source](https://github.com/jqssun/android-titanium-extension)
- [Titanium Extension README](https://github.com/jqssun/android-titanium-extension/blob/main/README.md)
- [Chrome Extensions API reference](https://developer.chrome.com/docs/extensions/reference/api/)
- [Chrome browser namespace transition](https://developer.chrome.com/docs/extensions/develop/concepts/browser-namespace)
- [Chrome scripting API](https://developer.chrome.com/docs/extensions/reference/api/scripting)
- [Chrome service worker concepts](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers)
- [Chrome Side Panel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel)

- [Chrome DevTools remote debugging on Android](https://developer.chrome.com/docs/devtools/remote-debugging)
- [Android Developers: Debugging WebViews with Chrome DevTools](https://developer.android.com/develop/ui/views/layout/webapps/debug-chrome-devtools)
- [Chrome Extensions: Debug extensions and service workers](https://developer.chrome.com/docs/extensions/get-started/tutorial/debug)
- [Chrome Extensions: Service worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)
- [Android CLI overview](https://developer.android.com/tools/agents/android-cli)

- [Android CLI release notes](https://developer.android.com/tools/agents/android-cli/release-notes)
- [Android CLI input command](https://developer.android.com/tools/agents/android-cli/commands/input)
- [Android CLI command reference](https://developer.android.com/tools/agents/android-cli/commands)
- [Android WebView debugging API reference](https://developer.android.com/reference/android/webkit/WebView#setWebContentsDebuggingEnabled(boolean))

## 10. Follow-up runtime test: activeTab and scripting (2026-12-28)

The smoke fixture was updated to request the additional `scripting` permission alongside `storage` and `activeTab`. The popup now calls `chrome.scripting.executeScript` only after the user presses its test button, and reads only the active page's title, URL, and `document.readyState`.

**Observed on the attached Xiaomi / Titanium 159.0.8154.112:**

| Test | Page / observed result | Status |
| --- | --- | --- |
| `tabs.query` active tab | Returned one active tab with ID and URL `https://m.kenh14.vn/`. | Pass |
| `activeTab` grant | Popup-triggered operation could access the current HTTPS page after the user opened the extension popup and pressed the test button. | Pass for this user-gesture flow |
| `scripting.executeScript` | Returned `{title: "Kênh tin tức giải trí - Xã hội - Kenh14.vn", href: "https://m.kenh14.vn/", readyState: "complete"}`. | Pass |
| `storage.local` | Write/read returned `storage-write-ok`. | Pass (same browser session) |
| Popup → service worker | Returned `{ok:true, worker:"alive"}` and a persisted message record. | Pass |

The user also reported that a test on `dantri.com.vn` displayed an unsupported/error message, while `kenh14.vn` passed. The exact Dân trí error text was not captured, so this is recorded as a site-specific retest item, not evidence that the API is unsupported globally. The successful Kenh14 result confirms the tested API path on at least one ordinary HTTPS site.

**Updated conclusion:** `activeTab` plus `chrome.scripting.executeScript` are runtime-confirmed for a user-initiated popup action on Kenh14.vn on the tested Titanium build. This does not establish behavior on restricted browser pages, every website, or all extension APIs. Persistence across a full browser restart and service-worker suspension/restart remain outstanding.
