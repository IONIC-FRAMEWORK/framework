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
