# Contributing to Anti-Slop

Thanks for wanting to make generated websites less generic. This project is opinionated about
one thing — **the human decides, the agent executes** — and contributions should protect that.

Read the [Code of Conduct](CODE_OF_CONDUCT.md) first. By participating, you agree to it.

## Ways to contribute

- **Themes and palettes** — the highest-value contribution. New options must not duplicate an
  existing one.
- **Typefaces** — add a family and its categories to the catalogue.
- **Checks** — new warnings in `analyze.ts`, as long as every finding explains its location and
  reason.
- **Importers** — better parsing for real-world HTML and ZIP files.
- **Docs and bugs** — a reproducible bug report is a contribution too.

For anything larger than a typo, open an issue first so we can agree on the design decision.

## Development setup

Requirements:

- [Bun](https://bun.sh) 1.4+ (or Node.js 20+)
- Git

```bash
git clone https://github.com/Saylichangn/anti-slop.git
cd anti-slop
bun install
bun run dev          # http://localhost:3000
```

The studio works without an API key. For the optional `/api/generate` route:

```bash
cp .env.example .env.local
# add ANTHROPIC_API_KEY; never commit it
```

## Architecture rules

`src/lib/design-system/` is the core and is deliberately framework-light:

- **No React** and no DOM access in the core. Keep it typed, pure and testable.
- **One source of truth.** The canvas preview, checks and handoff brief must all read the same
  `Spec`. Never derive a second copy of the design.
- **Every visual choice is a token.** If a contribution adds a visual decision, it deserves a
  spec field, a default and a validation rule.
- **Checks explain themselves.** A finding includes what is wrong, where it is, and why it matters.
- Prefer small pure functions over new dependencies. The dependency list is intentionally short.

React lives in `src/components/`. Server-only work (fetching, generation) lives in `src/app/api/`.

## Adding a theme, palette or typeface

1. Add the entry to the matching file in `src/lib/design-system/`.
2. Give it a distinct point of view. "Another dark blue" will be rejected.
3. Add its label and the group it belongs to.
4. Run the tests and the build.
5. In the pull request, explain **when** this option should be chosen instead of the existing
   ones.

## Tests and checks

```bash
bun test             # unit tests
bun run typecheck    # TypeScript, no emit
bun run build        # production build (also type-checks)
```

Add or update a test for every behavior change. Tests use `bun:test` and live in `__tests__`
next to the code they cover.

## Commit style

Use Conventional Commits, matching the existing history:

```text
feat(design-system): add a brutalist palette group
fix(import): keep alt text when a page has no headings
docs(readme): document the optional generation route
```

Keep commits scoped to one decision. Do not mix formatting, refactors and behavior in one commit.

## Pull requests

- Branch from `main` and keep the branch focused.
- Fill in the pull request template — especially the test plan and screenshots.
- Run `bun test`, `bun run typecheck` and `bun run build` before pushing.
- Link the issue the pull request resolves.
- Be ready to explain the design decision, not only the code.

Never commit `.env.local`, API keys, or the contents of `.next/`, `node_modules/` or other ignored
directories. See [SECURITY.md](SECURITY.md) for reporting vulnerabilities.

## License

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).
