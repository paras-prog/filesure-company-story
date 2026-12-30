import { describe, expect, it } from 'vitest'
import { companyFilingsDataset } from '../data/companyFilings'
import type { AccountsFiling, LoanRepaidFiling } from '../types/filings'
import {
  buildFinancialYearSeries,
  normalizeAccountsFilings,
  resolveAccountsRevisions,
} from './accounts'
import {
  detectLoanFilingDateConflicts,
  detectUnitScaleAnomalies,
} from './anomalies'
import { deduplicateFilings } from './duplicates'

function getBaseSeries() {
  const { unique } = deduplicateFilings(companyFilingsDataset.filings)
  const accounts = unique.filter(
    (filing): filing is AccountsFiling => filing.form === 'Accounts',
  )
  const normalized = normalizeAccountsFilings(accounts)
  return {
    unique,
    series: buildFinancialYearSeries(resolveAccountsRevisions(normalized)),
  }
}

describe('detectUnitScaleAnomalies', () => {
  it('flags S1239 as a possible scale anomaly and does not correct it', () => {
    const { series } = getBaseSeries()
    const anomalies = detectUnitScaleAnomalies(series)

    expect(anomalies).toHaveLength(1)

    const anomaly = anomalies[0]
    expect(anomaly.code).toBe('UNIT_SCALE_SUSPECTED')
    expect(anomaly.code === 'UNIT_SCALE_SUSPECTED' && anomaly.filingIds).toEqual(
      ['S1239'],
    )
    if (anomaly.code !== 'UNIT_SCALE_SUSPECTED') {
      throw new Error('Expected a unit scale anomaly')
    }

    expect(anomaly.financialYear).toBe('2023-24')
    expect(anomaly.filedRevenueLakhs).toBe(8.91)
    expect(anomaly.previous.id).toBe('S1204')
    expect(anomaly.next.id).toBe('S1266')
    expect(anomaly.message).toContain('S1239')
    expect(anomaly.message).toContain('unverified')
    expect(anomaly.message).toContain('unit has not been corrected')
    expect(series.find((point) => point.financialYear === '2023-24')?.reportedLakhs)
      .toEqual({ revenue: 8.91, profit: 0.77 })
  })
})

describe('detectLoanFilingDateConflicts', () => {
  it('flags only the S1102/S1190 filing-date conflict', () => {
    const { unique } = getBaseSeries()
    const conflicts = detectLoanFilingDateConflicts(unique)

    expect(conflicts).toHaveLength(1)

    const conflict = conflicts[0]
    expect(conflict.code).toBe('LOAN_FILING_DATE_CONFLICT')
    expect(conflict.filingIds).toEqual(['S1102', 'S1190'])
    expect(conflict.registeredFilingId).toBe('S1102')
    expect(conflict.repaidFilingId).toBe('S1190')
    expect(conflict.registeredFiledDate).toBe('2020-01-20')
    expect(conflict.repaidFiledDate).toBe('2019-06-30')
    expect(conflict.message).toContain('filing-date conflict only')
    expect(conflict.message).toContain('does not establish')
    expect(conflict.message).not.toMatch(/repaid before/i)
  })

  it('does not flag a loan when the repayment filing is later than registration', () => {
    const { unique } = getBaseSeries()
    const repaid = unique.find(
      (filing): filing is LoanRepaidFiling =>
        filing.form === 'Loan repaid',
    )!
    const laterRepayment: LoanRepaidFiling = {
      ...repaid,
      filed: '2020-06-30',
    }

    const conflicts = detectLoanFilingDateConflicts([
      ...unique.filter((filing) => filing.form !== 'Loan repaid'),
      laterRepayment,
    ])

    expect(conflicts).toHaveLength(0)
  })
})
