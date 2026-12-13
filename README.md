<p align="center">
  <img src="assets/banner.png" alt="Anti-Slop — design the site, then hand it to a coding agent" width="100%">
</p>

<h1 align="center">Anti-Slop</h1>

<p align="center">
  <strong>Design the site, then hand it to a coding agent.</strong>
</p>

<p align="center">
  A design studio for people who refuse generic AI websites. You choose the theme, colour,
  type, layout and motion — the studio writes a typed specification, renders it, checks it,
  and hands you one line and one brief to paste into a coding agent.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs" alt="Next.js 15">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5.7">
  <img src="https://img.shields.io/badge/Bun-1.4-fbbf24?logo=bun&logoColor=black" alt="Bun 1.4">
  <img src="https://img.shields.io/badge/version-1.0.0-3b62ff" alt="Version 1.0.0">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT License">
  <img src="https://github.com/Saylichangn/anti-slop/actions/workflows/ci.yml/badge.svg" alt="CI">
</p>

---

## Why

Most generated sites fail in the same four places — one radius on every card, a gradient
behind the heading, three type voices fighting on one page, placeholder copy nobody
removed. Each failure is a decision nobody made.

Anti-Slop makes those decisions explicit and human. Every choice becomes a **token** in a
typed spec. The canvas preview, the design checks, and the handoff brief all read the same
spec file — so what you see is literally what gets handed over.

- **A specification, not a prompt.** Theme, palette, typefaces, spacing, shape, surfaces,
  motion — each choice writes a token.
- **The preview tells the truth.** It renders the tokens themselves, not a screenshot of an
  idea. Change a radius, see that radius.
- **Checks that explain.** Contrast, spacing, repetition, placeholder copy. Every finding
  shows its location and the reason.
- **Nothing is decided for you.** No hidden rewrite of your fonts or colours. Creative
  freedom is a switch, not a default.

## Workflow

| Step | What happens |
| ---- | ------------ |
| 01 · Describe | Category, purpose, audience — or import a URL / ZIP and keep the existing content. |
| 02 · Direct | Theme, palette, type, icons, grid, spacing, shape, motion. Each one writes a token. |
| 03 · Shape | Pages, sections, order. Add, hide, reorder, edit the copy. |
| 04 · Hand over | One summary line, the selected options, and a brief your coding agent can follow. |

By the numbers: **27 themes · 40 palettes · 173 typefaces · 16 patterns · 6 textures**.

## Quick start

Requirements: [Bun](https://bun.sh) 1.4+ (or Node 20+).

```bash
bun install
bun run dev        # http://localhost:3000
```

Open the landing page, hit **Open the studio**, and start a project. No account needed —
your project is saved in the browser (`localStorage`).

### Optional: AI generation

Without an API key the studio works fully offline: canvas, checks, saved spec and handoff
brief need no network. With a key, `POST /api/generate` can draft one HTML document from
the specification.

```bash
cp .env.example .env.local
# then set ANTHROPIC_API_KEY (and optionally ANTHROPIC_MODEL)
```

| Variable | Required | Default | Purpose |
| -------- | -------- | ------- | ------- |
| `ANTHROPIC_API_KEY` | No | — | Enables the optional generation endpoint. Never commit a real key. |
| `ANTHROPIC_MODEL` | No | `claude-sonnet-4-5` | Model used by `/api/generate`. |

## Scripts

| Command | What it does |
| ------- | ------------ |
| `bun run dev` | Start the dev server on port 3000 |
| `bun run build` | Production build |
| `bun run start` | Serve the production build |
| `bun test` | Run the unit test suite |
| `bun test --watch` | Run the tests in watch mode |
| `bun run typecheck` | Type-check with `tsc --noEmit` |

## How it works

```
src/
├── app/                        Routes: landing (/), studio (/studio), APIs
│   ├── api/generate            Optional spec → HTML draft (Anthropic)
│   └── api/import              URL import endpoint
├── components/
│   ├── studio/                 Studio shell: controls, checks, labs, import, handoff
│   ├── preview/                SitePreview — renders the spec tokens live
│   ├── site/                   Landing-page artwork
│   └── ui/                     Brand mark + icon set
└── lib/
    ├── design-system/          The spec engine: types, tokens, themes, palettes,
    │                           typefaces, surfaces, snap/placement, checks (analyze),
    │                           storage, handoff formatting — plus its tests
    ├── import/                 Website + ZIP importers
    └── generation/             Generation status helpers
```

The design system is deliberately framework-light: `src/lib/design-system/` is a typed,
tested core with no React in it. `spec.ts` owns the specification shape, `analyze.ts` runs
the checks, and `handoff.ts` formats the summary line, option chips and brief.

## Tests

```bash
bun test
```

The suite covers 56 unit tests across spec defaults, surfaces, snapping, placement, shapes
and the import pipeline. CI (`.github/workflows/ci.yml`) runs the type-check, the tests and a
production build on every push and pull request.

## Stack

- **Next.js 15** (App Router, Turbopack dev server) · **React 19** · **TypeScript 5.7**
- **Bun** for package management, scripts and tests
- Optional **Anthropic** API for spec-driven generation

## Contributing

Contributions are welcome — especially new themes, palettes and typeface entries in
`src/lib/design-system/`. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, architecture
rules, commit style and the pull request checklist.

New options must be distinct from the ones already there: Anti-Slop is allergic to choices
that mean the same thing.

## Community

- [Contributing guide](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [Open an issue](https://github.com/Saylichangn/anti-slop/issues)

## License

[MIT](LICENSE) © 2026 Sayli Changan. Human controls the design. AI executes it.
