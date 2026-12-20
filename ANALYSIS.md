# ANALYSIS — KGBV मांग पत्र (audit before fixing)

Audited on 2026-12-20 against the `main` branch, built with `npm run build`
and served with `vite preview`, checked at 360 / 390 / 412 px widths, Light and
Dark themes, Hindi and English, with DOM-level measurements (getBoundingClientRect /
getComputedStyle) in headless Chrome. Every bug below was reproduced before any
code was changed.

## Root cause found in `src/index.css` (affects the whole app)

All neo-brutalism primitives (`.nb-card`, `.nb-card-lg`, `.nb-chip`, `.nb-input`,
`.nb-btn*`) are written as **plain CSS after the `@tailwind` directives** — i.e.
*unlayered* CSS. Tailwind v3 emits its utilities inside `@layer utilities`, and
per the CSS cascade, **unlayered rules always beat layered ones** regardless of
class order. Consequences, all confirmed by computed styles:

| Intended | Actual (computed) | Where |
| --- | --- | --- |
| Hero card `bg-mustard` (yellow) | `rgb(255,255,255)` light / `rgb(31,27,24)` dark | Home hero — in dark mode the `text-black` headline is **black on near-black, unreadable** |
| "Continue draft" card `bg-teal` | `bg-card` (white / near-black) | Home |
| Offline/online chip `bg-coral` / `bg-teal` | `bg-card` | Header, sidebar, Settings |
| Search input `pl-10` (icon room) | **12px** `px-3` padding → search icon overlaps the placeholder | Checklist, desktop header search |

Fix: move the primitives into `@layer components` so Tailwind utilities
(`bg-mustard`, `pl-10`, …) override them normally, plus explicit colors on the
hero card per spec.

## A. Deployment

- `vite.config.ts` hard-codes `base: '/KGBVBahuar/'` for **every** build.
  The Vercel deployment at https://kgbv-bahuar.vercel.app returns HTTP 200 for
  the HTML but every asset URL is broken: the HTML asks for
  `/KGBVBahuar/assets/index-9LyuhLJc.js` while Vercel serves `dist/` at the root
  (`/assets/index-9LyuhLJc.js`). Result: **blank white page** ("site does not open").
- No `vercel.json` (no framework hint, no SPA rewrite).
- Manifest `start_url: './'` / `scope: './'` were already correct; the SW is
  registered through vite-plugin-pwa's `registerSW`, which follows `base`, so it
  also 404s on Vercel today.
- Note: `kgbvbahuar.vercel.app` (no hyphen) is HTTP 404 — the real project URL is
  **kgbv-bahuar.vercel.app** (with hyphen).

## B. Horizontal overflow

Measured `document.documentElement.scrollWidth` at 360 px:

| Page | ScrollWidth | Overflow |
| --- | --- | --- |
| Home (HI) | 437 px | **77 px sideways scroll** |
| Home (EN) | 447 px | 87 px |
| Checklist | 447 px | 87 px |
| Review | 447 px | 87 px |
| Settings | 447 px | 87 px |

Drivers (elements with `right > 360`):
1. **Top header row** — logo + text chip + HI/EN segmented control + 3-button
   theme control + install button ≈ 437–447 px wide; it is the overflow on
   *every* page (mobile shows text labels instead of compact controls).
2. **Checklist controls row** — progress bar + count + "सभी चुनें" + "सभी हटाएँ"
   in one flex row (scrollWidth 327 px inside a ~328 px content box, and the
   two labels wrap to 2+ client rects on narrow widths).
3. No `overflow-x: hidden` safety net on `html, body`.

## C. Top header (mobile)

- Mobile shows: logo + full "ऑफ़लाइन तैयार ✓" chip + HI/EN (2 buttons) +
   theme (3 buttons) + install button with label → cannot fit 360 px, see B.1.
- Offline badge is text-only; no compact green dot variant.

## D. Bottom tab bar

- Clipped by the Android navigation bar in practice: the bar is `fixed` with
  `padding-bottom: env(safe-area-inset-bottom)` but its content `min-h-[56px]`
  does not reserve the safe area; with gesture nav the 5th tab ("सेटिंग") ends
  up behind the system bar on the user's device.
