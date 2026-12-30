import { describe, expect, it } from 'vitest'
import { companyFilingsDataset } from '../data/companyFilings'
import { processCompanyFilings } from './processFilings'
import { buildDataQualityReport } from './dataQuality'
import type { DataQualityIssueKind } from './dataQuality'

function getReport() {
  const processed = processCompanyFilings(companyFilingsDataset)
  return {
    processed,
    report: buildDataQualityReport(processed),
  }
}

function getIssue(kind: DataQualityIssueKind) {
  return getReport().report.issues.find((issue) => issue.kind === kind)!
}

describe('buildDataQualityReport summary', () => {
  it('derives counts from processed data and keeps anomalies separate from explanation cards', () => {
    const { processed, report } = getReport()

    expect(report.summary).toEqual({
      rawFilingCount: 19,
      uniqueFilingCount: 18,
      duplicateRecordsRemoved: 1,
      duplicateGroupCount: 1,
      duplicateGroupIds: ['S1081'],
      missingFinancialYearCount: 1,
      missingFinancialYears: ['2020-21'],
      unverifiedRecordCount: 1,
      unverifiedFilingIds: ['S1239'],
      detectedAnomalyCount: 2,
      unitScaleWarningCount: 1,
      loanFilingDateConflictCount: 1,
      issueCardCount: 5,
    })

    expect(processed.anomalies).toHaveLength(2)
    expect(report.summary.detectedAnomalyCount).toBe(2)
    expect(report.summary.issueCardCount).toBe(5)
    expect(report.summary.detectedAnomalyCount).not.toBe(
      report.summary.issueCardCount,
    )

    const anomalyIssues = report.issues.filter(
      (issue) =>
        issue.kind === 'unit-scale' || issue.kind === 'loan-conflict',
    )
    expect(anomalyIssues).toHaveLength(
      report.summary.detectedAnomalyCount,
    )
  })

  it('represents all five expected explanation cards in a stable order', () => {
    const { report } = getReport()

    expect(report.issues.map((issue) => issue.kind)).toEqual([
      'duplicate',
      'missing-year',
      'revision',
      'unit-scale',
      'loan-conflict',
    ])
    expect(report.issues.map((issue) => issue.id)).toEqual([
      'duplicate-S1081',
      'missing-2020-21',
      'revision-2021-22',
      'unit-scale-S1239',
      'loan-conflict-S1102-S1190',
    ])
  })

  it('gives every card populated explanations and a status', () => {
    const { report } = getReport()

    for (const issue of report.issues) {
      expect(issue.title.length).toBeGreaterThan(0)
      expect(issue.status.length).toBeGreaterThan(0)
      expect(issue.sourceReports.length).toBeGreaterThan(0)
      expect(issue.whyUnusual.length).toBeGreaterThan(0)
      expect(issue.canConclude.length).toBeGreaterThan(0)
      expect(issue.cannotConclude.length).toBeGreaterThan(0)

      for (const line of [
        ...issue.sourceReports,
        ...issue.whyUnusual,
        ...issue.canConclude,
        ...issue.cannotConclude,
      ]) {
        expect(line.trim().length).toBeGreaterThan(0)
      }
    }
  })
})

