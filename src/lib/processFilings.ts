import type {
  AccountsFiling,
  CompanyFilingsDataset,
  DataAnomaly,
  ProcessedCompanyFilings,
} from '../types/filings'
import {
  buildFinancialYearSeries,
  markUnverifiedInSeries,
  normalizeAccountsFilings,
  resolveAccountsRevisions,
} from './accounts'
import {
  detectLoanFilingDateConflicts,
  detectUnitScaleAnomalies,
} from './anomalies'
import { deduplicateFilings } from './duplicates'
import { buildCompanyEvents } from './timeline'

/**
 * Main data pipeline. Source records are read but never mutated.
 * UI code should consume this processed result rather than raw JSON.
 */
export function processCompanyFilings(
  dataset: CompanyFilingsDataset,
): ProcessedCompanyFilings {
  const { unique, duplicateGroups } = deduplicateFilings(dataset.filings)

  const accountsFilings = unique.filter(
    (filing): filing is AccountsFiling => filing.form === 'Accounts',
  )

  const normalizedAccounts = normalizeAccountsFilings(accountsFilings)
  const resolvedAccounts = resolveAccountsRevisions(normalizedAccounts)
  const baseSeries = buildFinancialYearSeries(resolvedAccounts)

  const unitAnomalies = detectUnitScaleAnomalies(baseSeries)
  const loanAnomalies = detectLoanFilingDateConflicts(unique)
  const anomalies: DataAnomaly[] = [...unitAnomalies, ...loanAnomalies]

  const unverifiedFilingIds = new Set(
    unitAnomalies.flatMap((anomaly) => anomaly.filingIds),
  )
  const financialYearSeries = markUnverifiedInSeries(
    baseSeries,
    unverifiedFilingIds,
  )

  const timeline = buildCompanyEvents(unique, anomalies)

  return {
    note: dataset.note,
    company: dataset.company,
    rawFilings: dataset.filings,
    uniqueFilings: unique,
    duplicateGroups,
    normalizedAccounts,
    resolvedAccounts,
    financialYearSeries,
    anomalies,
    timeline,
  }
}
