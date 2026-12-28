# Zen Focus — native implementation plan

## Decision

Implement Zen Focus as an activity-owned browser UI state that composes with Chromium's existing browser-controls visibility pipeline. Do not implement it as page JavaScript, a content script, a CSS fullscreen trick, or a direct `View.setVisibility()` call.

The exact Chromium 159 source exposes a promising integration seam:

1. `TabbedModeTabDelegateFactory.createBrowserControlsVisibilityDelegate()` composes the per-tab `TabStateBrowserControlsVisibilityDelegate` with an app-level visibility delegate.
2. `RootUiCoordinator.getAppBrowserControlsVisibilityDelegate()` returns that app-level `ComposedBrowserControlsVisibilityDelegate`.
3. `ComposedBrowserControlsVisibilityDelegate` combines delegates and returns `BrowserControlsState.HIDDEN` if any child delegate requests HIDDEN.
4. A CIRPHER-owned `BrowserControlsVisibilityDelegate` can therefore be added to the app-level composition and switch between `BOTH` (normal) and `HIDDEN` (Focus). This should drive Chromium's composited browser controls as well as Android views through the existing pipeline.

This is a source-backed candidate, **not yet compiled or device-verified**. The full Chromium source checkout is absent.

## Exact source evidence (Chromium 159.0.8154.112)

- [TabbedModeTabDelegateFactory.java](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/android/java/src/org/chromium/chrome/browser/TabbedModeTabDelegateFactory.java): `createBrowserControlsVisibilityDelegate()` composes the per-tab delegate with `mAppBrowserControlsVisibilityDelegate` (around lines 204–208).
- [ComposedBrowserControlsVisibilityDelegate.java](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/components/browser_ui/util/android/java/src/org/chromium/components/browser_ui/util/ComposedBrowserControlsVisibilityDelegate.java): `addDelegate()` supports adding a delegate; `calculateVisibilityConstraints()` returns HIDDEN if any child delegate returns HIDDEN (around lines 35–46 and 91–100).
- [RootUiCoordinator.java](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/android/java/src/org/chromium/chrome/browser/ui/RootUiCoordinator.java): owns the app-level composed delegate and exposes `getAppBrowserControlsVisibilityDelegate()`.
- [BrowserControlsManager.java](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/android/java/src/org/chromium/chrome/browser/fullscreen/BrowserControlsManager.java): `hideAndroidControls()` only hides the Android controls view; its own comment explicitly says composited toolbar visibility is controlled by `BrowserControlsVisibilityDelegate` (around lines 828–849).
- [BrowserStateBrowserControlsVisibilityDelegate.java](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/browser/browser_controls/android/java/src/org/chromium/chrome/browser/browser_controls/BrowserStateBrowserControlsVisibilityDelegate.java): HIDDEN is tied to persistent fullscreen; persistent show tokens force SHOWN (around lines 89–140).
- [BrowserControlsStateProvider.java](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/browser/browser_controls/android/java/src/org/chromium/chrome/browser/browser_controls/BrowserControlsStateProvider.java): defines browser-controls state and observer callbacks.

## Important traps avoided

- Do **not** call `BrowserControlsManager.hideAndroidControls()` as the Focus implementation. It hides only the Android view and does not by itself control the compositor-drawn toolbar.
- Do **not** repurpose `FullscreenManager.setPersistentFullscreenMode(true)` as the Focus state without a separate compatibility design. That state is already used by web-page fullscreen/video and the browser's own lifecycle. Focus must coexist with page fullscreen rather than impersonate it.
- Do not use a raw `View.GONE` / `INVISIBLE` on the toolbar or root container. That bypasses Chromium's offsets, compositor synchronization, and visibility constraints.
- Do not hide Android status/navigation bars in the first Focus milestone. Keep system navigation and system bars available while the browser-level state and exit behavior are proven.

## Proposed controller contract

Create a small CIRPHER-owned controller/coordinator; keep state out of the large activity class.

- State: `NORMAL` or `FOCUS`; default NORMAL on cold start and activity recreation.
- Own one app-level visibility delegate initialized to `BrowserControlsState.BOTH`.
- Add that delegate exactly once to the app-level composed delegate during native UI initialization.
- Enter: only after an explicit browser UI action; set the CIRPHER delegate to `BrowserControlsState.HIDDEN`.
- Exit: set it back to `BrowserControlsState.BOTH`; release all Focus-owned UI and BackPress registrations.
- Scope: Focus belongs to the currently selected tab. For the first release, automatically exit when the user switches tabs. Do not leave a newly selected tab with its browser controls unexpectedly hidden.
- Lifecycle: exit on activity stop/destroy and do not persist Focus across process death or activity recreation.
- Page fullscreen/video: never overwrite or clear the page's fullscreen state. Test both transitions; if Chromium's composed constraints cannot distinguish ownership safely, exit Focus before entering page fullscreen.
- Back: register a dedicated BackPressHandler while Focus is active. It must consume one Back press to exit Focus, then allow subsequent Back presses to follow Chromium's normal page-history behavior.
- Exit affordance: a native, accessible, >=48dp control must remain reachable while browser controls are hidden. It must account for Android 15 WindowInsets, gesture insets, display cutouts, and font scaling.
- Origin identity: the Focus surface must retain a trustworthy current-origin indication and must not fabricate a lock/security state. Reuse Chromium's existing security-state source after inspecting the exact toolbar/security model in the full checkout; do not derive security from URL text alone.
- Accessibility: announce Focus entry/exit, provide a labelled exit action, preserve TalkBack traversal and keyboard/DPAD access.

## Implementation sequence after full source sync

1. Verify the Titanium patch series applies cleanly to Chromium 159.0.8154.112.
2. Trace how `RootUiCoordinator` and `TabbedModeTabDelegateFactory` are constructed and destroyed in this exact patched tree.
3. Add a minimal `ZenFocusController` Java target and GN dependency; no provider/network logic.
4. Wire one controller into the activity/root UI lifecycle and app-level visibility composition.
5. Add the visible exit/origin surface and BackPressHandler using existing Chromium coordinators.
6. Add unit tests for state and delegate composition, then Android instrumentation tests.
7. Build/install a test APK and verify on the Xiaomi Android 15 device before calling Focus implemented.

## Acceptance tests

- Enter and exit Focus repeatedly without toolbar offset jumps or stuck hidden controls.
- Back exits Focus once; next Back behaves normally.
- Tab switch exits Focus and restores controls.
- Activity stop, recreation, and process restart always return to NORMAL.
- Web fullscreen and fullscreen video can enter/exit without corrupting Focus or browser controls.
- Downloads, permission prompts, dialogs, bottom sheets, find-in-page, and extension popups remain usable.
- Current origin/security information and exit control remain accessible.
- TalkBack, keyboard/DPAD, 200% font scale, gesture navigation, edge-to-edge and display cutouts work.
- Incognito tabs behave consistently; no page content is read or sent to a provider by Focus.

## Current blocker

The local repository contains Titanium scripts and the Vanadium submodule, but not Chromium's full `src/` checkout. The host has approximately 398 GB free disk and 15 GiB RAM; Chromium's Android build guidance recommends more than 16 GB RAM. Source synchronization and compilation are therefore a separate, resource-intensive step and have not been started.
