# FileSure Company Story — 5–10 minute demo plan

This script is a guide for recording a screen-and-camera demonstration of the
dashboard. Aim for **8–9 minutes** so there is room to stay inside the 5–10
minute window.

## Before recording

- Start the app locally with `npm.cmd run dev` or run `npm.cmd run preview`
  after `npm.cmd run build`.
- Use a desktop-width browser window for the main walkthrough. Keep the
  browser zoom at 100%.
- Have a short mobile-width check ready if you want to mention responsiveness.
- Close unrelated tabs and notifications.
- Check microphone and camera framing.
- Keep this script beside the screen or on a second display; do not read it
  word for word.

## Opening — 0:00–0:45

**On screen:** Dashboard header, fictional-data disclaimer, and section
navigation.

**Say:**

- “This is the FileSure Company Story Dashboard for Tarangini Packaging
  Private Limited.”
- “The company and every figure are fictional. This is a demonstration of how
  filing data can be turned into an understandable company story.”
- “The dashboard combines a financial snapshot, trend charts, a chronological
  timeline, and a data-quality section.”

**Point out:** The sticky header, fictional-dataset badge, and “On this page”
navigation.

## Financial snapshot and company overview — 0:45–1:45

**On screen:** Scroll to **Financial snapshot**.

**Say:**

- “The headline cards use confirmed Accounts filings only.”
- “The latest confirmed year is FY 2024-25, with revenue of about ₹11.246
  crore and profit of about ₹1.023 crore from filing S1266.”
- “The dataset contains 19 source records, which reduce to 18 unique filings
  after one exact duplicate is removed.”
- “Unverified and missing years are deliberately excluded from these headline
  metrics.”

**On screen:** Scroll to **Company overview**.

**Say:**

- “The overview shows the incorporation details: incorporated on 11 July
  2016, with initial capital of ₹1,00,000 and two directors at incorporation,
  Meera Joshi and Arvind Rao.”
- “The reporting window covers FY 2016-17 to FY 2024-25, with 8 years of
  Accounts filings, 7 confirmed years, 1 unverified year, and 1 missing year.”

## Financial trends — 1:45–3:45

**On screen:** **Financial trends** section, both charts.

**Say:**

- “The charts convert every Accounts filing into a common internal unit of
  lakhs before plotting. Original filed units remain available in the filing
  details.”
- “The confirmed line shows the longer-term revenue increase from ₹18.4 lakh
  in FY 2016-17 to ₹1,124.6 lakh in FY 2024-25, with a loss year in FY
  2019-20.”
- “The charts do not connect confirmed data through gaps or unverified years.”

**Interact:**

1. Hover a confirmed revenue point and point out the financial year, amount,
   filing ID, and data status.
2. Point to **FY 2020-21**, which is a gap because no Accounts filing exists.
   It is not zero and is not estimated.
3. Point to **FY 2023-24 / S1239**. Explain it is kept as an amber reported
   marker with its original filed values (`8.91` lakhs revenue and `0.77` lakhs
   profit), marked unverified, and excluded from the confirmed line and growth.
4. Hover **FY 2021-22** and show that revised **S1171** is the primary value
   while original **S1166** is available in the tooltip.

**Say:** “These choices prevent a viewer from mistaking missing or questionable
figures for confirmed performance.”

## Company timeline and interactions — 3:45–5:45

**On screen:** **Company timeline** section.

**Say:**

- “The timeline turns all 18 unique filing events into a chronological company
  story, sorted by parsed filing date.”
- “Filing dates show when a record was filed, not necessarily when the
  underlying event happened.”

**Interact:**

1. Expand an Accounts event and show the filing details, original unit, and
   revision or warning indicators.
2. Use the **Financial year** filter, for example FY 2021-22, to show both
   S1166 and S1171.
3. Use the **Filing type** filter, for example Director changes, and note that
   events without a financial year are handled correctly.
4. Search for `S1081` or `S1190` to demonstrate search.
5. Reset the filters.
6. Point out **S1081** appears only once even though it appears twice in the
   raw source.
7. Find **S1102 / S1190** and explain the warning is a filing-date conflict:
   the repayment filing is dated before the registration filing for the same
   lender and amount, but the dashboard does not claim repayment actually
   happened first.
8. Find **2 December 2020** to show S1130 and S1131 as independent director
   events with no financial year attached.

**Say:** “The timeline keeps facts separate from interpretation and never
invents missing details or causal claims.”

## Data quality — 5:45–7:45

**On screen:** **Data quality** section.

**Say:**

- “The overview separates 18 unique filings, 1 duplicate removed, 1 missing
  year, 1 unverified record, and 2 detected anomalies.”
- “There are five explanation cards, but only two are detected anomalies. The
  other cards explain the duplicate, the missing year, and the revision.”
- “Each card separates what the source reports, why it is unusual, what can be
  concluded, and what cannot be concluded.”

**Interact:** Scroll through the five cards:

1. **S1081 duplicate** — two records with different date formats, one kept in
   processed results, source JSON unchanged.
2. **FY 2020-21 missing** — no Accounts filing; no zero or estimate.
3. **FY 2021-22 revision** — original S1166 versus revised S1171; S1171 is
   primary and they are never summed.
4. **S1239 unverified unit scale** — original values preserved; no silent
   correction.
5. **S1102/S1190 loan conflict** — filing-date conflict only; the card does
   not claim the actual repayment happened before registration.

**Point out:** The **How the data is interpreted** methodology cards,
especially unit conversion, missing-year handling, and the source/verification
limit.

## JSON download and close — 7:45–8:45

**On screen:** Scroll to **Original source dataset**.

**Say:**

- “The download button provides the original supplied `filings.json`
  unchanged, not the processed dashboard output.”
- “It keeps all 19 source records, including both S1081 copies and S1239’s
  original filed values.”
- “The download is a copy; the original file in the project is never modified.”

Click **Download source JSON** and briefly show the downloaded file if the
browser allows it.

**Close:**

- “To summarize: the dashboard turns synthetic filings into a clear financial
  story, timeline, and transparent data-quality explanation.”
- “It preserves missing and questionable data instead of hiding it, and it is
  explicit about what the dataset can and cannot establish.”
- “Thank you.”

## Camera and delivery tips

- Show your face at the opening and closing, and keep a small camera overlay or
  cut back briefly between sections if you are comfortable doing so.
- Speak at a steady pace and pause briefly after each major section.
- Keep the mouse near the element you are describing.
- Do not call the synthetic figures real, do not call S1239 confirmed, and do
  not say the loan was actually repaid before it was registered.
- If you run short on time, spend less time reading methodology cards and more
  time showing chart gaps, timeline filters, and the five quality cards.
- If you run long, skip the mobile resize check and the optional downloaded
  file preview.

## Scope reminder

The demo should cover:

- Dashboard and company context
- Financial snapshot and overview
- Revenue and Profit charts
- Timeline and important interactions
- Data-quality overview, explanation cards, and methodology
- JSON download and integrity limitation
