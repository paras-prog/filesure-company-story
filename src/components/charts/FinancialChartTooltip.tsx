import type {
  ChartMetric,
  ChartPointStatus,
  FinancialChartPoint,
} from '../../lib/chartData'
import {
  getConfirmedValue,
  getOriginalValue,
  getUnverifiedValue,
} from '../../lib/chartData'
import { formatLakhs } from '../../lib/format'

interface TooltipEntry {
  payload?: FinancialChartPoint
}

export interface FinancialChartTooltipProps {
  active?: boolean
  payload?: readonly TooltipEntry[]
  label?: string | number
  metric: ChartMetric
  points: FinancialChartPoint[]
}

const statusMeta: Record<
  ChartPointStatus,
  { label: string; badgeClass: string }
> = {
  confirmed: {
    label: 'Confirmed',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  },
  revised: {
    label: 'Revised',
    badgeClass: 'bg-violet-50 text-violet-700 ring-violet-600/10',
  },
  unverified: {
    label: 'Unverified',
    badgeClass: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  },
  missing: {
    label: 'Missing',
    badgeClass: 'bg-slate-100 text-slate-600 ring-slate-500/10',
  },
}

export function FinancialChartTooltip({
  active,
  payload,
  label,
  metric,
  points,
}: FinancialChartTooltipProps) {
  if (!active) return null

  const payloadPoint = payload
    ?.map((entry) => entry.payload)
    .find((point): point is FinancialChartPoint => point !== undefined)

  const point =
    payloadPoint ??
    points.find((candidate) => candidate.financialYear === String(label))

  if (!point) return null

  const status = statusMeta[point.status]
  const metricLabel = metric === 'revenue' ? 'Revenue' : 'Profit'
  const confirmedValue = getConfirmedValue(point, metric)
  const reportedValue = getUnverifiedValue(point, metric)
  const originalValue = getOriginalValue(point, metric)

  return (
    <div className="min-w-60 max-w-72 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xl">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-slate-900">
          FY {point.financialYear}
        </p>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${status.badgeClass}`}
        >
          {status.label}
        </span>
      </div>

      {point.status === 'missing' ? (
        <div className="mt-2.5 space-y-1">
          <p className="text-sm text-slate-700">No Accounts filing</p>
          <p className="text-xs leading-5 text-slate-500">
            Shown as a gap, not zero.
          </p>
        </div>
      ) : point.status === 'unverified' ? (
        <div className="mt-2.5 space-y-2">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-xs text-slate-500">
              {metricLabel} · reported
            </span>
            <span className="text-sm font-semibold text-amber-700">
              {reportedValue !== null ? formatLakhs(reportedValue) : '—'}
            </span>
          </div>
          <p className="rounded-lg bg-amber-50 px-2.5 py-2 text-xs leading-5 text-amber-800">
            Unverified value, excluded from the confirmed trend.
          </p>
          <p className="text-xs text-slate-500">
            Filing {point.filingId} · unit anomaly flagged
          </p>
        </div>
      ) : (
        <div className="mt-2.5 space-y-2">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-xs text-slate-500">{metricLabel}</span>
            <span className="text-sm font-semibold text-slate-900">
              {confirmedValue !== null ? formatLakhs(confirmedValue) : '—'}
            </span>
          </div>

          {point.status === 'revised' ? (
            <div className="rounded-lg bg-violet-50 px-2.5 py-2 text-xs leading-5 text-violet-800">
              <p>
                Revised filing {point.filingId} is the primary value.
              </p>
              {point.originalFilingId && originalValue !== null ? (
                <p className="mt-0.5">
                  Original {point.originalFilingId}:{' '}
                  {formatLakhs(originalValue)}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Filing {point.filingId}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
