import type {
  DuplicateGroup,
  LoanFilingDateConflict,
  NormalizedAccountsFiling,
  ProcessedCompanyFilings,
  ResolvedAccountsYear,
  UnitScaleAnomaly,
} from '../types/filings'
import {
  formatDisplayDate,
  formatInr,
  formatLakhs,
  formatNumber,
} from './format'

export type DataQualityIssueKind =
  | 'duplicate'
  | 'missing-year'
  | 'revision'
  | 'unit-scale'
  | 'loan-conflict'

export type DataQualityIssueStatus =
  | 'resolved'
  | 'missing'
  | 'informational'
  | 'unverified'
  | 'unresolved'

export interface DataQualityIssueCard {
  id: string
  kind: DataQualityIssueKind
  status: DataQualityIssueStatus
  title: string
  filingIds: string[]
  financialYear: string | null
  sourceReports: string[]
  whyUnusual: string[]
  canConclude: string[]
  cannotConclude: string[]
}

export interface DataQualitySummary {
  rawFilingCount: number
  uniqueFilingCount: number
  duplicateRecordsRemoved: number
  duplicateGroupCount: number
  duplicateGroupIds: string[]
  missingFinancialYearCount: number
  missingFinancialYears: string[]
  unverifiedRecordCount: number
  unverifiedFilingIds: string[]
  /** Detected anomalies only: unit-scale warnings and loan filing-date conflicts. */
  detectedAnomalyCount: number
  unitScaleWarningCount: number
  loanFilingDateConflictCount: number
  /** All explanation cards, including duplicates, missing years, and revisions. */
  issueCardCount: number
}

export type DataQualityMethodologyId =
  | 'unit-conversion'
  | 'deduplication'
  | 'revisions'
  | 'missing-years'
  | 'unverified-values'
  | 'chronology'
  | 'source-limits'

export interface DataQualityMethodologyItem {
  id: DataQualityMethodologyId
  title: string
  description: string
  example?: string
}

export interface DataQualityReport {
  summary: DataQualitySummary
  issues: DataQualityIssueCard[]
  methodology: DataQualityMethodologyItem[]
}

function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return count === 1 ? singular : plural
}

function formatFilingContext(filing: DuplicateGroup['records'][number]): string {
  return filing.financial_year
    ? `${filing.form} for FY ${filing.financial_year}`
    : filing.form
}

function buildDuplicateIssues(
  processed: ProcessedCompanyFilings,
): DataQualityIssueCard[] {
  return processed.duplicateGroups
    .filter((group) => group.kind === 'exact')
    .map((group) => {
      const first = group.records[0]
      const quotedDates = group.records
        .map((record) => `"${record.filed}"`)
        .join(' and ')
      const context = formatFilingContext(first)
      const values =
        first.form === 'Accounts'
          ? ` Both report revenue of ${formatNumber(first.revenue)} ${first.unit} and profit of ${formatNumber(first.profit)} ${first.unit}.`
          : ''

      return {
        id: `duplicate-${group.id}`,
        kind: 'duplicate',
        status: 'resolved',
        title: `Duplicate record removed: ${group.id}`,
        filingIds: [group.id],
        financialYear: first.financial_year,
        sourceReports: [
          `Two source records share ID ${group.id}, with date strings ${quotedDates}.`,
          `After date normalization, both records describe the same ${context}.${values}`,
        ],
        whyUnusual: [
          'The same filing appears twice in the source data using different date formats.',
          'Without normalization and deduplication, the filing could be counted twice in totals and shown twice in the timeline.',
        ],
        canConclude: [
          `Both records describe the same ${context}; they are not separate filings.`,
          `The processed dataset keeps one record for ${group.id}, so counts and the timeline include it once.`,
          'The original filings.json still contains both source records; deduplication only affects the processed view.',
        ],
        cannotConclude: [
          'The second copy cannot be treated as an additional filing, a revision, or a later event.',
          'Nothing about the underlying filing can be verified beyond the supplied synthetic data.',
        ],
      }
    })
}

