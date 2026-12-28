# CIRPHER Browser — architecture

## Baseline

```text
CIRPHER product layer
  ├─ Native browser UI (to be inspected/implemented)
  │    └─ AI entry point ──┐
  ├─ Companion MV3 extension
  │    └─ AI entry point ─┤
  ├─ Zen Focus controls   │
  └─ Shared provider contract (design first; implementation later)
                          │
                Approved AI provider/backend
                          │
              Titanium / Chromium Android
              + Vanadium/Titanium patches
```

The diagram is a target architecture, not a claim that these CIRPHER modules already exist.

## Existing upstream build path

1. `build.sh` sources `common.sh`, decodes signing secrets via `set_keys`, installs dependencies, and invokes Chromium fetch/sync.
2. `common.sh` clones `depot_tools`, checks out Chromium at the version derived from the Vanadium submodule tag, applies Titanium/Vanadium patches, syncs dependencies, and runs hooks.
3. `.gclient` downloads the Titanium extension release into the Chromium checkout through `extensions/bundle.py`.
4. GN generates the build, Ninja builds 32-bit and 64-bit APKs and a 64-bit AAB, then Android signing tools sign release artifacts.
5. `.github/workflows/build.yml` runs the build on a selected GitHub-hosted or self-hosted runner, publishes a GitHub Release, and attests build provenance.

## Boundaries

- Chromium engine and security patches remain upstream-derived.
- Native Android UI changes must be grounded in the actual source tree and build target; inspect before choosing Kotlin/Java/C++ boundaries.
- Extension code communicates through supported extension APIs and explicit message contracts. Never assume desktop-only extension APIs.
- AI provider credentials belong on a trusted backend or supported secure provider integration, never in client bundles.
- Page data is local by default. Network transmission requires a user action and a visible explanation.

## Integration sequence

1. Inventory native app entry points, tabs, menus, toolbar, extension runtime and bundled extension path.
2. Record a Titanium Android extension API support matrix and test a minimal extension. See [the detailed Titanium Android API matrix](../docs/TITANIUM_ANDROID_API_MATRIX.md) for source evidence, confidence levels, and the device test plan.
3. Implement Zen Focus as a small native UI state with reliable exit and security affordances.
4. Implement the extension AI surface and provider contract.
5. Add native AI entry point using the same provider contract.
6. Add end-to-end tests and CI checks after identifying real build targets.

## Current audit boundary

The Chromium `src/` checkout is still fetched separately by the build pipeline and is not stored in this repository. The Vanadium submodule is now initialized at the Titanium 159.0.8154.112 pin. Exact-tag Chromium source files were inspected through Gitiles to map native activity/toolbar/GN integration points; this is source reconnaissance, not proof that the full Titanium patch series applies or that a CIRPHER APK builds. See [the native integration audit](NATIVE_INTEGRATION_AUDIT.md).

The physical Android test has confirmed a limited MV3 API subset, including user-initiated `activeTab` + `scripting.executeScript` on Kenh14. The remaining runtime gaps are listed in [the API matrix](TITANIUM_ANDROID_API_MATRIX.md).
