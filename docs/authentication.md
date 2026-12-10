# Authentication architecture

> Status: documented intent. This repository implements none of it. There is
> no authentication code here by design.

Misospace applications authenticate users through native OIDC with
application-owned sessions. This page records that decision so the shared
design system is not later asked to grow auth machinery it must not own.

## The decision

- Native OIDC, per application. Each application is an OIDC client that talks
  to Misospace's identity provider directly, using the authorization code
  flow. There is no shared auth service, auth sidecar, or gateway in front of
  the applications. No application may introduce one on the design system's
  behalf.
- Application-owned sessions. After login, each application issues and
  manages its own session: its cookie or token, its store, its expiry and
  revocation policy. Sessions are not shared across applications. No two
  applications deploy or authenticate in a synchronized way.
- No coupling through the design system. `misospace/ui` ships styling only.
  It defines no login components, no session helpers, no token handling, and
  no auth-specific tokens or classes.

## What this means for consumers

- Login screens, session expiry warnings, and account menus are application
  code. They compose the shared primitives (`ms-card`, `ms-input`, `ms-btn`,
  badges) like any other screen. Nothing about them is special-cased here.
- Do not add auth logic, auth CSS, or auth state to `design/`. If more than
  one application needs the same auth pattern, the right home is that
  pattern's owning application or a future application-level initiative, not
  this repository.
- The theme and layout guidance in [integration.md](./integration.md)
  applies to auth screens unchanged.

## What this means for this repository

- No authentication implementation, no auth service, no OIDC client
  configuration, and no Kubernetes deployment of auth components will be
  added here.
- Issues that request auth functionality in `misospace/ui` belong to the
  owning application or the identity-provider initiative. Redirect them.
