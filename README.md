# CIRPHER Browser

Private product project based on [Titanium Browser for Android](https://github.com/jqssun/android-titanium-browser), a Chromium-based Android browser with extension support and upstreamed Vanadium security patches.

> **Status:** foundation repository created. The upstream browser source and build pipeline are preserved; CIRPHER-specific AI and Zen Focus features are specifications only until implemented and tested.

## Product direction

- **Android browser engine:** Titanium / Chromium, retaining the upstream patch and build model.
- **AI:** native browser UI plus a companion Manifest V3 extension. Both surfaces should share provider abstractions and privacy rules.
- **Zen Focus:** distraction-reduced reading and focused browsing, implemented without weakening browser security or extension isolation.
- **Build:** Chromium Android APK/AAB through the existing GitHub Actions workflow or a suitably provisioned self-hosted Linux runner.
- **AI-assisted development:** use `GEMINI.md`, `AGENTS.md`, `docs/PROJECT_SPEC.md`, and `AI_STUDIO_INSTRUCTIONS.md` as the implementation contract.

## Repository layout

- `build.sh`, `common.sh`, `patch.sh`, `args.gn`, `.gclient`: upstream Chromium/Titanium build pipeline.
- `vanadium/`: upstream Git submodule (initialize with `git submodule update --init --recursive`).
- `extensions/`: upstream extension bundling mechanism.
- `.github/workflows/`: upstream APK/AAB and FOSS build workflows.
- `docs/upstream/TITANIUM_README.md`: original upstream README, retained for reference.
- `docs/`: CIRPHER architecture, scope, build notes, and upstream record.
- `docs/REFERENCE_DOCS.md`: current official vendor/API references and compatibility guidance.
- `lat.md/`: Vercel Labs Agent Lattice knowledge graph for architecture, product scope, build, testing, and upstream decisions.

## First-time checkout

```bash
git clone --recurse-submodules https://github.com/mphanthj-design/cirpher-browser.git
cd cirpher-browser
```

If already cloned without submodules:

```bash
git submodule update --init --recursive
```

## Build

Read [`docs/BUILD_GUIDE.md`](docs/BUILD_GUIDE.md) before running a build. Chromium is fetched separately by the upstream build scripts; this repository does not contain a prebuilt Chromium checkout. Release signing requires GitHub Actions secrets and the workflow's signing inputs.

## Upstream and license

- Upstream browser: <https://github.com/jqssun/android-titanium-browser>
- Upstream extension: <https://github.com/jqssun/android-titanium-extension>
- Vanadium: <https://github.com/GrapheneOS/Vanadium>
- License: GPL-2.0 as supplied by upstream. Preserve copyright and license notices in all redistributed source and binaries; review the full license and obligations before distribution.

See [`docs/UPSTREAM.md`](docs/UPSTREAM.md) for the recorded base revision and update policy.
