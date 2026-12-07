# Leo Tracker (Orbital Watch)

A browser-based 3D tracker for Earth-observation satellites in low Earth orbit, with live weather under each satellite and an imaging outlook for the next ground-station pass. The repo is `leo-tracker`; the product inside it is called Orbital Watch.

[![CI](https://github.com/createdbyjerry/leo-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/createdbyjerry/leo-tracker/actions/workflows/ci.yml)
[![Pages](https://github.com/createdbyjerry/leo-tracker/actions/workflows/pages.yml/badge.svg)](https://createdbyjerry.github.io/leo-tracker/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![Orbital Watch screenshot](docs/screenshot.png)

**Live demo:** https://createdbyjerry.github.io/leo-tracker/
**Design system:** https://createdbyjerry.github.io/leo-tracker/design-system/

## Features
- **3D globe** with real sun lighting, a day/night terminator, an atmosphere rim and a star field. Ten Earth-observation satellites (optical, SAR, lidar) are propagated from two-line element sets (TLEs), with orbit path, ground track and sensor swath for the one you select.
- **Mission clock with LIVE and SIM modes.** SIM runs an accelerated clock (1×, 60×, 300×, 1200×) with pause and jump-to-now, so you can watch passes and weather play out.
- **Weather below the satellite.** Cloud cover, temperature, wind, precipitation, sun elevation and local solar time at the sub-satellite point, plus a 24-minute along-track cloud strip. LIVE uses Open-Meteo; SIM uses a procedural cloud model.
- **Next-pass imaging outlook** over the ground station (default Seattle): AOS, LOS, max elevation and a verdict that combines the cloud forecast at AOS with sun angle and sensor type. SAR is all-weather, optical needs daylight and clear sky, lidar stops at cloud tops.
- **Layers and map.** Blue Marble or yesterday's true-color mosaic from Terra MODIS, Suomi NPP or NOAA-20 VIIRS (NASA GIBS), a precipitation or cloud overlay, and an expandable 2D ground track with night shading. Conjunction alerts list tracked pairs within 900 km, and **Update TLEs** pulls current elements from CelesTrak.
- **Living design system.** `/design-system/` renders every token straight from `tokens/tokens.json` and shows each component with the prototype's own classes.

If a live source can't be reached, that piece switches to the model, a toast says so once, and the value is marked as simulated in amber. The bundled TLEs are illustrative (2024-01-01 epoch) until you press **Update TLEs**. Conjunctions are a center-to-center distance check between tracked objects only: a visualization, not a collision-screening tool. Pass times use a 30-second step, so AOS and LOS are accurate to about ±30 s.

## Quick start
    git clone https://github.com/createdbyjerry/leo-tracker.git
    cd leo-tracker
    npm start        # http://localhost:8080

Open `/` for the prototype and `/design-system/` for the design system. Use a server rather than opening the files directly: browsers block ES modules, the token fetch and the globe texture on `file://`.

## Design tokens
Edit `tokens/tokens.json`, run `npm run tokens:build`, commit both files.
CI fails if `tokens.css` is stale. `npm run tokens:watch` rebuilds on every save.

175 tokens in eleven groups: palette (`c-`), semantic, status and weather colors (`color-`), 3D scene (`scene-`), typography (`font-`, `fs-`, `lh-`, `ls-`), spacing (`space-`), radius (`radius-`), shadow and effects (`shadow-`, `glow-`, `blur-`), layout (`z-`, `bp-`, `size-`) and motion (`motion-`). `{name}` references compile to `var(--name)`, and palette colors used in translucent fills have an `-rgb` twin, so `rgba(var(--color-accent-selected-rgb), 0.4)` works. Three media blocks narrow the panels below 1180px, set the phone map height below 760px and zero the transitions for `prefers-reduced-motion`.

three.js can't read CSS, so `assets/js/main.js` reads the `scene-` and weather colors from the computed CSS custom properties at start-up.

## Project structure
```
leo-tracker/
├── .github/
│   └── workflows/
│       ├── ci.yml                CI: npm run tokens:check on pushes to main and pull requests
│       └── pages.yml             Deploys main to GitHub Pages
├── assets/
│   ├── css/
│   │   ├── tokens.css            Generated from tokens/tokens.json. Don't edit
│   │   ├── base.css              Page defaults, focus ring, reduced motion
│   │   ├── components.css        Component library, shared by the prototype and the design system
│   │   ├── app.css               Prototype layout: full-bleed globe, floating panels, phone column
│   │   └── design-system.css     Design system page layout
│   ├── images/
│   │   ├── earth-atmos.webp      Globe and ground-track texture
│   │   └── favicon.svg
│   └── js/
│       ├── main.js               Prototype entry: scene, propagation, weather, UI
│       └── design-system.js      Design system entry: renders tokens from tokens/tokens.json
├── design-system/
│   └── index.html                The design system
├── docs/
│   ├── og-image.png              Link preview, 1200×630
│   └── screenshot.png            README screenshot, 1600×900
├── scripts/
│   └── build-tokens.mjs          Token compiler (--check, --watch), zero dependencies
├── tokens/
│   └── tokens.json               Design tokens: the single source of truth
├── .editorconfig
├── .gitignore
├── .nojekyll
├── .nvmrc
├── CHANGELOG.md
├── LICENSE
├── README.md
├── index.html                    The prototype
└── package.json
```

## Deploy
Pushing to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`.

## Tech stack
Plain HTML, CSS and JavaScript (ES modules, no framework, no bundler). [Three.js](https://threejs.org/) 0.187.0 through an importmap from jsDelivr, with OrbitControls from `three/addons/`. [satellite.js](https://github.com/shashwatak/satellite-js) 7.2.0 for SGP4 propagation, through the same importmap (upgraded from 5.0.0: the only change the app needed is that `propagate()` now returns `null` on failure). Node 24 (see `.nvmrc`) only to build tokens and run the local server.

Behavior is tuned in the `CONFIG` object at the top of `assets/js/main.js`: ground station, conjunction threshold, pass search window and step, refresh rates, strip resolution and the GIBS precipitation layer. The catalog is the `SATELLITES` array in the same file. Colors are not set there; they come from tokens.

## Credits
- [Three.js](https://threejs.org/) (MIT) and [satellite.js](https://github.com/shashwatak/satellite-js) (MIT), served by [jsDelivr](https://www.jsdelivr.com/).
- [IBM Plex](https://github.com/IBM/plex) Mono, Sans and Sans Condensed (SIL Open Font License) from Google Fonts.
- Data: orbital elements from [CelesTrak](https://celestrak.org), weather from [Open-Meteo](https://open-meteo.com) (CC BY 4.0), imagery and precipitation from [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/) (public domain).
- The globe texture `assets/images/earth-atmos.webp` is converted from `earth_atmos_2048.jpg` in the [three.js examples](https://github.com/mrdoob/three.js/tree/r128/examples/textures/planets); it is not covered by the art notice below.

## License
Code: [MIT](LICENSE). Art, 3D models and images: © Jerry Borunda, all rights reserved.
