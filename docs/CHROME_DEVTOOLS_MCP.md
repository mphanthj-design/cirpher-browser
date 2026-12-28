# Chrome DevTools MCP for CIRPHER Android testing

Reviewed: 2026-12-28
Upstream: https://github.com/ChromeDevTools/chrome-devtools-mcp
Official configuration guide: https://developer.chrome.com/docs/devtools/agents/get-started/configuration

## Why CIRPHER uses it

Chrome DevTools MCP gives an agent structured browser-debugging tools over Chrome DevTools Protocol (CDP): page navigation and inspection, DOM/accessibility snapshots, screenshots, console messages, network requests, JavaScript evaluation, performance traces, and optional extension-related tools.

For the Titanium Android test phone, ADB provides the USB transport and CDP provides browser inspection. Chrome DevTools MCP can connect to the forwarded CDP HTTP endpoint without launching a second browser or changing the user's Chrome Canary profile.

## Verified local environment

- Ubuntu host: `kent-All-Series`.
- Android device: Xiaomi `23021RAAEG` / `tapas`, Android 15 / API 35.
- Titanium package: `io.github.jqssun.helium`, version `159.0.8154.112`.
- ADB serial: `a08af65e`.
- Forwarded CDP endpoint: `http://127.0.0.1:19222`.
- CDP browser reports Chrome `159.0.8154.112`, protocol `1.3`.
- Node.js `v26.14.0`, npm `12.2.3`.
- Chrome DevTools MCP npm package tested: `1.17.0` (2026-12-17).

## Connect to Titanium

First ensure the phone is connected and Titanium is open:

```bash
adb devices -l
adb -s a08af65e forward tcp:19222 localabstract:chrome_devtools_remote
curl -fsS http://127.0.0.1:19222/json/version
```

Then start the MCP server in stdio mode:

```bash
npx -y chrome-devtools-mcp@1.17.0 \
  --browserUrl=http://127.0.0.1:19222 \
  --no-usage-statistics \
  --no-performance-crux \
  --logFile=/tmp/chrome-devtools-mcp-titanium.log
```

Example MCP client configuration:

```json
{
  "mcpServers": {
    "chrome-devtools-titanium": {
      "command": "npx",
      "args": [
        "-y",
        "chrome-devtools-mcp@1.17.0",
        "--browserUrl=http://127.0.0.1:19222",
        "--no-usage-statistics",
        "--no-performance-crux",
        "--logFile=/tmp/chrome-devtools-mcp-titanium.log"
      ]
    }
  }
}
```

The ADB forward must exist before the MCP server connects. The MCP server does not create the ADB forward itself. To disconnect the forwarded port when testing is finished:

```bash
adb -s a08af65e forward --remove tcp:19222
```

## Runtime compatibility test (2026-12-28)

The MCP server successfully connected to Titanium over the forwarded CDP endpoint.

- MCP initialize returned server `chrome_devtools`, version `1.17.0`.
- `tools/list` returned 38 standard tools with the default categories.
- `list_pages` successfully listed Titanium tabs, including `chrome-native://newtab/` and the Chrome Web Store page.
- With `--categoryExtensions`, `tools/list` returned 43 tools, adding `install_extension`, `list_extensions`, `reload_extension`, `trigger_extension_action`, and `uninstall_extension`. The official configuration guide says this category is supported only with a pipe connection; listing the tools over `--browserUrl` does not mean they can execute against a remote CDP browser.
- With extension category enabled, `list_pages` also discovered the running AdBlock MV3 service worker (`abp-background.js`).
- Calling `list_extensions` against Titanium returned CDP protocol error: `Extensions.getExtensions` wasn't found. This is consistent with the official pipe-only limitation and the remote CDP transport; it is not sufficient to conclude Titanium alone caused the failure. Do not use MCP extension install/reload/uninstall tools on this remote-CDP connection. Use Titanium Developer mode / SAF for installation and CDP page/service-worker inspection for debugging.

**Conclusion:** core page-scoped DevTools MCP works against Titanium CDP in this test. Service-worker target discovery works. The optional extension-management category is documented as pipe-only; its tools are not suitable for this remote `--browserUrl` connection. `list_extensions` failed with `Extensions.getExtensions` not found. This is not proof that every MCP tool or Chrome API works on every Titanium version.

## Recommended CIRPHER use

Use Chrome DevTools MCP for:

1. `list_pages`, `take_snapshot`, `take_screenshot`: inspect tabs and rendered UI.
2. `list_console_messages`, `get_console_message`: diagnose extension popup/content page errors.
3. `list_network_requests`, `get_network_request`: inspect page requests and failures (avoid exporting auth headers/cookies).
4. `evaluate_script`: read-only DOM checks or controlled test assertions on pages we own.
5. `performance_start_trace`, `performance_stop_trace`, `performance_analyze_insight`: profile browser/page performance when useful.
6. `list_pages` service-worker section: discover extension service-worker targets when running.

Keep ADB for device-level work: install APKs, push test fixtures, capture full device screenshots, read logcat, and forward CDP. Use MCP for browser-level inspection. Use the Android CLI for UI hierarchy, taps, text input, and device screenshots where its current version supports the operation.

## Important compatibility and safety limits

- The upstream project officially supports Google Chrome and Chrome for Testing. Other Chromium browsers may work but are not guaranteed. Titanium is a Chromium fork; our successful connection is empirical compatibility evidence for this exact version, not official upstream support.
- Connecting to a logged-in browser exposes page contents and can allow browser interaction. Do not connect this server to sensitive sessions unless necessary.
- The server's usage statistics are enabled by default; this CIRPHER config explicitly opts out. CrUX field-data lookups are also disabled in this config.
- Do not use `--autoConnect` for Titanium; it is designed for local Chrome profile discovery. Use the explicit forwarded `--browserUrl` endpoint.
- Do not start a second Chrome instance or use a new profile for this Titanium test path.
- The `--categoryExtensions` tools are not equivalent to Chrome's extension APIs. Titanium's missing `Extensions.getExtensions` method means the management API is currently unavailable through this route.
- Do not send page cookies, authorization headers, passwords, or other session secrets into logs or model context. Redact network headers when investigating authenticated pages.

## Upstream features worth using

- DOM and accessibility snapshots, CSS inspection, screenshots, console and network diagnostics.
- Performance trace analysis, including the v1.17.0 custom-track analysis tool.
- Optional screencast capture of the browser window.
- Agent skills for accessibility, cookie/session debugging, LCP, memory leaks, and troubleshooting. Keep skills aligned with the installed MCP version.

For official Chrome documentation lookup, Google also provides the Developer Knowledge MCP with `search_documents`, `get_documents`, and `answer_query`. It complements DevTools MCP: one inspects live browser behavior, the other retrieves current Google developer documentation.


## Official references

- [Chrome DevTools MCP repository and README](https://github.com/ChromeDevTools/chrome-devtools-mcp)
- [Chrome DevTools MCP tool reference](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/docs/tool-reference.md)
- [Chrome DevTools MCP changelog](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/CHANGELOG.md)
- [Chrome DevTools Agents configuration](https://developer.chrome.com/docs/devtools/agents/get-started/configuration)
- [Chrome DevTools remote debugging on Android](https://developer.chrome.com/docs/devtools/remote-debugging)
- [Google Developer Knowledge MCP](https://developers.google.com/knowledge/mcp)
