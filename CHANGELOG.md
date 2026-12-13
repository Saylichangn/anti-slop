# Changelog

All notable changes to Anti-Slop are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

Nothing yet.

## [1.0.0] - 2026-10-23

### Added

- The studio shell: describe a project, direct the design, shape pages and sections, then hand
  off.
- A typed design specification where every visual choice becomes a token — theme, palette,
  typefaces, spacing, shape, surfaces and motion.
- 27 themes, 40 palettes, 173 typefaces, 16 patterns and 6 textures.
- A live canvas preview rendered from the same spec that powers the checks and the handoff.
- Design checks for contrast, spacing, repetition and placeholder copy, each with a location and
  a reason.
- URL and ZIP importers that turn an existing page into editable specification values.
- A handoff view with one summary line, the selected options and a brief a coding agent can
  follow.
- Optional `POST /api/generate` route for drafting one HTML document with Anthropic.
- Project storage in `localStorage`, with no account required.
- 56 unit tests covering defaults, surfaces, snapping, placement, shapes and the import
  pipeline.
- A CI workflow that runs the tests and a production build on every push and pull request.
- README documentation, banner artwork and the MIT license.

## [0.1.0] - 2026-08-11

### Added

- Initial design-system core: types, defaults, tokens, color utilities and theme helpers.
