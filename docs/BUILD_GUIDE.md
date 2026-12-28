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

Use a supported 64-bit Linux x86-64 environment with sufficient RAM, disk, network bandwidth, and Android build dependencies. Chromium's official Android build guide is the authority for current host requirements: https://chromium.googlesource.com/chromium/src/+/HEAD/docs/android_build_instructions.md

## GitHub Actions

The build workflow is manual-only and targets a dedicated self-hosted runner with labels `self-hosted`, `linux`, `x64`, and `cirpher-chromium`. It does not accept arbitrary runner labels, run on a schedule, update the Vanadium submodule, or push commits to `main`.

The workflow requires two repository Actions secrets:

- `LOCAL_TEST_JKS`: base64-encoded contents of the Titanium signing configuration file. It defines `keyAlias`, `keyPassword`, and `storePassword`.
- `STORE_TEST_JKS`: base64-encoded Java keystore (`.jks`).

These are consumed by `common.sh:set_keys`. Never commit either original file or decoded values. Create dedicated test/release signing material, store only the base64 values as repository secrets, and restrict who can change workflows and access secrets. Rotate keys if exposed.

See [GitHub Actions runner setup](GITHUB_ACTIONS_RUNNER_SETUP.md) for the required labels, security guidance, and run instructions.

## Local build

The upstream `build.sh` expects signing variables to be available in the environment and uses `sudo` to install dependencies. Do not run it until signing setup is ready and the build host meets Chromium requirements. For an unsigned/local development build, first inspect and adapt the upstream scripts in a separate, reviewed change; do not weaken the release signing workflow casually.

## Outputs and verification

The workflow publishes generated ARM64 and ARMv7 APKs and an ARM64 AAB to a GitHub Release, alongside `SHA256SUMS.txt`. Verify the downloaded files with:

```bash
sha256sum -c SHA256SUMS.txt
```

GitHub artifact attestations are not available for private repositories on GitHub Free/Pro/Team; checksums detect accidental corruption but do not prove build provenance. A successful CI job is not proof that every CIRPHER feature works; install the resulting APK on a test device and run the feature acceptance tests.
