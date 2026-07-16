# Security

Threat model and defaults for IONIC Framework. Implementation lands with server/auth/database/deploy/AI phases; architecture is locked here.

## Threat model (summary)

| Asset | Threat | Mitigation |
|---|---|---|
| Secrets / API keys | Leak via logs, client bundles, AI prompts | Env-only; redact in doctor; strip from client emit; AI allowlists |
| Session identity | Theft / fixation | httpOnly, Secure, SameSite cookies; rotate on login |
| CSRF | Cross-site state change | CSRF token for cookie-session mutating routes |
| XSS | Script injection | Default CSP (report-ready); runtime escapes text bindings |
| SSRF / open redirect | OAuth callback abuse | Strict redirect allowlist |
| SQL injection | Raw query concat | Parameterized ORM only; no string-built SQL in public API |
| Supply chain | Malicious plugins | Document trust boundary; lockfiles; prefer first-party plugins |

## Secrets

- Stored in `.env` / environment — never committed  
- `ionic doctor` reports **presence**, never values  
- Client emit must not inline `process.env` secrets; compiler treats server modules as server-only  

## Transport and headers

Default security middleware (server):

- `X-Content-Type-Options: nosniff`  
- `X-Frame-Options: DENY` (or CSP `frame-ancestors`)  
- `Referrer-Policy: strict-origin-when-cross-origin`  
- CSP baseline suitable for progressive tightening (nonces/hashes in later hardening)  

HTTPS recommended in production; `Secure` cookies require it.

## Authentication

| Mode | Guidance |
|---|---|
| Session cookies | Default for browser apps; CSRF on POST/PUT/PATCH/DELETE |
| JWT | Short TTL; prefer for APIs / mobile; document rotation |
| OAuth (Google, GitHub, Discord) | Allowlisted redirect URIs; state parameter validated |
| Email | Rate-limit magic links / OTP; no user enumeration in messages |

Roles and permissions checked via `auth.hasRole` / `hasPermission` — never only on the client.

## Database

- Public facade: `find` / `create` / `update` / `delete` with bound parameters  
- No public `query(rawSql: string)` without an explicitly named `unsafe` escape hatch that is documented and lint-discouraged  

## Build graph isolation

Compiler must keep **server-only** modules (auth secrets, db, private env) out of **client** chunks. Violation is a build **error**, not a warning.

`AppManifest` lists client entry and islands only — it must never point client loaders at server-only module ids.

## Deploy

- Least-privilege tokens per target  
- Do not bake `.env` into Docker layers in examples; use runtime env injection  
- Print deploy URLs and statuses — never tokens  

## AI

- Commands operate on a **scoped file allowlist** (project paths opt-in)  
- No silent full-repo upload  
- Providers receive only the prompt + explicitly attached files  

## Reporting

Security issues should be reported privately once a PROJECT security policy is published (Phase 12 docs). Until then, treat auth/session code with heightened review.

Related: [data-flow.md](./data-flow.md), [build-pipeline.md](./build-pipeline.md), [plugin-system.md](./plugin-system.md), [MASTER.md](./MASTER.md).
