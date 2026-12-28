# Upstream record

- Browser source: https://github.com/jqssun/android-titanium-browser
- Browser upstream branch: `main`
- Base commit at project creation: `d81aa66` (`ci`)
- Vanadium submodule: https://github.com/GrapheneOS/Vanadium
- Extension source: https://github.com/jqssun/android-titanium-extension
- Browser license reported by GitHub and present in upstream tree: GPL-2.0; see root `LICENSE`.

## Remote convention

- `origin`: private CIRPHER project repository.
- `upstream`: original Titanium browser repository.

## Update policy

1. Fetch upstream changes and review commits, patches, workflow changes, submodule updates, and build-script changes.
2. Test a merge/rebase on a dedicated branch; never overwrite CIRPHER changes automatically.
3. Record the upstream base commit and any conflicts/resolutions.
4. Preserve all upstream license and attribution notices.
5. Do not auto-follow a new Chromium/Vanadium version in a production release without a successful build and regression test.
