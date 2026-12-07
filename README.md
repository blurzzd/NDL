# Nimrod Demonlist (NDL) — Modern Redesign

The official competitive difficulty ranking, player leaderboard, and Demon Roulette web application for the Nimrod Geometry Dash Private Server (GDPS).

> **Attribution:** Original list system and layout originally created using [TheShittyList](https://tsl.pages.dev/) template (maintainers Prometheus & Emonadeo). All ranking data, point formulas (`score.js`), and list records from [Nimrod-Demonlist-Official/NDL](https://github.com/Nimrod-Demonlist-Official/NDL) are preserved.

## Tech Stack

- **Framework:** Vue 3 (`^3.5`) + Vue Router 4 (`^4.5`)
- **Build Tool:** Vite 6 (`^6.4`)
- **Icons:** Lucide (`lucide-vue-next`)
- **Data Layer:** Preserved static JSON endpoints under `/data/_list.json`, `/data/_editors.json`, and `/data/<level>.json`

## Routes & Features

- `/` — **Home**: Hero showcase, reigning `#1` demon spotlight, live platform metrics, featured top demons, top players preview, and most-cleared levels pulse.
- `/list` — **Demonlist**: Real-time search across level names, IDs, creators, verifiers, and victors; tier filtering (`All`, `Top 10`, `Main`, `Extended`, `Legacy`); creator/verifier filtering; sorting; copyable level IDs.
- `/demon/:slug` — **Demon Detail**: Rank & difficulty tier, creators/verifier/publisher profile links, YouTube & Medal.tv verification support (plus clean empty states for unarchived videos), copyable ID & password, points breakdown, and filterable completion records with inline photo proof preview.
- `/leaderboard` — **Leaderboard**: Top 3 podium, searchable & sortable rankings, interactive split-panel player preview, and deep links to full player profiles.
- `/player/:username` — **Player Profile**: Rank, total points, list completion meter, hardest demon, and categorized tabs for Verified, Completed, Progressed, and Created levels.
- `/roulette` — **Demon Roulette**: Preserved matcool-style challenge with Main/Extended pool toggles, `localStorage` auto-save, `Import`/`Export` JSON (`tsl_roulette.json` compatible), and remaining levels reveal.
- `/submit` — **Submit & Rules**: Official NDL submission rules, live points calculator, interactive record JSON formatter for pull requests, and List Editors directory.
- Legacy hash URLs (`/#/`, `#/leaderboard`, `#/roulette`) automatically redirect to their corresponding routes.

## Local Development & Build

```bash
npm install
npm run dev      # Starts Vite dev server (serves /data from repo root)
npm run build    # Builds production bundle into dist/ (includes /data and list_icon.png)
npm run preview  # Previews the production build locally
```

## Cloudflare Pages Deployment

- **Project config:** `wrangler.jsonc` (`pages_build_output_dir: "./dist"`)
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **SPA Routing:** Built-in Cloudflare Pages SPA fallback (no `404.html`, so all client routes resolve to `index.html`).

## Managing List Data

To add or update demons and records, keep editing the JSON files in `/data`:
- `/data/_list.json` — ordered array of level filenames
- `/data/_editors.json` — list staff roles (`owner`, `admin`, `helper`, `dev`, `trial`)
- `/data/<level>.json` — demon metadata and completion `records`
