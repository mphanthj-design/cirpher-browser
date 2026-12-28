# Upstream relationship

CIRPHER is maintained as a separate private repository with Titanium preserved as a read-only upstream source.

## Source and license

Titanium is tracked as `upstream`, while `origin` points to the private CIRPHER repository. The base revision is `d81aa66`; preserve GPL-2.0 notices.

The Vanadium source is included as a Git submodule, and the extension source is maintained by the upstream Titanium extension project. See [[docs/UPSTREAM.md]], [[.gitmodules]], and the live source inventory in [[docs/REFERENCE_DOCS.md]].

## Update policy

Review upstream commits, submodule pins, patches, build scripts, and workflows before merging. Never push CIRPHER changes to the upstream remote. Record the new base revision and test the merge/build before updating the production branch.
