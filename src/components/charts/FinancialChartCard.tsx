import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type {
  ChartMetric,
  FinancialChartPoint,
} from '../../lib/chartData'
import { getChartMetricKeys } from '../../lib/chartData'
import { formatAxisLakhs } from '../../lib/format'
import { ConfirmedDot, UnverifiedDot } from './ChartMarkers'
import { ChartStatusLegend } from './ChartStatusLegend'
import { FinancialChartTooltip } from './FinancialChartTooltip'

interface FinancialChartCardProps {
  title: string
  subtitle: string
  metric: ChartMetric
  data: FinancialChartPoint[]
}

const chartColors: Record<ChartMetric, string> = {
  revenue: '#059669',
  profit: '#0284c7',
}

const metricLabels: Record<ChartMetric, string> = {
  revenue: 'Revenue',
  profit: 'Profit',
}

const axisTickStyle = { fontSize: 11, fill: '#64748b' }
const axisLabelStyle = { fontSize: 11, fill: '#64748b' }

export function FinancialChartCard({
  title,
  subtitle,
  metric,
  data,
}: FinancialChartCardProps) {
  const { confirmedKey, unverifiedKey } = getChartMetricKeys(metric)
  const confirmedColor = chartColors[metric]
  const metricLabel = metricLabels[metric]
  const missingYears = data.filter((point) => point.status === 'missing')

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-slate-900">
            {title}
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">{subtitle}</p>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
          ₹ lakhs
        </span>
      </div>

      <div className="mt-4 h-72 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 14, right: 14, bottom: 34, left: 0 }}
          >
            <CartesianGrid
              stroke="#e2e8f0"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="financialYear"
              interval="preserveStartEnd"
              minTickGap={10}
              tick={{ ...axisTickStyle }}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
              tickMargin={8}
              tickFormatter={(value: string) => value.slice(2)}
              label={{
                value: 'Financial year (YY-YY)',
                position: 'insideBottom',
                offset: -16,
                style: axisLabelStyle,
              }}
            />

            <YAxis
              width={80}
              tick={{ ...axisTickStyle }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) => formatAxisLakhs(value)}
              label={{
                value: `${metricLabel} (₹ lakhs)`,
                angle: -90,
                position: 'insideLeft',
                offset: 10,
                style: { ...axisLabelStyle, textAnchor: 'middle' },
              }}
            />

            {missingYears.map((point) => (
              <ReferenceLine
                key={point.financialYear}
                x={point.financialYear}
                stroke="#94a3b8"
                strokeDasharray="3 4"
                label={{
                  value: 'Missing',
                  position: 'insideTop',
                  style: { fontSize: 10, fill: '#64748b' },
                }}
              />
            ))}

            <Tooltip
              filterNull={false}
              cursor={{ stroke: '#94a3b8', strokeDasharray: '4 4' }}
              wrapperStyle={{ outline: 'none', zIndex: 10 }}
              content={
                <FinancialChartTooltip metric={metric} points={data} />
              }
            />

            <Line
              type="linear"
              dataKey={confirmedKey}
              name="Confirmed"
              stroke={confirmedColor}
              strokeWidth={2.5}
              connectNulls={false}
              isAnimationActive={false}
              dot={(props) => (
                <ConfirmedDot {...props} color={confirmedColor} />
              )}
              activeDot={{
                r: 5,
                fill: confirmedColor,
                stroke: '#ffffff',
                strokeWidth: 2,
              }}
            />

            <Line
              type="linear"
              dataKey={unverifiedKey}
              name="Unverified reported"
              stroke="#d97706"
              strokeWidth={2}
              strokeDasharray="5 4"
              connectNulls={false}
              isAnimationActive={false}
              dot={(props) => <UnverifiedDot {...props} />}
              activeDot={{
                r: 5,
                fill: '#d97706',
                stroke: '#ffffff',
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <ChartStatusLegend confirmedColor={confirmedColor} />
    </article>
  )
}
