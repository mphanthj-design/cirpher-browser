# GitHub Actions Chromium build

## Architecture

- GitHub Actions is the orchestrator.
- A dedicated self-hosted Ubuntu x86-64 runner performs the Chromium Android build.
- The source checkout uses the exact Vanadium submodule commit pinned by this repository.
- The workflow is manual-only. It does not update the Vanadium submodule or push commits to `main`.
- The workflow publishes ARM64/ARMv7 APKs, an ARM64 AAB, and SHA-256 checksums as a GitHub Release.

## Why a self-hosted runner

The repository is private on GitHub Free. Standard hosted runners have insufficient local SSD for a full Chromium checkout/build. Larger GitHub-hosted runners are not available for this private repository under the current plan. The existing Ubuntu workstation has enough free disk for the checkout, but its 15 GiB RAM is below Chromium's recommended 16+ GiB; expect memory pressure and use swap only as a fallback, not as a substitute for RAM.

## Runner labels and prerequisites

Register a dedicated runner for this repository with all of these labels:

- `self-hosted`
- `linux`
- `x64`
- `cirpher-chromium` (custom label used by the workflow)

The runner account needs passwordless sudo for the upstream dependency-install steps in `build.sh`. Keep it dedicated to this repository, do not run untrusted pull-request workflows on it, and do not use a privileged personal desktop session as a general-purpose runner. Keep the runner updated and restrict repository write access.

## Signing secrets

The workflow requires two repository Actions secrets:

- `LOCAL_TEST_JKS`: base64-encoded contents of the signing configuration file expected by Titanium's `set_keys` helper.
- `STORE_TEST_JKS`: base64-encoded Java keystore expected by `set_keys`.

The workflow checks that both secrets are present without printing their values. Create dedicated test/release signing material and store only the base64 values in GitHub Actions secrets. Never commit the source files, decoded values, or keystore passwords.

## Run

1. Register and configure the dedicated self-hosted runner with the labels above.
2. Add the two signing secrets under repository Settings → Secrets and variables → Actions.
3. Open Actions → **Build** → **Run workflow**.
4. Download the release assets and verify them with `sha256sum -c SHA256SUMS.txt`.

## Important constraints

- Do not add a scheduled build until the runner and signing setup have been verified.
- Do not automatically move the Vanadium submodule to its newest tag during a build. Update the pinned submodule in a reviewed source change instead.
- GitHub artifact attestations are not available for private repositories on GitHub Free/Pro/Team; the workflow therefore publishes SHA-256 checksums instead. Checksums detect accidental corruption but are not a cryptographic build-provenance attestation.
- A successful CI build does not prove device behavior. Install the resulting APK on the test phone and run the CIRPHER acceptance tests.
