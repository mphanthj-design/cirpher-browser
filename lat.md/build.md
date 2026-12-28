# Build system

CIRPHER inherits Titanium's Chromium build pipeline; it is not a conventional standalone Gradle application.

## Chromium build pipeline

The root scripts fetch Chromium, apply patches, generate GN files, build APK/AAB targets, and sign release artifacts.

The Chromium source checkout is downloaded separately and is not stored in this Git repository. See [[docs/BUILD_GUIDE.md]], [[docs/ARCHITECTURE.md]], and [[docs/REFERENCE_DOCS.md]] for official Chromium source links.

## GitHub Actions

The inherited workflow defaults to self-hosted and requires two signing secrets. Verify runner capacity before using hosted runners.

## Build verification

A successful documentation or source push does not mean an APK was built. Record the exact runner, workflow run, artifact, and install/device test results before claiming a build succeeded. Signing secrets must never enter Git history.