function buildMissingYearIssues(
  processed: ProcessedCompanyFilings,
): DataQualityIssueCard[] {
  const series = processed.financialYearSeries
  const firstYear = series[0]?.financialYear
  const lastYear = series.at(-1)?.financialYear

  return series
    .filter((point) => point.status === 'missing')
    .map((point) => {
      const year = point.financialYear
      const range =
        firstYear && lastYear
          ? ` The financial-year series spans FY ${firstYear} to FY ${lastYear}.`
          : ''

      return {
        id: `missing-${year}`,
        kind: 'missing-year',
        status: 'missing',
        title: `Missing Accounts filing: FY ${year}`,
        filingIds: [],
        financialYear: year,
        sourceReports: [
          `No Accounts filing exists for FY ${year} in the source data.`,
          `There is no revenue, profit, or filing ID recorded for this year.${range}`,
        ],
        whyUnusual: [
          `FY ${year} is a gap in the annual Accounts series between the surrounding financial years.`,
          'A missing year breaks year-on-year comparisons around it because there are no filed values to compare.',
        ],
        canConclude: [
          `No revenue or profit can be reported for FY ${year} from the supplied dataset.`,
          'Charts show this year as a gap, and calculations do not use a zero or an estimated value.',
        ],
        cannotConclude: [
          'Revenue and profit for this year cannot be treated as zero.',
          'The values cannot be estimated or interpolated from neighbouring years.',
          'The absence of a filing does not establish that there was no business activity during the year.',
        ],
      }
    })
}

function buildRevisionIssues(
  processed: ProcessedCompanyFilings,
): DataQualityIssueCard[] {
  return processed.resolvedAccounts
    .filter(
      (
        entry,
      ): entry is ResolvedAccountsYear & {
        prior: NormalizedAccountsFiling
      } => entry.isRevised && entry.prior !== null,
    )
    .map((entry) => {
      const original = entry.prior
      const revised = entry.current
      const originalValues = `revenue ${formatLakhs(original.revenueLakhs)} and profit ${formatLakhs(original.profitLakhs)}`
      const revisedValues = `revenue ${formatLakhs(revised.revenueLakhs)} and profit ${formatLakhs(revised.profitLakhs)}`

      return {
        id: `revision-${entry.financialYear}`,
        kind: 'revision',
        status: 'informational',
        title: `Revised Accounts filing: FY ${entry.financialYear}`,
        filingIds: [original.id, revised.id],
        financialYear: entry.financialYear,
        sourceReports: [
          `Original filing ${original.id}, filed ${formatDisplayDate(original.canonicalFiledDate)}, reports ${originalValues}.`,
          `Revised filing ${revised.id}, filed ${formatDisplayDate(revised.canonicalFiledDate)}, reports ${revisedValues}.`,
        ],
        whyUnusual: [
          `Two Accounts filings exist for FY ${entry.financialYear} with different revenue and profit figures.`,
          'Using both records, or adding them together, would misstate the year.',
        ],
        canConclude: [
          `${revised.id} is the later filing marked "Revised" and is used as the primary value for FY ${entry.financialYear}: ${revisedValues}.`,
          `${original.id} remains preserved as the original filing. The two records are alternatives for the same year and are never summed.`,
        ],
        cannotConclude: [
          'The dataset does not explain why the figures were revised.',
          'The dashboard does not independently verify either filing, and the two filings cannot be treated as separate years or combined totals.',
        ],
      }
    })
}