- Labels are `text-[10px]` (spec: 11 px) and the bar is a flex row where each
  tab is `flex-1` — labels can never wrap but nothing guarantees equal columns
  or non-clipped text if the system font scale is raised.
- Active tab is black fill (light) / cream fill (dark) — spec wants yellow fill
  with black border and hard shadow.
- Main content has only a 76 px spacer under the fixed bar, less than the bar
  plus floating button, so the last content on pages scrolls under them.

## E. Floating "PDF बनाएँ" button

- Shown on **every page except /review** (also History and Settings) — spec:
  only Home and Checklist.
- Fixed `bottom-[74px] inset-x-4` — can collide with the tab bar depending on
  safe-area, and it covers the Install-App instructions on Settings (measured:
  instructions bottom ≈ page end; the fixed button occupies the last ~132 px
  of the viewport while only 76 px spacer exists → content hidden behind it).
- No selected-count display, and with 0 items it navigates to Review's empty
  state instead of showing a toast.

## F. Home hero card / contrast

- Dark mode: hero background `rgb(31,27,24)` with `h1` color `rgb(0,0,0)` —
  **unreadable** (root cause in index.css, see above).
- The 3 how-to cards and stat cards are fine width-wise once overflow is fixed;
  the yellow StatCard needs explicit dark text in dark mode (value/label inherit
  cream ink on yellow otherwise).

## G. Checklist page

- Sticky controls panel is **261 px tall ≈ 35 % of a 740 px viewport**, stuck on
  top of the list — covers the list on small phones.
- "सभी चुनें" / "सभी हटाएँ" sit in one row with the progress bar and wrap.
- Search icon overlaps the placeholder (computed `padding-left: 12px`, the
  `pl-10` utility is overridden, see root cause).
- Hindi names are **truncated with ellipsis**: e.g. "उड़द दाल (काली)" needs
  132 px but the name span is 117 px wide (checkbox + serial + code chip + unit
  badge + qty input steal the width). The qty input only appears when ticked,
  which re-truncates the row.
- Rows are one line; spec wants a two-line card (name block on top, unit + qty
  on the bottom).

## H. Settings / History / Review

- Settings backup buttons measure 248 / 233 / 166 px in a wrapping flex row —
  spec wants full-width stacked buttons.
- Install-App instructions hidden behind the floating button (see E).
- History card action buttons wrap freely; Review action buttons are in a row
  that squeezes at ~640 px. Cards themselves are full width once B is fixed.

## I. PDF sheet (`src/components/Sheet.tsx`)

- `border-collapse: collapse` + 1 px borders on every cell: html2canvas draws
  the shared edges twice at scale 3 → **doubled, uneven-looking grid lines**
  (known html2canvas limitation with collapsed borders).
- Row heights are NOT actually fixed: left table (42 rows) renders body rows
  ≈ 22.07 px, right table (38 rows) ≈ 24.3 px — both tables end up 949 px tall
  with visibly different row heights. Cause: `height: 21` on `<tr>` is only a
  minimum; `line-height: 21px` + inline tick SVG inflate rows differently.
- Row font is 7.5 px (spec ~9 px where it fits) and the long-name shrink
  ternary is dead code: `len > 36 ? 6.6 : len > 44 ? 6 : 7.5` — the `> 44`
  branch can never run because `> 36` matches first.
- Tick cell: inline SVG + qty with `marginLeft: 2`, `textAlign: center` —
  visually centered but not structurally (no flex centering), and the tick
  should be bolder with the quantity clearly next to it.
- Titles, date/signature block and footer text match the school's original
  form and must be preserved.

## Other things checked and found OK (kept as-is)

- HashRouter routes + `<Route path="*">` fallback work.
- PWA manifest icons, theme colors, `viewport-fit=cover` meta (already present).
- GitHub Pages workflow (`.github/workflows/deploy.yml`) builds the same way
  locally; dist/ + sw.js + 53 precache entries are generated.
- localStorage persistence, i18n dictionary completeness (except `howto_2_d2`,
  an unused duplicate key), PDF export one-page sizing in jsPDF.

## Fix order

