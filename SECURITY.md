# Security Policy

## Supported versions

| Version | Supported |
|---------|-----------|
| `0.1.x` (source / pre-npm) | Security fixes on `main` |
| Unreleased scaffolds | Best-effort |

Packages are not yet published to npm. Treat this as an early public source tree.

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security bugs.

1. Prefer GitHub **Private vulnerability reporting** on [IONIC-FRAMEWORK/framework](https://github.com/IONIC-FRAMEWORK/framework/security/advisories/new) when available
2. Or email the maintainers listed on the GitHub organization profile

Include: affected package, reproduction steps, impact, and any suggested fix.

We aim to acknowledge reports within **7 days**.

## Scope notes

- SSR HTML escaping and bootstrap identifier validation are intentional trust boundaries — please report bypasses
- Stub packages that throw `IONIC_*_NOT_IMPLEMENTED` are not security bugs by themselves
- Do not submit exploit PoCs against third-party systems

## Built-in protections (0.2.x)

| Area | Default behaviour |
|---|---|
| HTML output | Text and attribute values escaped; invalid tag/attribute names rejected; `javascript:`/`vbscript:`/`data:text/html` URLs replaced in `href`/`src`/`action`/… |
| Hydration payload | `<`/`>` escaped inside `<script>`; functions/symbols stripped; `__proto__` kept as data |
| CSRF | Cross-site `POST`/`PUT`/`PATCH`/`DELETE` → 403 (Origin / Sec-Fetch-Site). Opt out per app with `csrfProtection: false`; allow-list with `allowedOrigins` |
| Request size | 1 MiB body limit → 413 (`maxBodyBytes`) |
| Errors | 500 responses never include error messages (details only with `dev: true`) |
| Static files | Confined to `public/` (encoded traversal, backslashes, dotfiles, symlinks escaping the root are refused) |
| Dev server | `localhost` binds 127.0.0.1 only |
| SQL | Values always bound as parameters; identifiers validated; `update`/`delete` require `where` |
| JWT | HS256 only, ≥ 32-char secret, constant-time compare, `exp` required, access/refresh token types not interchangeable |
| Passwords | scrypt (N=16384) with random salt |
| AI keys | Read from env at call time; sent only as headers; never in error messages |

## Not provided (your responsibility)

Rate limiting, Content-Security-Policy, cookie/session management, refresh-token revocation, account lockout, TLS termination, and authorization checks inside your route handlers. Dependency scanning (`pnpm audit`, Dependabot) reports known CVEs only. It does not show that the code is secure.
