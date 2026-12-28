# Testing and verification

CIRPHER changes must be validated at the narrowest relevant level and must not be described as working without evidence.

## Validation policy

Run `lat check` and `git diff --check` for docs; test code, builds, and device behavior for implementation changes.

## AI privacy tests

Verify explicit consent, payload visibility, cancellation, and absence of embedded credentials before accepting AI integration.

The first extension prototype must also prove that page context is not read before the user action, only selected text is collected, the preview matches the outgoing payload, and the offline mock provider performs no network request. On 2026-12-28, the physical Titanium Android device additionally passed a service-worker termination/wake-up test: the worker target was closed through CDP, then a popup runtime message caused the worker to restart and the existing offline response remained available. This does not test full browser restart or storage persistence.

## Zen Focus tests

Before Focus is considered complete, verify entry and exit, back navigation, accessibility and text scaling, and continued access to origin, security, and permission controls.

## Release evidence

Record workflow URL, commit SHA, artifact names and hashes, signing mode, device model/Android version, and test results for each release candidate. Never substitute a successful source push for build evidence.
## UI and API design review (2026-12-28)

The phone-first UI/API review is recorded in [[docs/ANDROID_UI_DESIGN.md]].

Google Modern Web Guidance guides for drawers, responsive layouts, toolbars, content-first UI, dialogs and CSS layout were retrieved. This is architecture guidance only; native Focus and AI still require source integration, build and device tests.