function buildUnitScaleIssues(
  processed: ProcessedCompanyFilings,
): DataQualityIssueCard[] {
  const pointByYear = new Map(
    processed.financialYearSeries.map((point) => [
      point.financialYear,
      point,
    ]),
  )

  return processed.anomalies
    .filter(
      (anomaly): anomaly is UnitScaleAnomaly =>
        anomaly.code === 'UNIT_SCALE_SUSPECTED',
    )
    .map((anomaly) => {
      const point = pointByYear.get(anomaly.financialYear)
      const current = point?.current ?? null
      const unit = current?.unit ?? 'lakhs'
      const revenue = current?.revenueAsFiled ?? anomaly.filedRevenueLakhs
      const profit = current?.profitAsFiled ?? null
      const filingId = anomaly.filingIds.join(', ')
      const profitText =
        profit !== null
          ? ` and profit of ${formatNumber(profit)} ${unit}`
          : ''
      const preservedProfit =
        profit !== null
          ? ` and ${formatNumber(profit)} ${unit} profit`
          : ''

      return {
        id: `unit-scale-${anomaly.filingIds.join('-')}`,
        kind: 'unit-scale',
        status: 'unverified',
        title: `Unverified unit-scale values: ${filingId}`,
        filingIds: [...anomaly.filingIds],
        financialYear: anomaly.financialYear,
        sourceReports: [
          `${filingId} reports FY ${anomaly.financialYear} Accounts in "${unit}": revenue of ${formatNumber(revenue)} ${unit}${profitText}.`,
          `That revenue is below 10% of both nearest reported years: ${formatLakhs(anomaly.previous.revenueLakhs)} in FY ${anomaly.previous.financialYear} (${anomaly.previous.id}) and ${formatLakhs(anomaly.next.revenueLakhs)} in FY ${anomaly.next.financialYear} (${anomaly.next.id}).`,
        ],
        whyUnusual: [
          `The unit is "${unit}", but the reported revenue is less than 10% of both adjacent reported years.`,
          'That scale is unusual for a normal annual change and may indicate a unit or data-entry problem; the supplied data does not establish the cause.',
        ],
        canConclude: [
          `${filingId} is flagged with a unit-scale warning and FY ${anomaly.financialYear} is marked unverified.`,
          `The filed values (${formatNumber(revenue)} ${unit} revenue${preservedProfit}) are preserved exactly as supplied.`,
          `FY ${anomaly.financialYear} is excluded from confirmed charts, headline metrics, and growth comparisons.`,
        ],
        cannotConclude: [
          'The correct unit or values cannot be assumed, so the figures are not multiplied by 100 or otherwise corrected.',
          `We cannot conclude that FY ${anomaly.financialYear} revenue was genuinely this low, nor estimate what the values should have been.`,
        ],
      }
    })
}

function buildLoanConflictIssues(
  processed: ProcessedCompanyFilings,
): DataQualityIssueCard[] {
  return processed.anomalies
    .filter(
      (anomaly): anomaly is LoanFilingDateConflict =>
        anomaly.code === 'LOAN_FILING_DATE_CONFLICT',
    )
    .map((anomaly) => {
      const registeredDate = formatDisplayDate(anomaly.registeredFiledDate)
      const repaidDate = formatDisplayDate(anomaly.repaidFiledDate)

      return {
        id: `loan-conflict-${anomaly.registeredFilingId}-${anomaly.repaidFilingId}`,
        kind: 'loan-conflict',
        status: 'unresolved',
        title: `Loan filing-date conflict: ${anomaly.registeredFilingId} and ${anomaly.repaidFilingId}`,
        filingIds: [...anomaly.filingIds],
        financialYear: null,
        sourceReports: [
          `Registration filing ${anomaly.registeredFilingId} records a ${formatInr(anomaly.amountInr)} loan from ${anomaly.lender}, filed ${registeredDate}.`,
          `Repayment filing ${anomaly.repaidFilingId} records repayment of ${formatInr(anomaly.amountInr)} to ${anomaly.lender}, filed ${repaidDate}.`,
        ],
        whyUnusual: [
          `The repayment filing (${repaidDate}) is dated earlier than the registration filing (${registeredDate}) for the same lender and amount.`,
          'That filing order appears inconsistent with the expected loan sequence.',
        ],
        canConclude: [
          `There is a filing-date conflict between ${anomaly.registeredFilingId} and ${anomaly.repaidFilingId}.`,
          'Both records exist for the same lender and amount and remain visible in the timeline, ordered by their filing dates.',
        ],
        cannotConclude: [
          'Filing dates alone do not establish when the loan was actually registered or repaid.',
          'We cannot say the repayment occurred before registration or infer the real transaction sequence from these filings.',
        ],
      }
    })
}

