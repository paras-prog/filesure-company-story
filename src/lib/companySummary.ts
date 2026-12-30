import type {
  IncorporationFiling,
  ProcessedCompanyFilings,
} from '../types/filings'
import { getMissingFinancialYears } from './accounts'
import { parseFilingDate } from './parseDate'

export interface ConfirmedFinancialSnapshot {
  financialYear: string
  revenueLakhs: number
  profitLakhs: number
  filingId: string
  filedDate: string
}

export interface CompanyOverview {
  companyName: string
  incorporationFilingId: string | null
  incorporationFiledDate: string | null
  directorsAtIncorporation: string[]
  initialCapitalInr: number | null
  firstFinancialYear: string | null
  latestFinancialYear: string | null
  accountsYearsAvailable: number
  confirmedYearCount: number
  unverifiedYearCount: number
  missingFinancialYears: string[]
}

export interface CompanySummary {
  latestConfirmed: ConfirmedFinancialSnapshot | null
  rawFilingCount: number
  uniqueFilingCount: number
  overview: CompanyOverview
}

function findIncorporationFiling(
  processed: ProcessedCompanyFilings,
): IncorporationFiling | null {
  return (
    processed.uniqueFilings.find(
      (filing): filing is IncorporationFiling =>
        filing.form === 'Incorporation',
    ) ?? null
  )
}

/**
 * Derives dashboard headline metrics and company overview from the processed
 * pipeline output. Only `reported` points with `confirmedLakhs` are eligible
 * for the latest confirmed financial snapshot.
 */
export function buildCompanySummary(
  processed: ProcessedCompanyFilings,
): CompanySummary {
  const series = processed.financialYearSeries

  const latestConfirmedPoint =
    [...series]
      .reverse()
      .find(
        (point) =>
          point.status === 'reported' &&
          point.confirmedLakhs !== null &&
          point.current !== null,
      ) ?? null

  const latestConfirmed =
    latestConfirmedPoint?.current && latestConfirmedPoint.confirmedLakhs
      ? {
          financialYear: latestConfirmedPoint.financialYear,
          revenueLakhs: latestConfirmedPoint.confirmedLakhs.revenue,
          profitLakhs: latestConfirmedPoint.confirmedLakhs.profit,
          filingId: latestConfirmedPoint.current.id,
          filedDate: latestConfirmedPoint.current.canonicalFiledDate,
        }
      : null

  const incorporation = findIncorporationFiling(processed)

  const overview: CompanyOverview = {
    companyName: processed.company,
    incorporationFilingId: incorporation?.id ?? null,
    incorporationFiledDate: incorporation
      ? parseFilingDate(incorporation.filed)
      : null,
    directorsAtIncorporation: incorporation ? [...incorporation.directors] : [],
    initialCapitalInr: incorporation?.capital_inr ?? null,
    firstFinancialYear: series[0]?.financialYear ?? null,
    latestFinancialYear: series.at(-1)?.financialYear ?? null,
    accountsYearsAvailable: series.filter((point) => point.current !== null)
      .length,
    confirmedYearCount: series.filter(
      (point) => point.status === 'reported' && point.confirmedLakhs !== null,
    ).length,
    unverifiedYearCount: series.filter(
      (point) => point.status === 'unverified',
    ).length,
    missingFinancialYears: getMissingFinancialYears(series),
  }

  return {
    latestConfirmed,
    rawFilingCount: processed.rawFilings.length,
    uniqueFilingCount: processed.uniqueFilings.length,
    overview,
  }
}
