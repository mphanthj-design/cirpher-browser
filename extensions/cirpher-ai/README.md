# CIRPHER AI — Android extension MVP

This is the first provider-neutral extension UI prototype for Titanium Android. It deliberately uses a local mock provider and has no network permission.

## What it does

1. The user opens the action popup.
2. The user presses **Lấy ngữ cảnh đã chọn**. Only then does the popup call the Chrome scripting API.
3. The injected function reads the page title, URL, and text the user has selected. It does not read the full page.
4. The popup displays that data for review.
5. The user presses **Chạy mô phỏng AI offline**. The popup sends the reviewed context to the MV3 service worker.
6. The service worker calls the mock provider and returns a local demonstration response.

## Privacy and scope

- No host permissions, cookies, downloads, broad content scripts, or network permissions.
- No API key or provider credential is stored in the extension.
- Page context is not read until the user presses the context button.
- The demo does not transmit data and is not a real AI answer.
- Internal browser pages and some restricted pages may reject script injection.

## Install for device testing

1. Copy this directory to the phone.
2. Open chrome://extensions/ in Titanium and keep Developer mode enabled.
3. Use **Load unpacked** and select this directory through Android's file picker.
4. Open an ordinary HTTPS page and select a short text passage.
5. Open the CIRPHER AI popup, press **Lấy ngữ cảnh đã chọn**, inspect the preview, then press **Chạy mô phỏng AI offline**.

## Checks

Run from the repository root:

    node --check extensions/cirpher-ai/popup.js
    node --check extensions/cirpher-ai/service-worker.js
    node --check extensions/cirpher-ai/mock-provider.js
    python3 -m json.tool extensions/cirpher-ai/manifest.json

The next phase may replace the mock provider behind the same message contract with a reviewed authenticated backend. Do not add provider credentials to this extension.
