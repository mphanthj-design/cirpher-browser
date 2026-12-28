# CIRPHER Android device test — 2026-12-28

## Device and browser

- Device: Xiaomi 23021RAAEG (`tapas_global`), Android 15 / API 35, arm64-v8a.
- Browser package: `io.github.jqssun.helium` (Titanium Browser 159.0.8154.112).
- Test transport: Android Debug Bridge + Chromium DevTools Protocol on forwarded port 19222.
- Tested extension: CIRPHER AI 0.1.0 (`ahpfcaddbnigjlclcodkdknbafaomnag`).

## Results

| Test | Result | Evidence |
|---|---|---|
| MV3 popup opens | PASS | CDP page target `chrome-extension://.../popup.html` and on-device UI hierarchy. |
| Explicit page-context action | PASS | Kênh14 article title and URL captured after user action. |
| Selected text extraction | PASS | 177-character selected excerpt shown in popup. |
| Popup → service worker messaging | PASS | Offline mock response displayed. |
| Service-worker suspend/wake-up | PASS | CDP `Target.closeTarget` terminated the extension service-worker target; the next popup runtime message restarted it and the offline response remained available. |
| Live AI provider | NOT IMPLEMENTED | Mock provider only; no model API request. |
| Zen Focus | NOT IMPLEMENTED | Requirement only; no native implementation or APK build yet. |

## Limits

- This test did not restart Titanium or Android.
- It does not establish extension storage persistence after a full browser restart.
- It does not test Dân trí; the exact prior error has not been captured.
- It does not establish that the extension toolbar coordinator is active on Android phones.
- It does not test native CIRPHER code or a CIRPHER APK.