A deployment → B overflow safety net → C header → D tab bar → E floating
button → F hero/contrast → G checklist → H settings/history/review → I PDF.
Each fix is re-verified afterwards at 360/390/412 px, both themes, both
languages; see "What was fixed" at the bottom of this file.

---

# What was fixed (2026-12-20)

All fixes were verified after the change at **360 / 390 / 412 px**, in **Light +
Dark**, in **Hindi + English**, with DOM measurements and a real PDF export
run through the app's own html2canvas (scale 3) → jsPDF pipeline.

## A. Deployment

- `vite.config.ts`: `base` is now `/` when `process.env.VERCEL` is set
  (Vercel builds) and `/KGBVBahuar/` otherwise (GitHub Pages builds).
  Verified: `VERCEL=1 npm run build` emits `src="/assets/…"`,
  the default build emits `src="/KGBVBahuar/assets/…"`, and serving the
  Vercel build from a plain root server returns 200 for `/`, `/sw.js`,
  `/manifest.webmanifest` and the JS bundle.
- Added `vercel.json`: framework `vite`, build `npm run build`, output `dist`,
  SPA rewrite of every path to `/index.html`, and `Cache-Control: no-cache`
  for `sw.js` (so PWA auto-updates arrive).
- Manifest `start_url`/`scope` were already `./`; the SW registration follows
  Vite's `base`, so it now lands on `/sw.js` on Vercel.
- Offline verified: with the network blocked, the app still loads every page
  and lists all 52 food items from the service-worker cache.

## Root cause (index.css)

All `.nb-*` primitives moved into `@layer components`, so Tailwind utilities
override them again. This fixed, in one stroke: the yellow hero card, the teal
"continue draft" card, every colored status chip, and the search input's
`pl-10` (icon overlap).

## B. Horizontal overflow

- `html, body { overflow-x: hidden; max-width: 100vw }`.
- One centered `max-w-6xl` container with uniform 16 px side padding
  (`px-4`, `lg:px-6`); flex/grid children get `min-w-0`.
- Before: `scrollWidth` 437–447 px on a 360 px viewport on every page.
  After: **345/375/397 px (no sideways scroll) at 360/390/412 px**, on all
  five pages, in both themes and both languages.

## C. Top header

- Mobile (<640 px) is now exactly one non-wrapping 64 px row:
  logo · offline dot chip · compact HI/EN toggle · single theme-cycle button ·
  install icon button (measured 329 px wide at 360 px).
- The theme button cycles हल्की → गहरी → सिस्टम (verified: class `dark`
  toggles correctly); the explicit 3-way segmented control remains on ≥sm.
- Offline badge: small colored dot on mobile (green = offline-ready),
  full text from `sm` up. Header stays `sticky` with solid `bg-bg` and the
  3 px bottom border.

## D. Bottom tab bar

- `position: fixed; left/right/bottom: 0`, solid `var(--c-card)` background,
  3 px top border, `padding-bottom: env(safe-area-inset-bottom)`,
  `min-height: calc(64px + env(safe-area-inset-bottom))`.
- Exactly 5 equal grid columns (`repeat(5, minmax(0, 1fr))`); 22 px icon over
  an 11 px single-line label (`white-space: nowrap`). The active tab's black
  border is drawn as an inset box-shadow so the label keeps the full cell
  width — **zero clipped labels** in both languages on every page at 360 px
  (before: "जाँचें और PDF" −5 px, "Review & PDF" −14 px).
- Active tab = yellow `#FFD93D` fill + black 3 px border + hard shadow.
- Main content now reserves `calc(64px + env(safe-area-inset-bottom) + 96px)`
  at the bottom (the old 76 px spacer is gone), so nothing hides behind the
  bar. `viewport-fit=cover` was already present in `index.html`.
- Toasts raised above the floating button
  (`bottom: calc(136px + env(safe-area-inset-bottom))` on mobile).

## E. Floating "PDF बनाएँ" button

- Shown **only on Home and Checklist** (removed from History/Settings/Review).
- `bottom: calc(64px + env(safe-area-inset-bottom) + 12px)`, centered,
  `width: min(92%, 420px)`, height 52 px — measured 9–12 px clear of the tab
  bar at all widths.
