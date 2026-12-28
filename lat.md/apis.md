# Platform APIs and reference sources

This page records the authoritative API sources and the compatibility rules used when adding CIRPHER features.

## Browser engine and Titanium base

CIRPHER inherits the Titanium Android browser source and Chromium patches. The upstream base and release distinction are tracked in [[upstream#Source and license]] and [[docs/REFERENCE_DOCS.md]]. Do not change Chromium or Vanadium pins without reviewing the full upstream diff and build implications.

## Extension API compatibility

Chrome documents the general extension platform, not guaranteed Titanium Android support. See [[docs/REFERENCE_DOCS.md]] for the compatibility policy.

Prefer MV3 action popups and explicit user-triggered access. Treat desktop side panels and DevTools APIs as unverified until device-tested.

## Native AI provider

AI Studio Android mode creates a client-side Kotlin/Compose app. See [[docs/REFERENCE_DOCS.md]] for its limits and Firebase AI Logic references.

For native Gemini calls, use Firebase AI Logic with App Check. Do not embed raw provider keys in APKs.

## Extension AI provider

An MV3 extension cannot inherit the native Firebase AI Logic SDK setup.

Use a separately reviewed authenticated backend/provider path, and require explicit user action before transmitting page content.

## Refresh and verification

The live source inventory and refresh procedure are maintained in [[docs/REFERENCE_DOCS.md]]. API compatibility is considered established only after testing against the exact Titanium revision on Android.
