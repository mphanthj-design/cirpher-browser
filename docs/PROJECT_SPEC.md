# CIRPHER Browser — product specification

## Goal

Deliver a maintainable Android browser based on Titanium/Chromium, with two complementary AI entry points and a distraction-reduced browsing mode. The existing Chromium engine and upstream security work remain the foundation.

## Confirmed product decisions

- Base: Titanium Browser for Android.
- AI: both native browser integration and a companion browser extension.
- Focus: Zen Mode for focused reading/browsing.
- Initial repository: private GitHub project `mphanthj-design/cirpher-browser`.

## Functional scope

### 1. Browser foundation

- Preserve Chromium navigation, tab management, permissions, downloads, safe browsing, privacy settings, and Titanium/Vanadium patching.
- Keep upstream changes traceable and update deliberately rather than silently drifting.
- Preserve extension installation and management behavior supported by Titanium.

### 2. Native AI surface

- Provide an explicit browser-native entry point from a page or selection.
- Context may include the current URL, page title, selected text, or page content only when the user chooses to share it.
- Show the destination/provider and the content being sent; allow cancel/clear.
- Support provider abstraction so the UI is not coupled to a single model vendor.

### 3. Extension AI surface

- Use a companion Manifest V3 extension compatible with the actual Titanium Android implementation.
- Prefer popup or extension page UX where Android support exists; do not assume desktop side panel support.
- Use content scripts/service workers only within documented API and lifecycle constraints.
- Package or install the extension through the supported Titanium mechanism after verifying upstream bundling behavior.

### 4. Zen Focus

- Offer a reversible low-distraction reading state.
- Hide or minimize browser chrome only where navigation, origin, security and permission affordances remain accessible.
- Provide a clear gesture/button to exit Focus.
- Keep accessibility, keyboard, screen reader, text scaling, and back navigation functional.
- Treat reader mode and tab/workspace organization as separate increments; do not claim unsupported reader extraction.

## Non-goals for the foundation phase

- Replacing Chromium with Android WebView.
- Rebuilding the entire browser UI from scratch.
- Assuming every Chrome desktop extension or desktop-only API works on Android.
- Embedding model API keys in APK or extension source.
- Building Chromium inside Google AI Studio.

## Acceptance criteria

1. A reproducible source checkout includes the correct upstream submodule and project documentation.
2. The inherited Titanium build workflow is understood and signing secrets are documented; no secret values are committed.
3. A capability matrix maps each planned feature to an existing Titanium/Chromium API or identifies the required implementation work.
4. Native AI and extension AI each have an end-to-end design with explicit consent and no embedded credentials.
5. Zen Focus has an exit path, accessibility checks, and tests for navigation/security affordances.
6. Each implementation phase records changed files, build/test commands, results, and known gaps.
