# CIRPHER Browser — Android UI and API design review

**Status:** design decision record; not an implementation claim.  
**Reviewed:** 2026-12-28  
**Browser baseline:** Titanium / Chromium 159.0.8154.112, Android 15 (API 35), phone-first.

## 1. Scope and evidence

Reviewed Google's [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) with its current CLI search/retrieve workflow. Relevant guides retrieved: `navigation-drawer`, `form-factor-adaptation`, `responsive-design`, `toolbar`, `content-first-noise-reduction`, `dialog`, and `css-layout`.

The guidance is for modern web platform implementation. CIRPHER's browser frame (address bar, tab switcher, native menus, Focus state and native AI surface) is Android/Chromium UI, not a web page. Therefore:
- Apply Modern Web Guidance directly to the extension popup and any future HTML-based UI.
- Translate its UX/accessibility principles to native Android views.
- Use Chromium 159 APIs already present in the pinned source tree; do not add a web polyfill or a new UI framework to implement native browser chrome.
- A modern API being documented is not proof that the Titanium patch set exposes it correctly on every Android form factor. Runtime/build verification remains required.

## 2. Recommended information architecture

### Normal browsing — phone

Keep one compact browser-chrome region and maximize the web-content viewport.

1. **System status area:** edge-to-edge background; apply display-cutout and system-bar insets to tappable content.
2. **Address / search row:** one omnibox, clear origin/security affordance, editable URL/search text, and only contextually relevant controls (for example stop/reload). Avoid placing multiple unrelated action buttons inside the text field.
3. **Page viewport:** primary visual priority; no permanent AI panel or secondary navigation over the page.
4. **Primary navigation controls:** retain Titanium's existing navigation / tab / overflow affordances and their established placement. Do not add a second competing navigation bar.
5. **Overflow menu:** put secondary actions in one discoverable menu/drawer: Bookmarks, History, Downloads, Extensions, Settings, Zen Focus and AI. Group by task and avoid a long flat list.

Keep persistent browser bars compact (Modern Web Guidance recommends fixed/sticky bars below 12% of viewport height). Hide/collapse non-essential chrome while reading only after focus, scroll, keyboard and accessibility behavior are verified.

### Native AI surface

- Entry point: a clearly labelled browser-owned AI action; keep a menu entry as a fallback if the phone extension toolbar coordinator is unavailable.
- Presentation: native bottom sheet on phones; a side pane may be considered on sufficiently wide tablet/desktop windows after form-factor detection.
- Flow: user invokes AI → preview exact selected text / page metadata → show provider/destination → user confirms send → show response.
- Never read or transmit page content on page load. Do not embed provider secrets in APK or extension packages.
- The AI surface must be dismissible and return focus to its invoking control. Incognito behavior must be explicit and consistent with the product privacy policy.

### Zen Focus

Focus is a reversible native browser state, not a content script and not a web-page fullscreen request.

- Hide/collapse browser chrome only after a user explicitly enters Focus.
- Keep a small, persistent exit affordance and a way to identify the current origin/security state.
- Preserve browser back navigation, downloads/permission prompts, accessibility focus, keyboard behavior and Android system navigation.
- Do not silently suppress origin/security indicators or hijack system edge gestures.
- Define the state machine explicitly: Normal → Focus → Normal; activity recreation, tab switch and navigation must not strand the user in Focus.
- Use Android immersive/system-bar APIs only for the intentional Focus presentation; reveal system bars on user interaction and preserve a visible exit route.

### Tabs

Use a responsive tab overview with readable page title, origin, close control and active-tab state. On phones use a single-column or compact card grid appropriate to available width; on larger windows allow more columns. Do not assume Chromium's desktop side-panel implementation is available on phones.

## 3. API and platform decisions

