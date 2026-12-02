# 🥩 Dadtionary

Nik's dad collection, now with science. Add, rank, search and export dads. Maintained by the **Disciples of Meat**. Manjot is watching.

Fully static Next.js site (no backend) hosted on GitHub Pages.

## Features

- **Add a dad**: name, category (dad / daddy / sugar), sliders for hot, cool, father energy and rizz, with a live score and tier preview.
- **Search**: autocomplete by name or `#id`, category filter.
- **Two views**: Ranked (score, highest first) and Chronological (newest first).
- **Paginated list**: 50 per page, a table on desktop and cards on mobile.
- **Counter**: 9,676 legacy entries plus everything added on the site.
- **Export** the current filtered view as CSV, JSON or PDF (jsPDF), all in the browser.
- **Import JSON** to merge someone else's export into yours.
- **Certification Process**: vibe check (>6/10), dad test, approval by the Disciples, then entry.
- Dark mode (default) with a light toggle. Works on phones.

## Scoring

```
score = 0.3·hot + 0.3·cool + 0.2·father_energy + 0.2·rizz
tier  = S ≥ 8 · A ≥ 6 · B ≥ 4 · C otherwise
```

## Data

- `data/seed.json` holds the 10 seed dads (#9667–#9676, including #9675 *Hot Dad* and #9676 *Cool Dad*).
- New dads get ids from #9677 and are saved in the browser's `localStorage`. Past 10,000 entries, or if localStorage is full, storage switches to IndexedDB automatically.
- Each browser has its own copy. Use **Export JSON** and **Import JSON** to share between Disciples. To make dads permanent for everyone, add them to `data/seed.json` and push.

## Develop

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static export to ./out
```

## Deploy (GitHub Pages)

**Automatic:** pushing to `main` runs `.github/workflows/deploy.yml`, which builds with `NEXT_PUBLIC_BASE_PATH=/<repo-name>` and publishes `./out` to the `gh-pages` branch.

One-time setup: in the repo go to **Settings → Pages**, set Source to **Deploy from a branch**, and choose `gh-pages` / `(root)`.

**Manual:**

```bash
NEXT_PUBLIC_BASE_PATH=/Niks-Dadtionary npm run deploy
```

For a custom domain or a `<user>.github.io` repo, leave `NEXT_PUBLIC_BASE_PATH` empty.

## Layout

```
app/            layout.tsx, page.tsx, globals.css
components/     AddDadForm, SearchBar, DadList, ExportButtons, Counter,
                CertificationProcess, TierBadge, ThemeToggle
lib/            dads.ts (model, score, tier), storage.ts, export.ts, search.ts
data/seed.json  seed dads
```
