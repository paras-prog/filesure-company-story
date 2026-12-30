import { describe, expect, it } from 'vitest'
import { companyFilingsDataset } from '../data/companyFilings'
import { processCompanyFilings } from './processFilings'
import { buildCompanySummary } from './companySummary'

function getSummary() {
  return buildCompanySummary(processCompanyFilings(companyFilingsDataset))
}

describe('buildCompanySummary', () => {
  it('derives the latest confirmed snapshot from FY 2024-25, not unverified S1239', () => {
    const summary = getSummary()

    expect(summary.latestConfirmed).toEqual({
      financialYear: '2024-25',
      revenueLakhs: 1_124.6,
      profitLakhs: 102.3,
      filingId: 'S1266',
      filedDate: '2025-10-30',
    })
    expect(summary.latestConfirmed?.filingId).not.toBe('S1239')
    expect(summary.latestConfirmed?.financialYear).not.toBe('2023-24')
  })

  it('reports raw and unique filing counts', () => {
    const summary = getSummary()

    expect(summary.rawFilingCount).toBe(19)
    expect(summary.uniqueFilingCount).toBe(18)
  })

  it('builds the overview from incorporation records and financial coverage', () => {
    const summary = getSummary()

    expect(summary.overview).toEqual({
      companyName: 'Tarangini Packaging Private Limited',
      incorporationFilingId: 'S1001',
      incorporationFiledDate: '2016-07-11',
      directorsAtIncorporation: ['Meera Joshi', 'Arvind Rao'],
      initialCapitalInr: 100_000,
      firstFinancialYear: '2016-17',
      latestFinancialYear: '2024-25',
      accountsYearsAvailable: 8,
      confirmedYearCount: 7,
      unverifiedYearCount: 1,
      missingFinancialYears: ['2020-21'],
    })
  })
})