| Area | Preferred API / pattern | CIRPHER decision |
|---|---|---|
| Native Android system bars | Android `WindowInsets`, display-cutout and gesture insets | Required for Android 15 edge-to-edge. Insets protect tappable controls; do not place controls in system gesture regions. |
| Native adaptive layout | Existing Chromium Android form-factor/window-size utilities and measured available width | Phone-first now; adapt to tablet/foldable later without introducing Compose solely for this feature. |
| Native browser toolbar | Existing `ToolbarManager` / `ToolbarPhone` lifecycle and coordinator patterns | Preserve Titanium's toolbar. Add narrow coordinator hooks only after full Chromium source is checked out and patches apply. |
| Native AI panel | Android bottom-sheet surface | Preferred on phone; no assumption that Glic side panel is enabled. |
| Native Focus | Activity/window + browser-controls state machine | Native implementation; not CSS fullscreen or page JavaScript. |
| Extension modal/drawer | HTML `<dialog>.showModal()` | Preferred for a true modal drawer: native top layer, inert background, Escape handling and focus restoration. |
| Extension popover/menu | Popover API (`popover="auto"` / `showPopover()`) | Good for small transient menus/tooltips. Use feature detection and a fallback if the extension can run in older engines. |
| Extension responsive layout | CSS container queries (`@container`) | Prefer component-size adaptation over hard-coded viewport breakpoints. |
| Mobile viewport | `dvh` / `svh`, `env(safe-area-inset-*)` | Use dynamic viewport units where browser chrome changes viewport size; safe-area padding for edge-anchored extension UI. |
| Drawer gesture | CSS scroll snap + IntersectionObserver | Optional enhancement; first ship a simple accessible dialog drawer before adopting a complex swipe-driven implementation. |
| Scroll-linked animation | `animation-timeline` / scroll-state queries | Progressive enhancement only; never make navigation or dismissal depend on it. |
| Text layout | `text-wrap: balance` for short headings; `pretty` only as enhancement | Avoid global application and layout overhead. |
| Touch targets | Native Android: at least 48dp; web extension controls: at least 44 CSS px on coarse pointers | Keep icon glyphs compact but enlarge hit areas. Do not confuse dp and CSS px. |

### Chromium 159 compatibility notes

The Titanium browser identifies itself as Chromium 159.0.8154.112. The reviewed Modern Web Guidance describes these web features and fallbacks:
- `<dialog>`, Popover API, container queries, `dvh` and scroll snap are established platform tools and are suitable candidates for extension UI, subject to a runtime feature check.
- Scroll-state queries and scroll-driven animation are enhancements, not foundational navigation behavior.
- `scroll-initial-target` is not a required dependency for a drawer; provide a non-animated or conventional fallback.
- New APIs must be checked against the actual installed Titanium WebView/extension context before shipping. The current smoke test only proves the tested MV3 APIs, not every CSS/HTML feature listed here.

## 4. Accessibility and interaction rules

- Native Android controls: minimum 48dp interactive area. Web extension controls: target 44 CSS px on coarse-pointer devices.
- Every icon-only action has an accessible label and visible focus state.
- Dialog/drawer has an accessible name, close button, Escape dismissal, focus entry and focus restoration.
- Respect system font scaling, dark theme, reduced motion and display cutouts.
- Never truncate headings or clip controls to force a layout to fit. At 320 CSS px, content must reflow without horizontal page overflow.
- Persistent chrome must not obscure focused elements; account for top/bottom insets and scroll padding.
- Gestures always have a button or keyboard alternative.

## 5. Implementation sequence

1. Keep this document as the accepted UI architecture baseline; do not alter upstream toolbar code yet.
2. Check out the exact Chromium 159 source and apply Titanium patches in a controlled worktree.
3. Trace actual phone toolbar, browser-controls, system-bar and back-navigation lifecycle.
4. Implement native Focus state/controller first with an obvious exit action and lifecycle tests.
5. Add a provider-neutral native AI coordinator and phone bottom sheet; keep credentials off-device.
6. Implement responsive/accessibility refinements in the MV3 popup using the Modern Web Guidance patterns.
7. Verify on the attached Xiaomi Android 15 phone and at least one larger-window emulator before release.

## 6. Acceptance tests

- No overlap with status bar, camera cutout, gesture navigation or three-button navigation.
- All important controls meet touch-target requirements and remain reachable with screen reader / keyboard.
- Focus can be entered and exited repeatedly; Back, tab switch, navigation, permission prompts and activity recreation behave correctly.
- AI never reads page content until explicit invocation; no data is transmitted before consent.
- Drawer/dialog can be closed by close button, Escape and outside tap where appropriate; focus returns to trigger.
- Extension popup reflows at narrow widths and large text; no clipped buttons or horizontal page overflow.
- Any feature using a newer CSS/HTML API has a tested fallback.

## 7. References

- [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance)
- [Modern Web Guidance — get started and Baseline/fallback approach](https://developer.chrome.com/docs/modern-web-guidance/get-started)
- [Android system bars](https://developer.android.com/design/ui/mobile/guides/foundations/system-bars)
- [Android edge-to-edge for Views](https://developer.android.com/develop/ui/views/layout/edge-to-edge)
- [Android accessibility — 48dp touch targets](https://developer.android.com/guide/topics/ui/accessibility/views/apps-views)
- [Chromium 159 ToolbarManager source](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/android/java/src/org/chromium/chrome/browser/toolbar/ToolbarManager.java)
- [Chromium 159 ToolbarPhone source](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.112/chrome/browser/ui/android/toolbar/java/src/org/chromium/chrome/browser/toolbar/top/ToolbarPhone.java)
