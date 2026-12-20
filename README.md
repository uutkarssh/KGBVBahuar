# KGBV मांग पत्र — KGBV Demand Letter

A fully **offline-capable PWA** for the warden of Kasturba Gandhi Balika Vidyalaya (KGBV), Mirzapur.
She ticks the food and daily-use items the school needs, then downloads a single-page Hindi
government-style PDF of the demand letter with the ticks drawn in.
Replaces the old flow: print → tick by hand → scan → email.

- **Tech**: Vite + React + TypeScript + Tailwind CSS, HashRouter, vite-plugin-pwa (Workbox, precache-all, autoUpdate)
- **Storage**: localStorage only — no backend, no login, no network calls at runtime
- **PDF**: html2canvas (scale 3) + jsPDF, single A4 portrait page, always in Hindi
- **Fonts bundled**: Bakbak One (incl. Devanagari subset), Space Grotesk, Space Mono — no CDN

## Run locally

```bash
npm install
npm run dev        # dev server
npm run build      # typecheck + production build -> dist/
npm run preview    # serve dist/
```

## How to update the item list

All 70 items live in [`src/data/items.ts`](src/data/items.ts) as one array:

```ts
{ serial: 1, code: 1, en: 'Atta whole wheat', hi: 'आटा (गेहूँ)', unit: 'Kilogram' }
```

- `serial` = the क्र0सं0 printed on the PDF (1–70; rows 71–80 are blank for custom items).
- `code` = the सामान कोड column.
- `unit` = one of `Kilogram, Gram, Packet, Piece, Bar, Litre, Litre/KG, Sachet, Bottle, ML`
  (Hindi labels are in `UNIT_HI`).
- Keep `serial` contiguous from 1 and update `FOOD_ITEMS`/`DAILY_ITEMS` split bounds
  (they are derived automatically: serial 1–52 food, 53–70 daily use).
- Build and push to `main` — the workflow deploys it.

## Deploy

### GitHub Pages (automatic)

`.github/workflows/deploy.yml` runs on every push to `main`,
builds the project and publishes `dist/` to GitHub Pages
(**Settings → Pages → Build and deployment → Source: GitHub Actions** must be enabled once).

Vite `base` is `/KGBVBahuar/` for this build, so the site is served at:

> https://uutkarssh.github.io/KGBVBahuar/

### Vercel (automatic)

`vercel.json` is preconfigured (framework `vite`, `npm run build`, output `dist`,
SPA rewrite to `/index.html`, no-cache for `sw.js`). When `process.env.VERCEL`
is set, `vite.config.ts` builds with `base: '/'` so assets, the manifest and
the service worker all resolve from the site root:

> https://kgbv-bahuar.vercel.app/

The app uses `HashRouter`, so both deployments serve every route from
`index.html` without any server-side routing.

### Local preview of both variants

```bash
npm run build                                  # GitHub Pages layout (base /KGBVBahuar/)
npx vite preview                              # → http://localhost:4173/KGBVBahuar/

VERCEL=1 npm run build                         # root layout (base /)
npx vite preview                               # → http://localhost:4173/
```

## Offline use / install on Android

1. Open the site in Chrome.
2. Menu (⋮) → **"Install app"** (or **"Add to Home screen"**).
3. Once installed, the app works without internet — items, draft and PDF export all keep working.

iPhone/iPad: Safari → Share (⬆️) → **"Add to Home Screen"**.

## Project structure

```
src/
  data/items.ts        # the 70 items + unit labels
  i18n.ts              # Hindi / English dictionary, month names
  types.ts             # Draft / History / Settings types
  state/AppProvider    # global state, localStorage persistence
  components/Sheet.tsx # the exact A4 (794×1123) Hindi form
  lib/pdf.ts           # html2canvas + jsPDF export
  pages/               # Home, Checklist, Review, History, Settings
scripts/               # headless QA scripts used to verify the fixes
                       # (responsive sweep, tab/label audit, sheet audit,
                       #  real PDF pipeline run + PNG border analysis)
ANALYSIS.md            # full bug audit and what was fixed
```
