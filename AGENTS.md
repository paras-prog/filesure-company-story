# AGENTS.md

FileSure Company Story Dashboard: a static React + TypeScript + Vite SPA visualizing the synthetic company filings in `filings.json`.

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — typecheck then production build to `dist/`
- `npm run typecheck` — `tsc --noEmit`
- `npm run test` — Vitest single run (`npm run test:watch` for watch mode)
- `npm run preview` — preview the production build
- In PowerShell on this machine `npm.ps1` is blocked; use `npm.cmd`.

## Stack and config

- React 19, TypeScript 7, Vite 8, Tailwind CSS v4 via `@tailwindcss/vite` (no `tailwind.config.js`; `src/index.css` imports Tailwind), Recharts 3, Lucide React, Vitest 5.
- `vite.config.ts` holds both Vite plugins and the Vitest `test` config; `tsconfig.json` includes `src` and `vite.config.ts`.

## Data layer (Phase 2)

- `src/types/filings.ts` — raw filing unions plus normalized, series, anomaly, and timeline types.
- `src/data/companyFilings.ts` — read-only typed import of root `filings.json`.
- `src/lib/parseDate.ts`, `units.ts`, `duplicates.ts`, `accounts.ts`, `anomalies.ts`, `timeline.ts` — small pure modules.
- `src/lib/processFilings.ts` — `processCompanyFilings(dataset)` orchestrates the pipeline; UI code should consume its result, not re-implement parsing.
- Financial series: `reportedLakhs` keeps a record’s values even when unverified; `confirmedLakhs` is `null` for missing/unverified years and is the only field for charts and growth calculations.
- Tests live beside modules as `src/lib/*.test.ts`.

## Data rules (from approved analysis)

- `filings.json` at the project root is the raw dataset and must stay byte-for-byte unchanged. All parsing, normalization, deduplication, unit conversion, revision handling, and anomaly detection belong in the app processing layer.
- All data is synthetic; never present it as real filings.
- Only `form: "Accounts"` records have `unit`/`revenue`/`profit`; `unit` varies per record (`rupees`, `lakhs`, `crores`) and must be normalized before comparison.
- `S1081` is listed twice with mixed date formats (`29/10/2019` DD/MM/YYYY vs ISO `2019-10-29`); canonicalize dates, dedupe by `id`, display once.
- FY 2021-22 has S1166 (original) and S1171 (later, `"note": "Revised"`); use S1171 for headline figures, keep both visible, never sum them.
- No Accounts filing exists for FY 2020-21; show a gap, never zero or interpolated.
- S1239 (FY 2023-24) is labeled `lakhs` but its values are ~100x below adjacent years: preserve original values, show as unverified/unit-anomaly, and exclude it from confirmed growth calculations.
- Loan S1190 (repaid, filed 2019-06-30) has a filing date before S1102 (registered, filed 2020-01-20) for the same lender/amount: describe strictly as a filing-date conflict; do not claim the repayment actually happened first.
- Director events S1130/S1131 (both filed 2020-12-02) are independent chronological events and must not be attached to FY 2019-20.
- Sort timeline by parsed `filed` date, not array order or `id`; event filings legitimately have `financial_year: null`.

## UI layers

- Phase 3 dashboard: `src/lib/companySummary.ts`, `src/components/dashboard/*`, `src/components/layout/*`.
- Phase 4 charts: `src/lib/chartData.ts` prepares Recharts rows from `financialYearSeries`; `src/components/charts/*` renders Revenue and Profit trends. Missing years stay `null`; unverified S1239 values use a separate series; revised S1171 is primary with S1166 in the tooltip. Chart components do no financial calculations.
- Phase 5 timeline: `src/lib/timelineStory.ts` turns the processed `CompanyEvent[]` into presentation views (plain-English summaries, detail facts, warnings, search text) and provides `filterTimelineEvents`, `getTimelineFilterOptions`, `hasActiveTimelineFilters`, and `getTimelineEmptyState`. `src/components/timeline/*` holds `CompanyTimeline` (filter/expand state), `TimelineFilters`, `TimelineItem`, `FilingDetail`, and `FilingTypeBadge`. Timeline components render prepared views only; filtering logic stays in the lib module.
- Timeline facts are read from the validated filing unions and processed anomalies; filing dates are labelled as filing dates and are never presented as confirmed event dates.
- Phase 6 data quality: `src/lib/dataQuality.ts` builds a report from `ProcessedCompanyFilings` only (no re-parsing, conversion, deduplication, or anomaly detection). `src/components/quality/*` renders the summary overview, five structured explanation cards, status badges, and methodology. `summary.detectedAnomalyCount` counts only `processed.anomalies` (2 in the current dataset); `summary.issueCardCount` counts all explanation cards (5) and the two must stay distinct in UI copy and tests. Filed values are preserved exactly; S1239 as-filed values use `formatNumber` rather than rounded lakh formatting.
- Phase 7 final delivery: `src/lib/sourceDatasetDownload.ts` imports `filings.json?raw` and returns the unchanged original source text for the browser download; do not replace it with `JSON.stringify(processed)` or normalized output. `SectionNav` and the skip link target section wrappers in `App.tsx`; keep `scroll-mt-*` offsets with the sticky header. `README.md`, `vercel.json`, `docs/DEMO_SCRIPT.md`, `docs/SUBMISSION_CHECKLIST.md`, and `ai-chats/` are submission artifacts. GitHub publication, Vercel deployment, and transcript privacy review are manual steps and require explicit user approval; never commit generated/build files or secrets.
