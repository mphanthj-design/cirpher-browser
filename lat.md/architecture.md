# Architecture

CIRPHER retains Titanium's Chromium Android foundation and adds product features only at verified native and extension integration points.

## Browser foundation

Titanium scripts and patches build Chromium, which is fetched separately. See [[build#Chromium build pipeline]] and [[upstream#Source and license]].

## AI integration boundary

Native AI and extension AI share a replaceable provider contract. Page data requires explicit user action, and credentials stay out of client bundles.

Chromium 159 contains a native Glic action coordinator that is useful as a lifecycle/UI reference, but CIRPHER must keep a provider-neutral implementation; see [[docs/NATIVE_INTEGRATION_AUDIT.md]].

The accepted scope and privacy requirements are in [[product#Confirmed product direction]] and [[product#Privacy requirements]].

## Zen Focus boundary

Zen Focus is a reversible browsing state that preserves origin, security, permissions, navigation, and an obvious exit path.

## Extension packaging boundary

The `.gclient` hook stages the Titanium extension. Companion extension changes must respect the actual Android runtime and supported APIs.
