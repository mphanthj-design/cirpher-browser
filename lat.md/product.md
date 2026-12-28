# Product direction

This page records the confirmed CIRPHER Browser product scope and distinguishes accepted requirements from implemented functionality.

## Confirmed product direction

CIRPHER is based on Titanium, with both native browser AI and extension AI, plus a reversible Zen Focus experience.

- Android browser foundation: [[architecture#Browser foundation]].
- AI integration boundary: [[architecture#AI integration boundary]].
- Focus behavior: [[architecture#Zen Focus boundary]].
- Full acceptance criteria: [[docs/PROJECT_SPEC.md]].

## Implementation status

The offline MV3 AI prototype is implemented and device-tested on Titanium Android. It supports explicit selected-text extraction and local mock responses.

A physical-device test also confirmed service-worker wake-up after termination. This is not a live AI service. Native AI and Zen Focus remain unimplemented.

Do not describe a planned feature as working until its code, build, and relevant device tests exist.

## Privacy requirements

Page content stays on-device unless the user explicitly chooses to share it with an AI provider. Any sharing UI must identify the destination and content before transmission. Provider credentials must not be embedded in APKs or extension bundles.