describe('explanation cards', () => {
  it('explains S1081 as one exact duplicate while preserving the source JSON', () => {
    const issue = getIssue('duplicate')

    expect(issue.status).toBe('resolved')
    expect(issue.title).toBe('Duplicate record removed: S1081')
    expect(issue.filingIds).toEqual(['S1081'])
    expect(issue.financialYear).toBe('2018-19')
    expect(issue.sourceReports[0]).toBe(
      'Two source records share ID S1081, with date strings "29/10/2019" and "2019-10-29".',
    )
    expect(issue.sourceReports[1]).toContain('Accounts for FY 2018-19')
    expect(issue.sourceReports[1]).toContain(
      'revenue of 214.7 lakhs and profit of 18.2 lakhs',
    )
    expect(issue.canConclude.join(' ')).toContain(
      'original filings.json still contains both source records',
    )
    expect(issue.canConclude.join(' ')).toContain(
      'deduplication only affects the processed view',
    )
  })

  it('explains FY 2020-21 as missing without showing zero or estimated amounts', () => {
    const { processed, report } = getReport()
    const point = processed.financialYearSeries.find(
      (entry) => entry.financialYear === '2020-21',
    )!
    const issue = report.issues.find((entry) => entry.kind === 'missing-year')!

    expect(point.status).toBe('missing')
    expect(point.current).toBeNull()
    expect(point.reportedLakhs).toBeNull()
    expect(point.confirmedLakhs).toBeNull()
    expect(point.allFilings).toEqual([])

    expect(issue.status).toBe('missing')
    expect(issue.financialYear).toBe('2020-21')
    expect(issue.filingIds).toEqual([])
    expect(issue.sourceReports).toEqual([
      'No Accounts filing exists for FY 2020-21 in the source data.',
      'There is no revenue, profit, or filing ID recorded for this year. The financial-year series spans FY 2016-17 to FY 2024-25.',
    ])
    expect(issue.sourceReports.join(' ')).not.toMatch(
      /₹\s*0\b|\b0\s*lakhs?\b/i,
    )
    expect(issue.canConclude.join(' ')).toContain('not use a zero')
    expect(issue.cannotConclude.join(' ')).toContain(
      'Revenue and profit for this year cannot be treated as zero.',
    )
    expect(issue.cannotConclude.join(' ')).toContain(
      'cannot be estimated or interpolated',
    )
  })

  it('distinguishes original S1166 from revised S1171 for FY 2021-22', () => {
    const { processed } = getReport()
    const resolved = processed.resolvedAccounts.find(
      (entry) => entry.financialYear === '2021-22',
    )!
    const issue = getIssue('revision')

    expect(resolved.isRevised).toBe(true)
    expect(resolved.prior?.id).toBe('S1166')
    expect(resolved.current.id).toBe('S1171')
    expect(resolved.prior?.revenueLakhs).toBe(402.9)
    expect(resolved.prior?.profitLakhs).toBe(31.5)
    expect(resolved.current.revenueLakhs).toBe(412.9)
    expect(resolved.current.profitLakhs).toBe(29.8)

    expect(issue.status).toBe('informational')
    expect(issue.filingIds).toEqual(['S1166', 'S1171'])
    expect(issue.financialYear).toBe('2021-22')
    expect(issue.sourceReports).toEqual([
      'Original filing S1166, filed 27 Oct 2022, reports revenue ₹402.9 L and profit ₹31.5 L.',
      'Revised filing S1171, filed 15 Dec 2022, reports revenue ₹412.9 L and profit ₹29.8 L.',
    ])
    expect(issue.canConclude[0]).toContain(
      'S1171 is the later filing marked "Revised" and is used as the primary value for FY 2021-22',
    )
    expect(issue.canConclude.join(' ')).toContain(
      'alternatives for the same year and are never summed',
    )
    expect(issue.cannotConclude.join(' ')).toContain(
      'does not explain why the figures were revised',
    )
  })

  it('preserves S1239 as unverified with its original filed values and no correction', () => {
    const { processed } = getReport()
    const point = processed.financialYearSeries.find(
      (entry) => entry.financialYear === '2023-24',
    )!
    const issue = getIssue('unit-scale')

    expect(point.status).toBe('unverified')
    expect(point.current?.id).toBe('S1239')
    expect(point.reportedLakhs).toEqual({ revenue: 8.91, profit: 0.77 })
    expect(point.confirmedLakhs).toBeNull()
    expect(point.current?.revenueAsFiled).toBe(8.91)
    expect(point.current?.profitAsFiled).toBe(0.77)
    expect(point.current?.unit).toBe('lakhs')

    expect(issue.status).toBe('unverified')
    expect(issue.filingIds).toEqual(['S1239'])
    expect(issue.financialYear).toBe('2023-24')
    expect(issue.sourceReports[0]).toBe(
      'S1239 reports FY 2023-24 Accounts in "lakhs": revenue of 8.91 lakhs and profit of 0.77 lakhs.',
    )
    expect(issue.sourceReports[1]).toBe(
      'That revenue is below 10% of both nearest reported years: ₹638 L in FY 2022-23 (S1204) and ₹1,124.6 L in FY 2024-25 (S1266).',
    )
    expect(issue.canConclude.join(' ')).toContain(
      'The filed values (8.91 lakhs revenue and 0.77 lakhs profit) are preserved exactly as supplied.',
    )
    expect(issue.canConclude.join(' ')).toContain('excluded from confirmed charts')
    expect(issue.cannotConclude.join(' ')).toContain(
      'The correct unit or values cannot be assumed, so the figures are not multiplied by 100 or otherwise corrected.',
    )
    expect(issue.cannotConclude.join(' ')).toContain(
      'nor estimate what the values should have been',
    )
  })

  it('explains the S1102/S1190 conflict strictly as a filing-date issue', () => {
    const issue = getIssue('loan-conflict')

    expect(issue.status).toBe('unresolved')
    expect(issue.filingIds).toEqual(['S1102', 'S1190'])
    expect(issue.financialYear).toBeNull()
    expect(issue.sourceReports).toEqual([
      'Registration filing S1102 records a ₹1,20,00,000 loan from Sample Bank, filed 20 Jan 2020.',
      'Repayment filing S1190 records repayment of ₹1,20,00,000 to Sample Bank, filed 30 Jun 2019.',
    ])
    expect(issue.whyUnusual[0]).toBe(
      'The repayment filing (30 Jun 2019) is dated earlier than the registration filing (20 Jan 2020) for the same lender and amount.',
    )
    expect(issue.canConclude.join(' ')).toContain(
      'There is a filing-date conflict between S1102 and S1190.',
    )
    expect(issue.canConclude.join(' ')).toContain(
      'remain visible in the timeline, ordered by their filing dates',
    )
    expect(issue.cannotConclude).toEqual([
      'Filing dates alone do not establish when the loan was actually registered or repaid.',
      'We cannot say the repayment occurred before registration or infer the real transaction sequence from these filings.',
    ])
    expect(issue.cannotConclude.join(' ')).not.toMatch(
      /\bthe loan was repaid before it was registered\b/i,
    )
  })
})

