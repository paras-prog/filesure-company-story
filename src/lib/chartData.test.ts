import { describe, expect, it } from 'vitest'
import { companyFilingsDataset } from '../data/companyFilings'
import {
  buildFinancialChartData,
  getChartMetricKeys,
  getConfirmedValue,
  getOriginalValue,
  getUnverifiedValue,
} from './chartData'
import { processCompanyFilings } from './processFilings'

function getChartData() {
  return buildFinancialChartData(
    processCompanyFilings(companyFilingsDataset),
  )
}

describe('buildFinancialChartData', () => {
  it('keeps all financial years in chronological order', () => {
    const data = getChartData()

    expect(data.map((point) => point.financialYear)).toEqual([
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
  })

  it('keeps FY 2020-21 as a genuine missing gap with null values', () => {
    const missing = getChartData().find(
      (point) => point.financialYear === '2020-21',
    )!

    expect(missing).toEqual({
      financialYear: '2020-21',
      status: 'missing',
      confirmedRevenueLakhs: null,
      confirmedProfitLakhs: null,
      unverifiedRevenueLakhs: null,
      unverifiedProfitLakhs: null,
      filingId: null,
      originalFilingId: null,
      originalRevenueLakhs: null,
      originalProfitLakhs: null,
      anomalyIds: [],
    })
  })

  it('separates unverified S1239 reported values from confirmed values', () => {
    const unverified = getChartData().find(
      (point) => point.financialYear === '2023-24',
    )!

    expect(unverified.status).toBe('unverified')
    expect(unverified.filingId).toBe('S1239')
    expect(unverified.confirmedRevenueLakhs).toBeNull()
    expect(unverified.confirmedProfitLakhs).toBeNull()
    expect(unverified.unverifiedRevenueLakhs).toBe(8.91)
    expect(unverified.unverifiedProfitLakhs).toBe(0.77)
    expect(unverified.originalFilingId).toBeNull()
    expect(unverified.anomalyIds).toEqual(['S1239'])
  })

  it('uses revised S1171 for FY 2021-22 and retains original S1166 values', () => {
    const revised = getChartData().find(
      (point) => point.financialYear === '2021-22',
    )!

    expect(revised.status).toBe('revised')
    expect(revised.filingId).toBe('S1171')
    expect(revised.confirmedRevenueLakhs).toBe(412.9)
    expect(revised.confirmedProfitLakhs).toBe(29.8)
    expect(revised.unverifiedRevenueLakhs).toBeNull()
    expect(revised.unverifiedProfitLakhs).toBeNull()
    expect(revised.originalFilingId).toBe('S1166')
    expect(revised.originalRevenueLakhs).toBe(402.9)
    expect(revised.originalProfitLakhs).toBe(31.5)
  })

  it('marks the latest confirmed year with normalized lakh values', () => {
    const latest = getChartData().find(
      (point) => point.financialYear === '2024-25',
    )!

    expect(latest.status).toBe('confirmed')
    expect(latest.filingId).toBe('S1266')
    expect(latest.confirmedRevenueLakhs).toBe(1_124.6)
    expect(latest.confirmedProfitLakhs).toBe(102.3)
    expect(latest.originalFilingId).toBeNull()
  })
})

describe('chart metric helpers', () => {
  it('selects the right keys and values for revenue and profit', () => {
    const revised = getChartData().find(
      (point) => point.financialYear === '2021-22',
    )!

    expect(getChartMetricKeys('revenue')).toEqual({
      confirmedKey: 'confirmedRevenueLakhs',
      unverifiedKey: 'unverifiedRevenueLakhs',
    })
    expect(getChartMetricKeys('profit')).toEqual({
      confirmedKey: 'confirmedProfitLakhs',
      unverifiedKey: 'unverifiedProfitLakhs',
    })

    expect(getConfirmedValue(revised, 'revenue')).toBe(412.9)
    expect(getConfirmedValue(revised, 'profit')).toBe(29.8)
    expect(getOriginalValue(revised, 'revenue')).toBe(402.9)
    expect(getOriginalValue(revised, 'profit')).toBe(31.5)
    expect(getUnverifiedValue(revised, 'revenue')).toBeNull()

    const unverified = getChartData().find(
      (point) => point.financialYear === '2023-24',
    )!
    expect(getConfirmedValue(unverified, 'revenue')).toBeNull()
    expect(getUnverifiedValue(unverified, 'revenue')).toBe(8.91)
    expect(getUnverifiedValue(unverified, 'profit')).toBe(0.77)
  })
})
