# Platform APIs and reference sources

This page records the authoritative API sources and the compatibility rules used when adding CIRPHER features.

## Browser engine and Titanium base

CIRPHER inherits the Titanium Android browser source and Chromium patches. The upstream base and release distinction are tracked in [[upstream#Source and license]] and [[docs/REFERENCE_DOCS.md]]. Do not change Chromium or Vanadium pins without reviewing the full upstream diff and build implications.

## Extension API compatibility

Chrome API documentation does not guarantee Titanium Android support. See [[docs/REFERENCE_DOCS.md]] and [the detailed Titanium Android API matrix](../docs/TITANIUM_ANDROID_API_MATRIX.md).

The audit found Titanium-specific patch instructions for bundled extension registration, toolbar actions, popup behavior, extension process priority/reload, unpacked extension paths, and selected off-store installation. The companion Titanium extension source uses MV3 with action popup, runtime messaging, storage, tabs, downloads, cookies, context menus, and declarativeNetRequest.

This source evidence is not an Android runtime compatibility guarantee. The current workstation has no connected ADB device and no fetched Chromium checkout, so API behavior remains unverified.

Prefer MV3 action popups and explicit user-triggered access. Treat desktop side panels, native messaging, scripting, and DevTools APIs as unverified until device-tested.

## Native AI provider

AI Studio Android mode creates a client-side Kotlin/Compose app. See [[docs/REFERENCE_DOCS.md]] for its limits and Firebase AI Logic references.

For native Gemini calls, use Firebase AI Logic with App Check. Do not embed raw provider keys in APKs.

## Extension AI provider

An MV3 extension cannot inherit the native Firebase AI Logic SDK setup.

Use a separately reviewed authenticated backend/provider path, and require explicit user action before transmitting page content.

## Refresh and verification

The live source inventory and refresh procedure are maintained in [[docs/REFERENCE_DOCS.md]]. API compatibility is considered established only after testing against the exact Titanium revision on Android.
