# FileSure Company Story Dashboard

A static React + TypeScript dashboard that turns the synthetic filing records in `filings.json` into a readable company story for **Tarangini Packaging Private Limited**.

> **Synthetic data notice:** The company, people, amounts, and filings in this project are fictional. Nothing here is a real company record, verified filing, or financial advice.

## Features

- Financial snapshot cards for the latest confirmed revenue, profit, financial year, and unique filing count.
- Revenue and Profit trend charts built with Recharts.
- Clear handling of missing years, revised filings, and unverified values.
- Company overview built from the incorporation filing and reporting coverage.
- Chronological timeline of all 18 unique filing events with search, filters, and expandable filing details.
- Data-quality overview, five structured explanation cards, and an interpretation methodology section.
- Download button for the original `filings.json` source dataset.
- Keyboard-friendly section navigation, skip link, and responsive layout.

## Tech stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Recharts
- Lucide React
- Vitest

## Requirements

- Node.js `^20.19.0` or `>=22.12.0` (required by Vite 8)
- npm

On Windows PowerShell in this project environment, `npm.ps1` may be blocked. Use `npm.cmd` instead of `npm`.

## Getting started

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite.

### Available scripts

| Command | Purpose |
|---|---|
| `npm.cmd run dev` | Start the Vite development server |
| `npm.cmd run typecheck` | Run `tsc --noEmit` |
| `npm.cmd run test` | Run the Vitest suite once |
| `npm.cmd run test:watch` | Run Vitest in watch mode |
| `npm.cmd run build` | Typecheck and build the production site to `dist/` |
| `npm.cmd run preview` | Preview the production build locally |

## Project structure

```text
filings.json                  Original synthetic dataset (never modified by the app)
index.html                    HTML entry point and page metadata
src/
  App.tsx                     Dashboard composition and section navigation
  components/
    charts/                   Revenue and Profit chart components
    dashboard/                Summary cards and company overview
    dataset/                  Original JSON download card
    layout/                   Header, disclaimer, and section navigation
    quality/                  Data-quality overview, cards, badges, methodology
    timeline/                 Timeline, filters, filing details, type badges
  data/companyFilings.ts      Read-only typed import of filings.json
  hooks/useCompanyFilings.ts  Memoized processing pipeline hook
  lib/                        Pure parsing, normalization, selectors, formatting, tests
  types/filings.ts            TypeScript types for raw and processed data
ai-chats/                     Verbatim OpenCode conversation export and provenance
docs/                         Demo script and manual submission checklist
vercel.json                   Vercel build configuration
```

## How the data flows

1. `filings.json` is imported read-only through `src/data/companyFilings.ts`.
2. `processCompanyFilings()` in `src/lib/processFilings.ts` runs the data pipeline:
   - parse ISO and `DD/MM/YYYY` filing dates
   - deduplicate identical records
   - normalize rupees, lakhs, and crores into lakhs
   - resolve original and revised Accounts filings
   - build the financial-year series, including missing and unverified years
   - detect unit-scale and loan filing-date anomalies
   - build the chronologically sorted company event list
3. Presentation selectors prepare display data:
   - `companySummary.ts` for headline cards and company overview
   - `chartData.ts` for Recharts rows
   - `timelineStory.ts` for timeline text, filtering, and search
   - `dataQuality.ts` for counts, explanation cards, and methodology
4. React components render the prepared data. They do not repeat parsing, conversion, or anomaly detection.

## Data integrity rules

- `filings.json` stays unchanged.
- All 19 source records remain in the downloaded source file.
- S1081 is shown once in processed results because its two records are exact duplicates with different date formats (`29/10/2019` and `2019-10-29`).
- FY 2020-21 has no Accounts filing and is shown as a gap, never as zero or an interpolated estimate.
- FY 2021-22 uses revised S1171 as the primary value while keeping original S1166 visible. The two are never added together.
- S1239 remains unverified with its filed values preserved (`8.91 lakhs` revenue, `0.77 lakhs` profit) and is excluded from confirmed figures, charts, and growth comparisons.
- The S1102/S1190 loan issue is described strictly as a filing-date conflict. Filing dates do not establish when the loan was actually registered or repaid.
- Director events S1130 and S1131 are independent chronological events on 2 December 2020 and are not attached to a financial year.

## JSON download

The **Download source JSON** button creates a browser download named `filings.json` from the raw text of the original file. It downloads the original source dataset, not processed or normalized output.

The downloaded file keeps all 19 source records, including both S1081 copies and the original unverified S1239 values. Downloading does not modify the original file.

## Data quality summary

For the current dataset:

- 19 source records reduce to 18 unique filings.
- 1 exact duplicate record is removed in the processed view (S1081).
- 1 financial year is missing (FY 2020-21).
- 1 financial record is unverified (S1239).
- 2 detected anomalies are reported by the pipeline.
- 5 explanation cards cover those anomalies plus the duplicate, missing year, and revision.

Detected anomalies and explanation cards are intentionally counted separately.

## AI conversation documentation

`ai-chats/` contains the verbatim export of the recorded OpenCode session used to build this project. The transcript is generated mechanically from OpenCode session data; it is not summarized or reconstructed. See [`ai-chats/README.md`](ai-chats/README.md) for provenance and instructions for other conversations.

The OpenCode transcript does not represent conversations held in other tools such as ChatGPT. Any additional conversations must be exported from those tools by the user.

## Demo and submission documentation

- [Demo script](docs/DEMO_SCRIPT.md) — 5–10 minute screen-and-camera walkthrough.
- [Submission checklist](docs/SUBMISSION_CHECKLIST.md) — completed implementation tasks and remaining manual steps.

## Deploying to Vercel

The repository includes `vercel.json` with the Vite framework, build command, and output directory:

- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: none required

### Option 1: Vercel dashboard

1. Push the project to a GitHub repository after reviewing tracked files.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Confirm the Vite framework preset, build command, and output directory.
4. Deploy a preview, verify the live site, then promote to production when approved.

### Option 2: Vercel CLI

```powershell
npm.cmd install -g vercel
vercel
```

Run `vercel --prod` only after the preview is approved. Local `.vercel` state is ignored by Git.

This project is a single-page static site without client-side routes, so no SPA rewrite rule is required.

## Limitations

- The dashboard reports only what is present in the supplied synthetic dataset.
- It does not independently verify company records, correct filed values, or invent missing data.
- Filing dates are not treated as confirmed event dates.
- The project does not include a backend or persistent storage.
