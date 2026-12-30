import type {
  AccountsFiling,
  AnomalyCode,
  CompanyEvent,
  DataAnomaly,
  Filing,
  RevisionRole,
} from '../types/filings'
import { isMarkedRevised } from './accounts'
import { parseFilingDate } from './parseDate'

function buildRevisionRoles(filings: Filing[]): Map<string, RevisionRole> {
  const accountsByYear = new Map<string, AccountsFiling[]>()

  for (const filing of filings) {
    if (filing.form !== 'Accounts') continue

    const existing = accountsByYear.get(filing.financial_year)
    if (existing) {
      existing.push(filing)
    } else {
      accountsByYear.set(filing.financial_year, [filing])
    }
  }

  const roles = new Map<string, RevisionRole>()

  for (const accounts of accountsByYear.values()) {
    const dated = accounts.map((filing) => ({
      filing,
      filedDate: parseFilingDate(filing.filed),
      isRevised: isMarkedRevised(filing),
    }))

    const revisedDates = dated
      .filter((entry) => entry.isRevised)
      .map((entry) => entry.filedDate)
      .sort((left, right) => left.localeCompare(right))

    if (revisedDates.length === 0) continue

    const latestRevisionDate = revisedDates[revisedDates.length - 1]

    for (const entry of dated) {
      if (entry.isRevised) {
        roles.set(entry.filing.id, 'revised')
      } else if (entry.filedDate <= latestRevisionDate) {
        roles.set(entry.filing.id, 'original')
      }
    }
  }

  return roles
}

function buildAnomalyCodesByFilingId(
  anomalies: DataAnomaly[],
): Map<string, AnomalyCode[]> {
  const codesByFilingId = new Map<string, AnomalyCode[]>()

  for (const anomaly of anomalies) {
    for (const filingId of anomaly.filingIds) {
      const existing = codesByFilingId.get(filingId)
      if (existing) {
        if (!existing.includes(anomaly.code)) existing.push(anomaly.code)
      } else {
        codesByFilingId.set(filingId, [anomaly.code])
      }
    }
  }

  return codesByFilingId
}

/**
 * Converts unique filings into independent chronological events.
 * Sorting is by canonical filing date, then ID for deterministic ties.
 * Event filings keep their raw `financial_year` (null); director changes
 * are never attached to a financial year.
 */
export function buildCompanyEvents(
  uniqueFilings: Filing[],
  anomalies: DataAnomaly[],
): CompanyEvent[] {
  const revisionRoles = buildRevisionRoles(uniqueFilings)
  const anomalyCodesByFilingId = buildAnomalyCodesByFilingId(anomalies)

  return uniqueFilings
    .map((filing): CompanyEvent => ({
      id: filing.id,
      filing,
      form: filing.form,
      filedDate: parseFilingDate(filing.filed),
      sourceFiledDate: filing.filed,
      financialYear: filing.financial_year,
      revisionRole: revisionRoles.get(filing.id) ?? null,
      anomalyCodes: anomalyCodesByFilingId.get(filing.id) ?? [],
    }))
    .sort(
      (left, right) =>
        left.filedDate.localeCompare(right.filedDate) ||
        left.id.localeCompare(right.id),
    )
}
