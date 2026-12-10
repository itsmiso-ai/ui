# Contributing

Thanks for your interest in improving Misospace UI. This page covers the
local loop, pull requests, and releases. The design contracts that govern
changes to `design/` are in `AGENTS.md`.

## Local loop

There is nothing to install. The repository is plain files.

1. Run the checks:

   ```sh
   bash scripts/validate.sh
   ```

   This includes the regression tests in `tests/`, which use Node's built-in
   test runner (no install needed). You can also run them directly:

   ```sh
   node --test tests/*.test.js
   ```

2. Look at the reference page in a browser and exercise the Light, Dark, and
   System theme preferences:

   ```sh
   python3 -m http.server
   # http://localhost:8000/reference/
   ```

3. If you change `design/`, update `reference/index.html` in the same PR so
   the demo stays a truthful showcase of the primitives.

## Pull requests

- Open PRs against `main`. CI must pass: workflow lint, the validation
  script, and the regression tests in `tests/`.
- Keep PRs small and single-purpose. One contract, one fix, or one feature
  per PR.
- If a change touches `design/`, state in the PR description which tokens or
  classes change and whether rendered output changes for consumers. That is
  a breaking change; say BREAKING in the commit message too.
- Do not add a build step, a framework, a runtime dependency, or a hosted
  service to make a change easier. The constraint is the point.
- Do not retune shared token values to suit one application. Consumer-specific
  needs are solved in the consumer.

## Releases

Releases are cut by the standing `release: X.Y.Z` release-please PR. Merging
that PR is the release decision. On release publish, CI builds the asset
tarball, generates the per-file manifest, and attaches both to the GitHub
Release. Released tags and assets never change.

## Issues

The repository participates in the Misospace autonomous work loop. When you
file an issue for an agent, include a one-sentence imperative ask and the
file paths the change should touch. Details are in `AGENTS.md` ("Filing
issues for the autonomous loop") and in the issue template.

## Security

Report vulnerabilities through GitHub private vulnerability reporting. See
`SECURITY.md`.
