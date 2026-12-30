import { Info } from 'lucide-react'
import type { FinancialChartPoint } from '../../lib/chartData'
import { FinancialChartCard } from './FinancialChartCard'

interface FinancialChartsProps {
  data: FinancialChartPoint[]
}

export function FinancialCharts({ data }: FinancialChartsProps) {
  return (
    <section aria-labelledby="financial-trends-heading" className="space-y-4">
      <div>
        <h2
          id="financial-trends-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          Financial trends
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Annual revenue and profit in ₹ lakhs from Accounts filings.
          Confirmed lines break wherever a year is missing or unverified.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <FinancialChartCard
          title="Revenue trend"
          subtitle="Confirmed revenue by financial year"
          metric="revenue"
          data={data}
        />
        <FinancialChartCard
          title="Profit trend"
          subtitle="Confirmed profit by financial year; negative values are losses"
          metric="profit"
          data={data}
        />
      </div>

      <div className="flex gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 text-xs leading-5 text-slate-600 shadow-sm">
        <Info
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-slate-400"
        />
        <div className="space-y-1">
          <p>
            <span className="font-medium text-slate-800">
              Missing data:
            </span>{' '}
            FY 2020-21 has no Accounts filing and is left as a gap, not zero.
          </p>
          <p>
            <span className="font-medium text-slate-800">
              Unverified data:
            </span>{' '}
            FY 2023-24 (S1239) is kept in its filed unit and shown only as a
            separate amber reported-value marker. It is never included in the
            confirmed line or confirmed growth.
          </p>
          <p>
            <span className="font-medium text-slate-800">Revised data:</span>{' '}
            FY 2021-22 uses revised filing S1171 as its primary value. Hover the
            point to see the original S1166 value.
          </p>
        </div>
      </div>
    </section>
  )
}
