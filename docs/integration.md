# Integrating misospace/ui

This page explains how consumer applications use the shared design system.
It covers pinning released assets, integrity checks, build-time bundling,
theme behavior, and the accessibility and layout expectations that come with
the primitives.

This repository ships design assets only: plain CSS, one small theme script,
and documentation. It is not a component framework. You do not install it at
runtime. It is not a service you call. Applications keep their own component
implementations. They borrow this repository's visual language.

## What ships

The `design/` directory is the entire public surface.

| File | What it is |
| --- | --- |
| `design/tokens.css` | `--ms-*` custom properties: colors for both themes, typography, spacing, radii, control metrics, and status colors. The file has no element selectors, so loading it cannot restyle your page by itself. |
| `design/primitives.css` | `ms-*` classes: button, badge, card, input, and table. Load tokens.css first. |
| `design/theme.js` | Light/dark/system handling with no dependencies. It exposes `window.msTheme`. |

Everything else in this repository, including the reference page, exists for
humans and maintainers.

## Versioning

The design system follows semantic versioning against the `design/` surface.

- Additive changes (new tokens, new `ms-*` classes, new optional `msTheme`
  methods) ship as minor releases.
- Breaking changes (renamed or removed tokens and classes, changed class
  behavior, token values that change rendered output) are marked BREAKING in
  the commit message. Before 1.0, release-please emits breaking changes as
  minor bumps (`bump-minor-pre-major`). Read the release notes, not only the
  version digits.
- Patches carry fixes that do not change the contract, such as comments,
  docs, and non-visual corrections.

Released tags and their assets never change. A tag is never re-pointed or
deleted. Corrections ship as new versions.

## Pinning a version

Pin an exact version. Never track a floating tag like `main` or `latest`.

1. Pick the release you want on the GitHub Releases page for this repository
   (tag `vX.Y.Z`).
2. Record the pin in your repository, in a lock file, a variable, or a
   comment. Use whatever fits your build.
3. Bump the pin deliberately, through a normal PR.

If your repository uses Renovate, a custom manager can propose pin bumps:

```json5
{
  customManagers: [
    {
      customType: "regex",
      fileMatch: ["ui-version.txt"], // wherever your pin lives
      matchStrings: ["misospace/ui (?<currentValue>\\d+\\.\\d+\\.\\d+)"],
      datasourceTemplate: "github-releases",
      depNameTemplate: "misospace/ui",
      packageNameTemplate: "misospace/ui",
    },
  ],
}
```

## Verifying integrity

Every release attaches two assets to its GitHub Release.

| Asset | Purpose |
| --- | --- |
| `misospace-ui-X.Y.Z.tar.gz` | The `design/` directory plus a generated `manifest.json`. |
| `misospace-ui-X.Y.Z.tar.gz.sha256` | The SHA-256 digest of the tarball. Verify it before you extract. |

Inside the tarball, `manifest.json` maps every shipped file to its SHA-256
hex digest, an SRI integrity string (`sha256-...`), and its byte size. SRI is
the Subresource Integrity string that browsers check on `<link>` and
`<script>` tags.

```json
{
  "version": "0.1.0",
  "files": {
    "design/primitives.css": { "sha256": "...", "sri": "sha256-...", "size": 5120 },
    "design/theme.js": { "sha256": "...", "sri": "sha256-...", "size": 2048 },
    "design/tokens.css": { "sha256": "...", "sri": "sha256-...", "size": 4096 }
  }
}
```

Verify the download before you extract it:

```sh
sha256sum --check misospace-ui-0.1.0.tar.gz.sha256      # Linux
shasum -a 256 --check misospace-ui-0.1.0.tar.gz.sha256  # macOS
```

If you reference files directly instead of bundling them, put the manifest's
SRI strings in the `integrity` attribute of your `<link>` and `<script>`
tags. Take the SRI value from the manifest of the exact version you pinned.
Do not compute it from a file you have not verified.

## Bundling at build time

Fetch the pinned release in your build, verify it, and vendor the files:

```sh
VERSION=0.1.0
BASE="https://github.com/misospace/ui/releases/download/v${VERSION}"
curl -fsSLO "${BASE}/misospace-ui-${VERSION}.tar.gz"
curl -fsSLO "${BASE}/misospace-ui-${VERSION}.tar.gz.sha256"
sha256sum --check "misospace-ui-${VERSION}.tar.gz.sha256"
tar -xzf "misospace-ui-${VERSION}.tar.gz"   # yields design/ + manifest.json
```

Then embed the vendored files the idiomatic way for your stack.

- Go: use `//go:embed` on the `design/` directory (or your copy of it under
  `web/vendor/`) and serve the files with your existing static-file handler.
  The Go toolchain never needs Node.js.
- Python (Flask/Jinja): keep `design/` in your package or a `static/`
  directory collected at build time, and reference it with
  `url_for("static", ...)`. The Python toolchain never needs Node.js.
