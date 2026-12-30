import type { ProcessedCompanyFilings } from '../types/filings'

export type ChartMetric = 'revenue' | 'profit'

export type ChartPointStatus =
  | 'confirmed'
  | 'revised'
  | 'unverified'
  | 'missing'

/**
 * One category-axis row for the financial charts.
 * Confirmed and unverified values live in separate keys so Recharts never
 * connects an unverified value into the confirmed trend.
 */
export interface FinancialChartPoint {
  financialYear: string
  status: ChartPointStatus
  confirmedRevenueLakhs: number | null
  confirmedProfitLakhs: number | null
  unverifiedRevenueLakhs: number | null
  unverifiedProfitLakhs: number | null
  filingId: string | null
  originalFilingId: string | null
  originalRevenueLakhs: number | null
  originalProfitLakhs: number | null
  anomalyIds: string[]
}

export interface ChartMetricKeys {
  confirmedKey: 'confirmedRevenueLakhs' | 'confirmedProfitLakhs'
  unverifiedKey: 'unverifiedRevenueLakhs' | 'unverifiedProfitLakhs'
}

export function getChartMetricKeys(metric: ChartMetric): ChartMetricKeys {
  return metric === 'revenue'
    ? {
        confirmedKey: 'confirmedRevenueLakhs',
        unverifiedKey: 'unverifiedRevenueLakhs',
      }
    : {
        confirmedKey: 'confirmedProfitLakhs',
        unverifiedKey: 'unverifiedProfitLakhs',
      }
}

export function getConfirmedValue(
  point: FinancialChartPoint,
  metric: ChartMetric,
): number | null {
  return metric === 'revenue'
    ? point.confirmedRevenueLakhs
    : point.confirmedProfitLakhs
}

export function getUnverifiedValue(
  point: FinancialChartPoint,
  metric: ChartMetric,
): number | null {
  return metric === 'revenue'
    ? point.unverifiedRevenueLakhs
    : point.unverifiedProfitLakhs
}

export function getOriginalValue(
  point: FinancialChartPoint,
  metric: ChartMetric,
): number | null {
  return metric === 'revenue'
    ? point.originalRevenueLakhs
    : point.originalProfitLakhs
}

/**
 * Maps the processed financial-year series into chart rows.
 * It preserves chronological order, keeps missing rows as nulls, and puts
 * unverified reported values in their own keys instead of confirmed keys.
 */
export function buildFinancialChartData(
  processed: ProcessedCompanyFilings,
): FinancialChartPoint[] {
  return processed.financialYearSeries.map((point) => {
    if (point.status === 'missing' || !point.current) {
      return {
        financialYear: point.financialYear,
        status: 'missing',
        confirmedRevenueLakhs: null,
        confirmedProfitLakhs: null,
        unverifiedRevenueLakhs: null,
        unverifiedProfitLakhs: null,
        filingId: null,
        originalFilingId: null,
        originalRevenueLakhs: null,
        originalProfitLakhs: null,
        anomalyIds: [...point.anomalyIds],
      }
    }

    if (point.status === 'unverified') {
      const reported = point.reportedLakhs
      return {
        financialYear: point.financialYear,
        status: 'unverified',
        confirmedRevenueLakhs: null,
        confirmedProfitLakhs: null,
        unverifiedRevenueLakhs: reported?.revenue ?? null,
        unverifiedProfitLakhs: reported?.profit ?? null,
        filingId: point.current.id,
        originalFilingId: null,
        originalRevenueLakhs: null,
        originalProfitLakhs: null,
        anomalyIds: [...point.anomalyIds],
      }
    }

    const confirmed = point.confirmedLakhs
    const isRevised =
      point.prior !== null && point.current.isMarkedRevised === true

    return {
      financialYear: point.financialYear,
      status: isRevised ? 'revised' : 'confirmed',
      confirmedRevenueLakhs: confirmed?.revenue ?? null,
      confirmedProfitLakhs: confirmed?.profit ?? null,
      unverifiedRevenueLakhs: null,
      unverifiedProfitLakhs: null,
      filingId: point.current.id,
      originalFilingId: point.prior?.id ?? null,
      originalRevenueLakhs: point.prior?.revenueLakhs ?? null,
      originalProfitLakhs: point.prior?.profitLakhs ?? null,
      anomalyIds: [...point.anomalyIds],
    }
  })
}
