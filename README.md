# DIMAS.OS — Interactive Portfolio & Digital Adventure

**Version 2.1.0-rc.1** is a review candidate on `develop/v2.1`. The public production site remains on its approved stable release until the owner approves deployment.

DIMAS.OS is Dimas Abdus Syukur's bilingual portfolio: a retro desktop, movable windows, and a 2D point-and-click adventure. It runs entirely in the browser with React, TypeScript, Vite, CSS, and Canvas 2D. No backend or database is required.

![DIMAS.OS desktop in English](docs/screenshots/v21/desktop-en-1440.png)

## Run

Use Node.js 20.19+ or 22.12+.

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
```

The default language is English. Switch to Bahasa Indonesia in Settings, the taskbar, or with Alt+Shift+L. Preferences persist in local storage. Open Recruiter Mode directly with `?mode=recruiter`.

## What is included

- Project Explorer with 11 projects in Web Development, Mobile Development, AI & Machine Learning, and Others. Details show sourced descriptions, roles, status, features, stack, original screenshots, and verified links. Portrait screenshots retain their proportions.
- Profile, professional journey, skills, AI-assisted productivity, recruiter view, contact, and downloadable CV PDF.
- Retro desktop, Start menu, advanced window manager, taskbar, clock, local date, battery indicator when the browser supports it, and six wallpapers.
- Three explorable locations, branching dialogue, terminal, missions, visitor achievements, three mini-games, music player, and developer notes.
- Keyboard controls, alternative hotspot navigation, reduced-motion support, and mobile layouts.

Project content lives in [projects.ts](src/data/projects.ts), experience in [experience.ts](src/data/experience.ts), and profile details in [profile.ts](src/data/profile.ts). The original CV is served from `public/assets/documents/CV-Dimas-Abdus-Syukur.pdf`. Project screenshots were supplied by the owner, except the DIMAS.OS screenshot captured from this local preview. Gesture Pong retains a labeled illustration because no verified screenshot was supplied.

The original 13 expansion features, CV viewer, and Advanced Window Manager remain available. Existing local progress and achievement IDs are retained when preferences migrate to English.

## Verify

Use an existing Playwright installation; the browser scripts do not install Chromium.

```powershell
$env:PLAYWRIGHT_MODULE = 'C:\Project\SungairujingMarketplace\node_modules\playwright-core'
$env:QA_URL = 'http://127.0.0.1:4173'
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1
# In another terminal:
npm.cmd run test:browser
npm.cmd run test:window
```

Browser QA covers 1440×900, 1366×768, 390×844, and 360×800. The [release QA](docs/V2.1-RELEASE-QA.md) records sources, evidence, limitations, and the 13-feature traceability matrix. [Progress](docs/V2.1-PROGRESS.md) records phase gates and asset inventory. See [CHANGELOG](CHANGELOG.md) for changes.

## Scope and limitations

The public project URLs are read-only links to external sites; their current behavior may change. Physical Android and IoT hardware checks have not been performed. Original certificate files and a verified Gesture Pong screenshot were not supplied. Nutriva's role and evaluation numbers, and Bawean Menfess community metrics, are attributed to the owner; the portfolio does not present them as independently measured website analytics.