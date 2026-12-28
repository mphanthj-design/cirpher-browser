# Build guide (upstream pipeline)

## Important distinction

This repository contains Titanium's browser build scripts and patches, not the full Chromium source checkout. `build.sh` fetches Chromium separately using `depot_tools` and `gclient`. A normal Android Studio/Gradle build is not a substitute for this pipeline.

## Checkout

```bash
git clone --recurse-submodules https://github.com/mphanthj-design/cirpher-browser.git
cd cirpher-browser
```

For an existing checkout:

```bash
git submodule update --init --recursive
```

## Requirements

Use a supported 64-bit Linux environment with sufficient RAM, disk, network bandwidth, and Android build dependencies. Chromium's official Android build guide is the authority for current host requirements: https://chromium.googlesource.com/chromium/src/+/HEAD/docs/android_build_instructions.md

## GitHub Actions

The inherited `.github/workflows/build.yml` exposes a manual `workflow_dispatch` input named `runner`; its default is `self-hosted`, and the workflow comments that `ubuntu-latest` can be selected. The workflow expects repository Actions secrets:

- `LOCAL_TEST_JKS`: base64-encoded contents of the `local.properties` signing configuration (contains `keyAlias`, `keyPassword`, `storePassword`).
- `STORE_TEST_JKS`: base64-encoded Java keystore (`.jks`).

Never commit either original file or the decoded values. Create dedicated test/release signing material, store only the base64 values as repository secrets, and restrict who can change workflows and access secrets. Rotate keys if exposed.

To run: open GitHub Actions → **Build** → **Run workflow**; choose a runner with enough resources. A GitHub-hosted runner may not have adequate disk/RAM for a Chromium build; validate capacity before relying on it. A self-hosted runner must be secured and dedicated appropriately.

## Local build

The upstream `build.sh` expects signing variables to be available in the environment. Do not run it until the signing setup is ready and the build host meets Chromium requirements. For an unsigned/local development build, first inspect and adapt the upstream scripts in a separate, reviewed change; do not weaken the release signing workflow casually.

## Outputs and verification

The current workflow moves generated ARM64 and ARMv7 APKs and an ARM64 AAB to the workflow workspace, creates a GitHub Release, and attaches build provenance attestations. Verify artifact hashes and provenance before distribution. A successful CI job is not proof that every CIRPHER feature works; install on a test device and run the feature acceptance tests.