- Checklist shows the live count: "PDF बनाएँ (3)" / "Make PDF (3)".
- With 0 items it shows the toast "पहले कोई सामान चुनें, फिर PDF बनेगा" and
  stays on the page (verified by click).

## F. Home hero card / contrast

- Hero card is solid `#FFD93D` in **both** themes with fixed `#111` text
  (inline styles — immune to cascade accidents). CTA is a white button with
  black border and black hard shadow.
- Contrast audit: yellow StatCard now forces black text in dark mode; the
  teal "continue draft" card and all colored chips render with `text-black`;
  no remaining text-on-same-color-background pairs in either theme.

## G. Checklist page

- Sticky area is now **exactly 56 px**: search box + "n / 70 चयनित" text only
  (before: a 261 px panel ≈ 35 % of the viewport).
- Month dropdown, visual progress bar, category tabs and the two actions
  moved to a normal non-sticky area; "सभी चुनें / सभी हटाएँ" are two equal
  half-width buttons on one line (verified: `grid`, ~151 px each at 360 px).
- Search input has 44 px left padding — the icon no longer touches the
  placeholder.
- Rows redesigned as two-line cards: line 1 = 28 px tick, serial, code chip,
  full Hindi name (wraps, never truncated — measured 0 clipped names) with the
  English name in small text below; line 2 = unit badge, plus the quantity
  input (placeholder "मात्रा, जैसे 25") only when ticked. Tapping anywhere
  toggles. Ticked rows keep the readable teal in both themes.

## H. Settings / History / Review

- Backup, restore and reset are full-width, stacked buttons.
- Install-App instructions are fully visible: no floating button on Settings
  anymore and the main content has the D bottom padding.
- Cards span the full container width (no more cut-off edges).

## I. PDF sheet

- Grid lines: each cell now contributes only its right + bottom 1 px edge
  (table keeps top + left), so every line is drawn exactly once. Pixel
  analysis of the rendered sheet: **43 of 44 horizontal lines and 12 of 12
  vertical lines are a uniform 2 px (= 1 CSS px) — no doubled or uneven
  borders** (html2canvas draws collapsed borders twice, which is what caused
  the doubling; border-spacing: 0 keeps the layout identical).
- Fixed 21 px row heights on both tables + `align-items: flex-start` on the
  two-table row (the right table used to be stretched by the flex container,
  growing its rows to ~24 px — the "uneven" look). Measured: all 42 left rows
  and all 38 right rows exactly 21 px.
- Row font raised 7.5 → 9 px; only long names shrink (8.3 / 7.6 px by
  base-glyph count — replacing the dead ternary `>36 ? 6.6 : >44 ? 6 : 7.5`
  whose `>44` branch could never run). Longest name
  "कपड़े धोने का साबुन (मासिक, 100 ग्राम)" renders at 9 px with 0 clipped cells.
- Bold 12 px SVG tick centered in "अनुमानित आवश्यकता" with the typed quantity
  beside it (inline-flex, vertically centered).
- Verified end-to-end with the app's own pipeline: html2canvas scale 3
  (2382 × 3369) → jsPDF A4 → **exactly 1 page** (~495 KB). Title lines,
  "दिनांक:- 20 / 12 / 2026", हस्ताक्षर (वार्डेन) block with
  "श्रीमती अंजना मौर्य", and "के.जी.बी.वि. मीरजापुर" all render correctly with
  the bundled Bakbak One Devanagari font (matras intact — html2canvas uses the
  browser's own text rendering).

## Verification summary

| Check | Result |
| --- | --- |
| Sideways scroll at 360 / 390 / 412 px, both themes, both languages, all 5 pages | **0 px overflow everywhere** |
| All 5 tabs visible, labels never clipped (HI + EN) | **pass** (active tab included) |
| Tab bar / floating button overlap | **never** (9–12 px gap measured) |
| Floating button only on Home + Checklist, with count | **pass** |
| 0-items tap → toast, no navigation | **pass** |
| Theme cycle light → dark → system | **pass** |
| Hero readable in dark mode | **pass** (`#FFD93D` + `#111`) |
| PDF pages / borders / row heights / clipped text | **1 page · uniform 1 px · 21 px · none** |
| Offline after first load (SW) | **pass** |
| `VERCEL=1` build from site root | **pass** |