function buildSummary(
  processed: ProcessedCompanyFilings,
  issues: DataQualityIssueCard[],
): DataQualitySummary {
  const exactDuplicateGroups = processed.duplicateGroups.filter(
    (group) => group.kind === 'exact',
  )
  const duplicateGroupIds = exactDuplicateGroups.map((group) => group.id)
  const duplicateRecordsRemoved = exactDuplicateGroups.reduce(
    (total, group) =>
      total + (group.records.length - group.keptInUnique.length),
    0,
  )

  const missingFinancialYears = processed.financialYearSeries
    .filter((point) => point.status === 'missing')
    .map((point) => point.financialYear)

  const unverifiedFilingIds: string[] = []
  for (const point of processed.financialYearSeries) {
    if (point.status === 'unverified' && point.current) {
      unverifiedFilingIds.push(point.current.id)
    }
  }

  const unitScaleWarningCount = processed.anomalies.filter(
    (anomaly) => anomaly.code === 'UNIT_SCALE_SUSPECTED',
  ).length
  const loanFilingDateConflictCount = processed.anomalies.filter(
    (anomaly) => anomaly.code === 'LOAN_FILING_DATE_CONFLICT',
  ).length

  return {
    rawFilingCount: processed.rawFilings.length,
    uniqueFilingCount: processed.uniqueFilings.length,
    duplicateRecordsRemoved,
    duplicateGroupCount: exactDuplicateGroups.length,
    duplicateGroupIds,
    missingFinancialYearCount: missingFinancialYears.length,
    missingFinancialYears,
    unverifiedRecordCount: unverifiedFilingIds.length,
    unverifiedFilingIds,
    detectedAnomalyCount: processed.anomalies.length,
    unitScaleWarningCount,
    loanFilingDateConflictCount,
    issueCardCount: issues.length,
  }
}

function buildConversionExample(
  processed: ProcessedCompanyFilings,
): string | undefined {
  const examples = (['rupees', 'crores'] as const)
    .map((unit) =>
      processed.normalizedAccounts.find((account) => account.unit === unit),
    )
    .filter(
      (account): account is NormalizedAccountsFiling => account !== undefined,
    )
    .map(
      (account) =>
        `${account.id}: ${formatNumber(account.revenueAsFiled)} ${account.unit} revenue → ${formatLakhs(account.revenueLakhs)}`,
    )

  return examples.length > 0 ? examples.join(' · ') : undefined
}

function buildRevisionExample(processed: ProcessedCompanyFilings): string {
  const revised = processed.resolvedAccounts.filter(
    (
      entry,
    ): entry is ResolvedAccountsYear & {
      prior: NormalizedAccountsFiling
    } => entry.isRevised && entry.prior !== null,
  )

  if (revised.length === 0) return 'No revised Accounts years were detected.'

  return revised
    .map(
      (entry) =>
        `FY ${entry.financialYear}: original ${entry.prior.id} (${formatLakhs(entry.prior.revenueLakhs)} revenue, ${formatLakhs(entry.prior.profitLakhs)} profit) and revised ${entry.current.id} (${formatLakhs(entry.current.revenueLakhs)} revenue, ${formatLakhs(entry.current.profitLakhs)} profit); ${entry.current.id} is primary.`,
    )
    .join(' · ')
}

function buildUnverifiedExample(processed: ProcessedCompanyFilings): string {
  const examples: string[] = []

  for (const point of processed.financialYearSeries) {
    if (point.status !== 'unverified' || !point.current) continue
    const current = point.current
    examples.push(
      `${current.id} (FY ${point.financialYear}) remains unverified with filed values preserved: ${formatNumber(current.revenueAsFiled)} ${current.unit} revenue and ${formatNumber(current.profitAsFiled)} ${current.unit} profit.`,
    )
  }

  return examples.length > 0
    ? examples.join(' · ')
    : 'No unverified financial records were detected.'
}

function buildChronologyExample(
  processed: ProcessedCompanyFilings,
): string | undefined {
  const firstEvent = processed.timeline[0]
  const lastEvent = processed.timeline.at(-1)

  if (!firstEvent || !lastEvent) return undefined

  return `Timeline events run from ${formatDisplayDate(firstEvent.filedDate)} (${firstEvent.id}) to ${formatDisplayDate(lastEvent.filedDate)} (${lastEvent.id}).`
}