describe('methodology', () => {
  it('explains all processing rules and the verification limits with derived examples', () => {
    const { report } = getReport()

    expect(report.methodology.map((item) => item.id)).toEqual([
      'unit-conversion',
      'deduplication',
      'revisions',
      'missing-years',
      'unverified-values',
      'chronology',
      'source-limits',
    ])

    const byId = new Map(report.methodology.map((item) => [item.id, item]))
    expect(byId.get('unit-conversion')?.description).toContain(
      '1 lakh = ₹1,00,000 and 1 crore = 100 lakhs',
    )
    expect(byId.get('unit-conversion')?.example).toBe(
      'Examples: S1014: 18,40,000 rupees revenue → ₹18.4 L · S1204: 6.38 crores revenue → ₹638 L.',
    )
    expect(byId.get('deduplication')?.example).toBe(
      'S1081: 1 duplicate record removed, reducing 19 source records to 18 unique filings.',
    )
    expect(byId.get('deduplication')?.description).toContain(
      'original filings.json is never modified',
    )
    expect(byId.get('revisions')?.example).toBe(
      'FY 2021-22: original S1166 (₹402.9 L revenue, ₹31.5 L profit) and revised S1171 (₹412.9 L revenue, ₹29.8 L profit); S1171 is primary.',
    )
    expect(byId.get('missing-years')?.example).toBe(
      'Missing year: FY 2020-21.',
    )
    expect(byId.get('unverified-values')?.example).toBe(
      'S1239 (FY 2023-24) remains unverified with filed values preserved: 8.91 lakhs revenue and 0.77 lakhs profit.',
    )
    expect(byId.get('chronology')?.example).toBe(
      'Timeline events run from 11 Jul 2016 (S1001) to 30 Oct 2025 (S1266).',
    )
    expect(byId.get('chronology')?.description).toContain(
      'parsed from ISO or DD/MM/YYYY source values',
    )
    expect(byId.get('source-limits')?.description).toContain(
      'supplied synthetic filings.json dataset',
    )
    expect(byId.get('source-limits')?.description).toContain(
      'does not independently verify company records',
    )
    expect(byId.get('source-limits')?.description).toContain(
      'does not correct filed figures',
    )
  })
})

describe('immutability', () => {
  it('builds the report without mutating the dataset or processed output', () => {
    const datasetSnapshot = structuredClone(companyFilingsDataset.filings)
    const processed = processCompanyFilings(companyFilingsDataset)
    const processedSnapshot = structuredClone(processed)

    buildDataQualityReport(processed)

    expect(companyFilingsDataset.filings).toEqual(datasetSnapshot)
    expect(processed).toEqual(processedSnapshot)
    expect(processed.rawFilings).toHaveLength(19)
    expect(
      processed.rawFilings.filter((filing) => filing.id === 'S1081'),
    ).toHaveLength(2)
    expect(processed.uniqueFilings).toHaveLength(18)
  })
})
