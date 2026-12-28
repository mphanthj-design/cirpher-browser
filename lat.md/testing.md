# Testing and verification

CIRPHER changes must be validated at the narrowest relevant level and must not be described as working without evidence.

## Validation policy

Run `lat check` and `git diff --check` for docs; test code, builds, and device behavior for implementation changes.

## AI privacy tests

Verify explicit consent, payload visibility, cancellation, and absence of embedded credentials before accepting AI integration.

The first extension prototype must also prove that page context is not read before the user action, only selected text is collected, the preview matches the outgoing payload, and the offline mock provider performs no network request.

## Zen Focus tests

Before Focus is considered complete, verify entry and exit, back navigation, accessibility and text scaling, and continued access to origin, security, and permission controls.

## Release evidence

Record workflow URL, commit SHA, artifact names and hashes, signing mode, device model/Android version, and test results for each release candidate. Never substitute a successful source push for build evidence.
