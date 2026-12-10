# Security Policy

## Reporting a vulnerability

Report suspected security vulnerabilities privately through **GitHub Private
Vulnerability Reporting**, which is enabled for this repository: open the
repository's **Security** tab and choose **Report a vulnerability**.

Do not open a public issue, discussion, or pull request with exploit details,
and do not disclose details publicly until a coordinated disclosure date has
been agreed where practical.

Reports are acknowledged within **3 business days** and receive an initial
triage or status response within **7 business days**. Remediation and
disclosure are coordinated privately with the reporter. Resolution time
depends on severity and complexity, so no fixed patch deadline is promised.

## Supported versions

- The `main` branch is supported.
- The most recent published release is supported. Older releases are not
  guaranteed security fixes, and released assets are immutable, so upgrade
  the pin instead of patching a vendored copy.

## Scope

Misospace UI ships static design assets: CSS, one theme script, and
documentation. Consumers download release assets, verify them against
published digests, and bundle them at build time.

In scope:

- tampered, malformed, or unexpected content in a published release asset;
- a broken integrity contract (digest or manifest that does not match the
  files);
- `design/theme.js` behavior that could affect a consumer page unexpectedly
  (for example, storage or DOM handling bugs);
- CSS that could break a consumer's security-relevant rendering (for example,
  content that hides or spoofs UI state).

Out of scope:

- vulnerabilities in consumer applications that bundle these assets;
- the authentication architecture itself (see `docs/authentication.md`);
- reports that require a consumer to run unpublished code from `main`.

## Supply-chain notes for consumers

- Pin an exact release version and verify the tarball digest before you
  extract. See `docs/integration.md`.
- Treat the release manifest's SRI values as authoritative for the version
  you pinned.
- Never fetch design assets from a CDN or an unpinned URL.