- Node/Next.js: copy the files into your static asset pipeline and let your
  bundler process them like any other CSS or JS.
- Any other stack: the files are plain CSS and JS with no build step. Copy
  them where your server serves static assets.

The contract guarantees for every stack:

- No runtime dependencies. Nothing in `design/` imports, fetches, or needs
  anything at runtime. No CDNs, no network fonts, no loaders.
- No external resources. `design/*.css` contains no `@import` and no
  `url()`. `theme.js` makes no network calls. CI enforces both rules.
- No synchronized deployments. Consumers upgrade the pin on their own
  schedule. An old pin keeps working forever because tags never change.
- Namespace safety. All classes carry the `ms-` prefix, all custom properties
  carry the `--ms-` prefix, the dark class is `ms-dark`, and the storage key
  is `misospace-ui-theme`. Collisions with consumer styles are not expected.
  If you find one, it is a bug in this repository.

Fonts are the one deliberate exception. The typeface stack names Inter first,
but Inter itself is not shipped. If you want Inter, host the font files in
your own build. Otherwise the stack falls back to the system UI font.

## Theme behavior

- The dark palette applies through the `ms-dark` class. Add the class to
  `<html>` to theme a whole document, or to any wrapper element to theme a
  subtree. The reference page shows both.
- `design/theme.js` implements the light/dark/system convention:
  1. A stored preference under the `misospace-ui-theme` localStorage key
     wins.
  2. With no stored preference, the OS setting applies
     (`prefers-color-scheme: dark`).
  3. The OS setting is not re-evaluated after load.
- Load `theme.js` synchronously in `<head>`, before first paint. That way the
  dark class lands before anything renders, and there is no flash of the wrong
  theme. The script touches only `document.documentElement`. Keep it a
  same-origin script file, never an inline copy, if your CSP forbids inline
  scripts.
- The API is `window.msTheme.init()`, `.resolve()`, `.set("light"|"dark")`,
  and `.toggle()`. Wire your own toggle button to `toggle()`. The reference
  page is a worked example.
- Run one theme mechanism per app. If your app already has one (Dispatch
  today uses the `.dark` class and a `dispatch-theme` storage key), keep it
  and map it: add `ms-dark` alongside your class, or adopt the shared key in
  a deliberate migration. Never run two independent theme writers against the
  same page.

## Accessibility expectations

The primitives ship with these behaviors. Consumers must not undo them.

- Focus: every interactive primitive shows a visible focus ring on
  `:focus-visible`, built from the `--ms-ring` token with a
  `--ms-background` offset. Do not remove focus outlines without replacing
  them.
- Disabled state: buttons drop pointer events and fade. Inputs show a
  not-allowed cursor. Keep disabled controls in the DOM so screen readers
  still announce them.
- Motion: transitions change color only, over 150ms. The primitives disable
  all transitions under `prefers-reduced-motion: reduce`.
- Status colors never carry meaning alone. Always pair them with a text
  label, as the status and priority badges on the reference page do.
- Tables must use real `<table>`, `<th scope>`, and `<td>` markup. The CSS
  assumes semantic structure.
- Icons inside buttons are decorative by default. Mark them
  `aria-hidden="true"` and give the button an `aria-label`, as the reference
  page does.

The palette is Dispatch's production palette, inherited as-is. This
repository has not WCAG-audited it. Audit contrast for your own usage
contexts, especially small text on tinted status badges. Report problems as
issues. Do not retune shared tokens silently.

## Responsive layout expectations

- Primitives are fluid or intrinsic-sized by design. `ms-input` fills its
  container. Buttons and badges size to their content. Tables scroll inside
  `ms-table-scroll`.
- Page layout belongs to the consumer. The established Misospace shell
  pattern, used by Dispatch and demonstrated on the reference page, is:
  - a header with a bottom border on the card surface,
  - a centered column with `max-width: 80rem`,
  - padding steps from `--ms-space-4` on small screens up to wider steps at
    the `sm` and `lg` breakpoints,
  - a nav that collapses into a menu button below about 640px.
- Do not add breakpoints or layout rules to shared CSS. If a primitive cannot
  adapt at some width, report it as a bug with a repro.

## Proposing changes

1. Open a PR against `main`. See `CONTRIBUTING.md`. CI must pass: workflow
   lint plus `scripts/validate.sh`, which checks file contracts, token and
   class closure, self-containment, and version consistency.
2. Changes to `design/` are contract changes. State in the PR description
   which tokens or classes change, and whether rendered output changes for
   consumers.
3. Keep the repository small: plain CSS, static assets, and docs. No build
   step, no frameworks, no new runtime dependencies, no hosted services.
4. Releases are cut by the standing `release: X.Y.Z` release-please PR.
   Merging that PR is the release decision. On release publish, CI attaches
   the tarball, the digest, and the manifest to the GitHub Release.

## Authentication

This repository ships no authentication code. The intended architecture
across Misospace applications, native OIDC with application-owned sessions,
is documented in [authentication.md](./authentication.md).