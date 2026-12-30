import type {
  AccountsFiling,
  FinancialYearPoint,
  NormalizedAccountsFiling,
  ResolvedAccountsYear,
} from '../types/filings'
import { parseFilingDate } from './parseDate'
import { toLakhs } from './units'

const FINANCIAL_YEAR_PATTERN = /^(\d{4})-(\d{2})$/

export function isMarkedRevised(filing: AccountsFiling): boolean {
  return filing.note?.trim().toLowerCase() === 'revised'
}

export function financialYearStart(financialYear: string): number {
  const match = FINANCIAL_YEAR_PATTERN.exec(financialYear)
  if (!match) {
    throw new Error(`Invalid financial year label: "${financialYear}"`)
  }

  const startYear = Number(match[1])
  const expectedSuffix = String((startYear + 1) % 100).padStart(2, '0')

  if (match[2] !== expectedSuffix) {
    throw new Error(
      `Financial year "${financialYear}" must span consecutive years`,
    )
  }

  return startYear
}

export function formatFinancialYear(startYear: number): string {
  const suffix = String((startYear + 1) % 100).padStart(2, '0')
  return `${startYear}-${suffix}`
}

export function compareFinancialYears(left: string, right: string): number {
  return financialYearStart(left) - financialYearStart(right)
}

export function listFinancialYears(
  startYear: number,
  endYear: number,
): string[] {
  if (endYear < startYear) return []

  const years: string[] = []
  for (let year = startYear; year <= endYear; year += 1) {
    years.push(formatFinancialYear(year))
  }
  return years
}

export function normalizeAccountsFiling(
  raw: AccountsFiling,
): NormalizedAccountsFiling {
  return {
    raw,
    id: raw.id,
    canonicalFiledDate: parseFilingDate(raw.filed),
    financialYear: raw.financial_year,
    unit: raw.unit,
    revenueAsFiled: raw.revenue,
    profitAsFiled: raw.profit,
    revenueLakhs: toLakhs(raw.revenue, raw.unit),
    profitLakhs: toLakhs(raw.profit, raw.unit),
    isMarkedRevised: isMarkedRevised(raw),
  }
}

export function normalizeAccountsFilings(
  filings: AccountsFiling[],
): NormalizedAccountsFiling[] {
  return filings
    .map(normalizeAccountsFiling)
    .sort(
      (left, right) =>
        compareFinancialYears(left.financialYear, right.financialYear) ||
        left.canonicalFiledDate.localeCompare(right.canonicalFiledDate) ||
        left.id.localeCompare(right.id),
    )
}

/**
 * Selects the current Accounts filing for each financial year.
 * A later filing explicitly marked "Revised" becomes current while the
 * earlier filing is retained as `prior`.
 */
export function resolveAccountsRevisions(
  normalizedFilings: NormalizedAccountsFiling[],
): ResolvedAccountsYear[] {
  const recordsByYear = new Map<string, NormalizedAccountsFiling[]>()

  for (const filing of normalizedFilings) {
    const existing = recordsByYear.get(filing.financialYear)
    if (existing) {
      existing.push(filing)
    } else {
      recordsByYear.set(filing.financialYear, [filing])
    }
  }

  const resolved: ResolvedAccountsYear[] = []

  for (const [financialYear, records] of recordsByYear) {
    const ordered = [...records].sort(
      (left, right) =>
        left.canonicalFiledDate.localeCompare(right.canonicalFiledDate) ||
        left.id.localeCompare(right.id),
    )

    const revisedRecords = ordered.filter((record) => record.isMarkedRevised)
    const current = revisedRecords.at(-1) ?? ordered.at(-1)!

    const earlierRecords = ordered.filter((record) => record !== current)
    const prior = earlierRecords.at(-1) ?? null

    resolved.push({
      financialYear,
      current,
      prior,
      isRevised: revisedRecords.length > 0 && prior !== null,
      all: ordered,
    })
  }

  return resolved.sort((left, right) =>
    compareFinancialYears(left.financialYear, right.financialYear),
  )
}

/**
 * Builds one slot per financial year between the earliest and latest
 * reported Accounts year. Missing years are explicit `missing` slots with
 * null amounts, never zeros.
 */
export function buildFinancialYearSeries(
  resolvedAccounts: ResolvedAccountsYear[],
): FinancialYearPoint[] {
  if (resolvedAccounts.length === 0) return []

  const sorted = [...resolvedAccounts].sort((left, right) =>
    compareFinancialYears(left.financialYear, right.financialYear),
  )
  const byYear = new Map(sorted.map((entry) => [entry.financialYear, entry]))

  const firstYear = financialYearStart(sorted[0].financialYear)
  const lastYear = financialYearStart(sorted[sorted.length - 1].financialYear)

  return listFinancialYears(firstYear, lastYear).map((financialYear) => {
    const resolved = byYear.get(financialYear)

    if (!resolved) {
      return {
        financialYear,
        status: 'missing',
        current: null,
        prior: null,
        allFilings: [],
        reportedLakhs: null,
        confirmedLakhs: null,
        anomalyIds: [],
      }
    }

    const reportedLakhs = {
      revenue: resolved.current.revenueLakhs,
      profit: resolved.current.profitLakhs,
    }

    return {
      financialYear,
      status: 'reported',
      current: resolved.current,
      prior: resolved.prior,
      allFilings: resolved.all,
      reportedLakhs,
      confirmedLakhs: { ...reportedLakhs },
      anomalyIds: [],
    }
  })
}

/**
 * Marks affected financial years as unverified. Their reported values stay
 * intact, while confirmed amounts become null so confirmed charts and growth
 * calculations cannot accidentally include them.
 */
export function markUnverifiedInSeries(
  series: FinancialYearPoint[],
  unverifiedFilingIds: ReadonlySet<string>,
): FinancialYearPoint[] {
  return series.map((point) => {
    const current = point.current
    if (!current || !unverifiedFilingIds.has(current.id)) return point

    return {
      ...point,
      status: 'unverified',
      confirmedLakhs: null,
      anomalyIds: Array.from(new Set([...point.anomalyIds, current.id])),
    }
  })
}

export function getMissingFinancialYears(
  series: FinancialYearPoint[],
): string[] {
  return series
    .filter((point) => point.status === 'missing')
    .map((point) => point.financialYear)
}
