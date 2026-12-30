import { describe, expect, it } from 'vitest'
import { companyFilingsDataset } from '../data/companyFilings'
import type { AccountsFiling } from '../types/filings'
import {
  buildFinancialYearSeries,
  financialYearStart,
  getMissingFinancialYears,
  markUnverifiedInSeries,
  normalizeAccountsFilings,
  resolveAccountsRevisions,
} from './accounts'
import { deduplicateFilings } from './duplicates'

function getNormalizedAccounts() {
  const { unique } = deduplicateFilings(companyFilingsDataset.filings)
  const accounts = unique.filter(
    (filing): filing is AccountsFiling => filing.form === 'Accounts',
  )
  return normalizeAccountsFilings(accounts)
}

describe('normalizeAccountsFilings', () => {
  it('normalizes revenue and profit into lakhs while preserving raw values', () => {
    const normalized = getNormalizedAccounts()
    expect(normalized).toHaveLength(9)

    const rupeesRecord = normalized.find((filing) => filing.id === 'S1014')!
    expect(rupeesRecord.revenueLakhs).toBe(18.4)
    expect(rupeesRecord.profitLakhs).toBe(-3.1)
    expect(rupeesRecord.raw.unit).toBe('rupees')
    expect(rupeesRecord.raw.revenue).toBe(1_840_000)
    expect(rupeesRecord.raw.filed).toBe('2017-10-28')

    const croreRecord = normalized.find((filing) => filing.id === 'S1204')!
    expect(croreRecord.revenueLakhs).toBe(638)
    expect(croreRecord.profitLakhs).toBe(54)
    expect(croreRecord.raw.unit).toBe('crores')
    expect(croreRecord.raw.revenue).toBe(6.38)
  })

  it('marks S1171 as revised and leaves S1166 unmarked', () => {
    const normalized = getNormalizedAccounts()

    expect(
      normalized.find((filing) => filing.id === 'S1171')!.isMarkedRevised,
    ).toBe(true)
    expect(
      normalized.find((filing) => filing.id === 'S1166')!.isMarkedRevised,
    ).toBe(false)
  })

  it('preserves the flagged S1239 values exactly as filed', () => {
    const s1239 = getNormalizedAccounts().find(
      (filing) => filing.id === 'S1239',
    )!

    expect(s1239.unit).toBe('lakhs')
    expect(s1239.revenueAsFiled).toBe(8.91)
    expect(s1239.profitAsFiled).toBe(0.77)
    expect(s1239.revenueLakhs).toBe(8.91)
    expect(s1239.profitLakhs).toBe(0.77)
  })
})

describe('resolveAccountsRevisions', () => {
  it('keeps both FY 2021-22 filings and selects S1171 as current', () => {
    const resolved = resolveAccountsRevisions(getNormalizedAccounts())
    expect(resolved).toHaveLength(8)

    const fy2021_22 = resolved.find(
      (entry) => entry.financialYear === '2021-22',
    )!

    expect(fy2021_22.isRevised).toBe(true)
    expect(fy2021_22.current.id).toBe('S1171')
    expect(fy2021_22.prior?.id).toBe('S1166')
    expect(fy2021_22.all.map((filing) => filing.id)).toEqual([
      'S1166',
      'S1171',
    ])

    const fy2018_19 = resolved.find(
      (entry) => entry.financialYear === '2018-19',
    )!
    expect(fy2018_19.isRevised).toBe(false)
    expect(fy2018_19.prior).toBeNull()
    expect(fy2018_19.current.id).toBe('S1081')
  })
})

describe('financial year series', () => {
  it('creates a continuous series and marks FY 2020-21 as missing, not zero', () => {
    const resolved = resolveAccountsRevisions(getNormalizedAccounts())
    const series = buildFinancialYearSeries(resolved)

    expect(series.map((point) => point.financialYear)).toEqual([
      '2016-17',
      '2017-18',
      '2018-19',
      '2019-20',
      '2020-21',
      '2021-22',
      '2022-23',
      '2023-24',
      '2024-25',
    ])
    expect(getMissingFinancialYears(series)).toEqual(['2020-21'])

    const missingYear = series.find(
      (point) => point.financialYear === '2020-21',
    )!
    expect(missingYear.status).toBe('missing')
    expect(missingYear.current).toBeNull()
    expect(missingYear.reportedLakhs).toBeNull()
    expect(missingYear.confirmedLakhs).toBeNull()
  })

  it('uses the revised FY 2021-22 values for the current and confirmed point', () => {
    const resolved = resolveAccountsRevisions(getNormalizedAccounts())
    const series = buildFinancialYearSeries(resolved)
    const fy2021_22 = series.find(
      (point) => point.financialYear === '2021-22',
    )!

    expect(fy2021_22.current?.id).toBe('S1171')
    expect(fy2021_22.prior?.id).toBe('S1166')
    expect(fy2021_22.reportedLakhs).toEqual({
      revenue: 412.9,
      profit: 29.8,
    })
    expect(fy2021_22.confirmedLakhs).toEqual({
      revenue: 412.9,
      profit: 29.8,
    })
    expect(fy2021_22.allFilings).toHaveLength(2)
  })

  it('turns an unverified year into unconfirmed data without deleting reported values', () => {
    const resolved = resolveAccountsRevisions(getNormalizedAccounts())
    const baseSeries = buildFinancialYearSeries(resolved)
    const marked = markUnverifiedInSeries(baseSeries, new Set(['S1239']))
    const fy2023_24 = marked.find(
      (point) => point.financialYear === '2023-24',
    )!

    expect(fy2023_24.status).toBe('unverified')
    expect(fy2023_24.current?.id).toBe('S1239')
    expect(fy2023_24.anomalyIds).toEqual(['S1239'])
    expect(fy2023_24.reportedLakhs).toEqual({ revenue: 8.91, profit: 0.77 })
    expect(fy2023_24.confirmedLakhs).toBeNull()
    expect(fy2023_24.current?.raw.unit).toBe('lakhs')

    const unaffected = marked.find(
      (point) => point.financialYear === '2022-23',
    )!
    expect(unaffected.status).toBe('reported')
    expect(unaffected.confirmedLakhs).toEqual({
      revenue: 638,
      profit: 54,
    })
  })

  it('validates financial year labels', () => {
    expect(financialYearStart('2021-22')).toBe(2021)
    expect(() => financialYearStart('2020-22')).toThrow(
      'must span consecutive years',
    )
    expect(() => financialYearStart('2020')).toThrow(
      'Invalid financial year label',
    )
  })
})
