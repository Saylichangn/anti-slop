# Security Policy

Anti-Slop is a design studio that runs locally and stores projects in your browser. It can also
fetch public pages and call an optional Anthropic endpoint, so the security surface is small but
real. Please report issues responsibly.

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.x     | ✅        |
| < 1.0   | ❌        |

Only the latest commit on `main` is actively maintained.

## Reporting a vulnerability

**Do not open a public issue for a security problem.**

Use GitHub's private vulnerability reporting:
<https://github.com/Saylichangn/anti-slop/security/advisories/new>

If you cannot use that form, email **saylichangan1234@gmail.com** with `SECURITY` in the subject.

Please include:

- what the issue is and the impact you believe it has;
- steps to reproduce, including a proof of concept if you have one;
- the commit or version you tested;
- any suggested fix.

Please give the project a reasonable window to fix the issue before publishing details. You will
be credited in the advisory unless you prefer otherwise.

## Scope

In scope:

- The URL importer in `src/app/api/import` — especially server-side request forgery (the
  localhost/private-network block), redirect handling, timeouts and response size limits.
- The optional generation route in `src/app/api/generate` — request validation and leakage of
  `ANTHROPIC_API_KEY` or other server-only values.
- Stored data or script injection through imported HTML, spec fields or the preview renderer.
- Dependency vulnerabilities that affect the running app.

Out of scope:

- Vulnerabilities in third-party dependencies that do not affect Anti-Slop; report those upstream.
- Self-hosted deployments that expose the app without a reverse proxy, authentication or rate
  limits.
- Missing hardening headers on a local development server.
- Social engineering, physical access and denial of service against your own machine.

## Safe defaults

- `ANTHROPIC_API_KEY` is read only on the server and is never sent to the browser.
- Imported HTML is parsed as data. Scripts, styles, iframes and remote code are stripped.
- The URL importer rejects localhost, private ranges and link-local addresses.
- User projects live in `localStorage`; there is no account system and no server-side project
  store.

Thank you for helping keep the project boring in the best way.