function buildMethodology(
  processed: ProcessedCompanyFilings,
  summary: DataQualitySummary,
): DataQualityMethodologyItem[] {
  const conversionExample = buildConversionExample(processed)
  const chronologyExample = buildChronologyExample(processed)
  const duplicateExample =
    summary.duplicateGroupIds.length > 0
      ? `${summary.duplicateGroupIds.join(', ')}: ${summary.duplicateRecordsRemoved} duplicate ${pluralize(summary.duplicateRecordsRemoved, 'record')} removed, reducing ${summary.rawFilingCount} source records to ${summary.uniqueFilingCount} unique filings.`
      : `${summary.uniqueFilingCount} unique filings processed from ${summary.rawFilingCount} source records.`
  const missingExample =
    summary.missingFinancialYears.length > 0
      ? `Missing ${pluralize(summary.missingFinancialYears.length, 'year')}: ${summary.missingFinancialYears.map((year) => `FY ${year}`).join(', ')}.`
      : 'No missing financial years in the series.'

  return [
    {
      id: 'unit-conversion',
      title: 'Conversion to a common unit',
      description:
        'Accounts values are converted to a common internal unit of lakhs before comparison: 1 lakh = ₹1,00,000 and 1 crore = 100 lakhs. Original filed values and units remain visible in filing details.',
      example: conversionExample
        ? `Examples: ${conversionExample}.`
        : undefined,
    },
    {
      id: 'deduplication',
      title: 'Duplicate detection and removal',
      description:
        'Records sharing an ID are compared after normalizing their dates. Exact duplicates collapse to one processed record; conflicting records sharing an ID are kept rather than silently discarded. The original filings.json is never modified.',
      example: duplicateExample,
    },
    {
      id: 'revisions',
      title: 'Revised Accounts filings',
      description:
        'When two Accounts filings exist for the same financial year and a later one is marked "Revised", the revised filing becomes the primary value. The original filing stays visible, and the two values are never added together.',
      example: buildRevisionExample(processed),
    },
    {
      id: 'missing-years',
      title: 'Missing financial years',
      description:
        'A slot is created for every financial year between the earliest and latest Accounts filing. A year with no Accounts filing stays empty and is shown as a gap, never as zero or an interpolated estimate.',
      example: missingExample,
    },
    {
      id: 'unverified-values',
      title: 'Unverified financial values',
      description:
        'Values flagged by data-quality checks are kept as reported but marked unverified. Confirmed amounts for those years become null so charts, headline figures, and comparisons exclude them; no unit or value is silently corrected.',
      example: buildUnverifiedExample(processed),
    },
    {
      id: 'chronology',
      title: 'Chronological filing order',
      description:
        'Timeline events are sorted by canonical filing date (ISO YYYY-MM-DD, parsed from ISO or DD/MM/YYYY source values), then by filing ID for same-day ties. Filing dates show when a record was filed, not necessarily when the underlying event happened.',
      example: chronologyExample,
    },
    {
      id: 'source-limits',
      title: 'Source and verification limits',
      description:
        'This dashboard reports what is present in the supplied synthetic filings.json dataset. It does not independently verify company records, does not correct filed figures, and does not invent missing values. All company details and figures are fictional.',
    },
  ]
}

/**
 * Builds the Phase 6 data-quality report from the already processed pipeline.
 * It does not parse dates, convert units, deduplicate, or detect anomalies; it
 * only reads processed results and formats explanations for display.
 */
export function buildDataQualityReport(
  processed: ProcessedCompanyFilings,
): DataQualityReport {
  const issues: DataQualityIssueCard[] = [
    ...buildDuplicateIssues(processed),
    ...buildMissingYearIssues(processed),
    ...buildRevisionIssues(processed),
    ...buildUnitScaleIssues(processed),
    ...buildLoanConflictIssues(processed),
  ]
  const summary = buildSummary(processed, issues)
  const methodology = buildMethodology(processed, summary)

  return { summary, issues, methodology }
}
