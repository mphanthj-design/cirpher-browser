# CIRPHER Android MV3 smoke test

A deliberately small unpacked Manifest V3 extension for validating Titanium Browser on a physical Android device.

## Checks
- `action.default_popup` renders the popup.
- `chrome.runtime.sendMessage` reaches the extension service worker and receives a response.
- `chrome.storage.local` can write and read a value.
- `chrome.tabs.query({active:true,currentWindow:true})` returns the active tab.
- After the user opens this popup on an ordinary HTTPS page, `chrome.scripting.executeScript` reads only the page title, URL and readyState using the temporary `activeTab` grant.

## Install on the test device
1. Copy this directory to the device's Downloads folder.
2. Open `chrome://extensions/`, keep Developer mode enabled, and choose **Load unpacked**.
3. Use Android's file picker to select this directory if Titanium exposes the unpacked-folder flow.
4. Open an ordinary HTTPS page (not `chrome://` or another internal page), open the CIRPHER extension popup, and tap **Run compatibility test**.
5. Record the visible result and inspect service-worker logs through DevTools if available.

This fixture intentionally does not request broad host permissions, `cookies`, `debugger`, or network access.
