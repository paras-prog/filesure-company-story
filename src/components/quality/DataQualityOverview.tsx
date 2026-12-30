import {
  AlertTriangle,
  CalendarX,
  CircleAlert,
  CopyX,
  Files,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { DataQualitySummary } from '../../lib/dataQuality'

interface QualityStatCard {
  label: string
  value: string
  detail: string
  icon: LucideIcon
  iconClass: string
}

interface DataQualityOverviewProps {
  summary: DataQualitySummary
}

const iconWrapperClass =
  'flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset'

function pluralize(count: number, singular: string): string {
  return count === 1 ? singular : `${singular}s`
}

export function DataQualityOverview({ summary }: DataQualityOverviewProps) {
  const cards: QualityStatCard[] = [
    {
      label: 'Unique filings analysed',
      value: summary.uniqueFilingCount.toLocaleString('en-IN'),
      detail: `Reduced from ${summary.rawFilingCount.toLocaleString('en-IN')} source records`,
      icon: Files,
      iconClass: 'bg-sky-50 text-sky-700 ring-sky-600/10',
    },
    {
      label: 'Duplicates removed',
      value: summary.duplicateRecordsRemoved.toLocaleString('en-IN'),
      detail:
        summary.duplicateGroupIds.length > 0
          ? `Exact duplicate ${pluralize(summary.duplicateGroupCount, 'group')}: ${summary.duplicateGroupIds.join(', ')}`
          : 'No exact duplicates removed',
      icon: CopyX,
      iconClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
    },
    {
      label: 'Missing financial years',
      value: summary.missingFinancialYearCount.toLocaleString('en-IN'),
      detail:
        summary.missingFinancialYears.length > 0
          ? `${summary.missingFinancialYears.map((year) => `FY ${year}`).join(', ')} · no Accounts filing`
          : 'No missing years in range',
      icon: CalendarX,
      iconClass: 'bg-slate-100 text-slate-700 ring-slate-500/10',
    },
    {
      label: 'Unverified financial records',
      value: summary.unverifiedRecordCount.toLocaleString('en-IN'),
      detail:
        summary.unverifiedFilingIds.length > 0
          ? `${summary.unverifiedFilingIds.join(', ')} · excluded from confirmed figures`
          : 'No unverified records flagged',
      icon: AlertTriangle,
      iconClass: 'bg-amber-50 text-amber-700 ring-amber-600/10',
    },
    {
      label: 'Detected anomalies',
      value: summary.detectedAnomalyCount.toLocaleString('en-IN'),
      detail: `${summary.unitScaleWarningCount} unit-scale ${pluralize(summary.unitScaleWarningCount, 'warning')} · ${summary.loanFilingDateConflictCount} filing-date ${pluralize(summary.loanFilingDateConflictCount, 'conflict')}`,
      icon: CircleAlert,
      iconClass: 'bg-rose-50 text-rose-700 ring-rose-600/10',
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map(({ label, value, detail, icon: Icon, iconClass }) => (
        <article
          key={label}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs leading-5 font-medium text-slate-500">
              {label}
            </p>
            <span className={`${iconWrapperClass} ${iconClass}`}>
              <Icon aria-hidden="true" className="size-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-1.5 text-xs leading-5 text-slate-500">{detail}</p>
        </article>
      ))}
    </div>
  )
}
