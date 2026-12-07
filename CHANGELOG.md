# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-07

First tagged release. Brings the repo up to the createdbyjerry house standard and renames it from `Leo-Tracker` to `leo-tracker`. The prototype looks and behaves as before.

### Added
- `.github/workflows/ci.yml`: runs `npm run tokens:check` on pushes to `main` and on pull requests.
- `.nvmrc` (Node 24), `LICENSE` (MIT) and this changelog.
- `docs/screenshot.png` and `docs/og-image.png`, plus theme-color, Open Graph tags and an SVG favicon (`assets/images/favicon.svg`) on both pages.
- A 3D scene token group (`scene-`) that `main.js` reads through `getComputedStyle`, and component size tokens (`size-`, `space-hair`, `lh-`), so `components.css` uses only tokens.
- Media overrides in `tokens.json`: narrower panels below 1180px, the phone map height below 760px, and no transitions for `prefers-reduced-motion`.
- Design system page: 3D scene colors, line heights and a media overrides table.

### Changed
- Restored the dotfiles the web upload stripped: `github/` → `.github/`, `gitignore` → `.gitignore`, `nojekyll` → `.nojekyll`, `editorconfig` → `.editorconfig`.
- `workflows/pages.yml` replaced with the standard Pages workflow: deploys the repo root on pushes to `main` and checks tokens instead of rebuilding them.
- `package.json`: renamed from `orbital-watch` to `leo-tracker`, version `1.0.0`; adds type, license, author, repository and homepage; Node `>=22`; standard `start`, `tokens:build`, `tokens:check` and `tokens:watch` scripts (were `build:tokens`, `check:tokens` and `serve`).
- `tokens/tokens.json`: from W3C DTCG to the house `groups`/`media` format with the standard prefixes (for example `--p-signal` → `--c-signal`, `--accent-selected` → `--color-accent-selected`, `--tracking-caps` → `--ls-caps`, `--layout-inset` → `--space-inset`, `--glass-blur` → `--blur-glass`).
- `scripts/build-tokens.js` → `scripts/build-tokens.mjs`, the standard compiler. It writes only `tokens.css`, under the standard header.
- The design system page reads `tokens/tokens.json` directly, so it can't drift from the source.
- `design-system.html` → `design-system/index.html`, with every relative path updated.
- `orbital-watch.css` split into `base.css`, `components.css` and `app.css`; `orbital-watch.js` → `main.js`, now an ES module.
- Three.js: 0.128.0 global build → 0.187.0 through an importmap, with OrbitControls from `three/addons/`. Light intensities and the color pipeline are set so the globe renders as it did on r128.
- satellite.js: 5.0.0 → 7.2.0, loaded as an ES module.
- `assets/img/earth_atmos_2048.jpg` (513 KB) → `assets/images/earth-atmos.webp` (243 KB).
- The design system page no longer uses inline `style` attributes.
- README rewritten to the house template.

### Removed
- `assets/js/tokens.js`, the generated copy of the tokens that could drift from the source.
- The `console.log` calls in the old token script and the `console.warn` on a weather fallback (the toast already reports it).

[1.0.0]: https://github.com/createdbyjerry/leo-tracker/releases/tag/v1.0.0
