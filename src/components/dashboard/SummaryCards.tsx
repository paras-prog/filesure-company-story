import {
  CalendarDays,
  FileText,
  IndianRupee,
  TrendingUp,
} from 'lucide-react'
import type { CompanySummary } from '../../lib/companySummary'
import {
  formatCroresFromLakhs,
  formatLakhs,
} from '../../lib/format'
import type { SummaryCardProps } from './SummaryCard'
import { SummaryCard } from './SummaryCard'

interface SummaryCardsProps {
  summary: CompanySummary
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const latest = summary.latestConfirmed
  const duplicateCount = summary.rawFilingCount - summary.uniqueFilingCount

  const cards: SummaryCardProps[] = [
    {
      label: 'Latest confirmed revenue',
      value: latest
        ? formatCroresFromLakhs(latest.revenueLakhs)
        : 'Not available',
      detail: latest
        ? `${formatLakhs(latest.revenueLakhs)} as filed · FY ${latest.financialYear}`
        : 'No confirmed Accounts filing found',
      icon: IndianRupee,
      tone: 'emerald',
    },
    {
      label: 'Latest confirmed profit',
      value: latest
        ? formatCroresFromLakhs(latest.profitLakhs)
        : 'Not available',
      detail: latest
        ? `${formatLakhs(latest.profitLakhs)} as filed · FY ${latest.financialYear}`
        : 'No confirmed Accounts filing found',
      icon: TrendingUp,
      tone: 'sky',
    },
    {
      label: 'Latest confirmed financial year',
      value: latest ? `FY ${latest.financialYear}` : 'Not available',
      detail: latest
        ? `Accounts filing ${latest.filingId} · confirmed data only`
        : 'No confirmed financial year found',
      icon: CalendarDays,
      tone: 'violet',
    },
    {
      label: 'Unique filings',
      value: summary.uniqueFilingCount.toLocaleString('en-IN'),
      detail:
        duplicateCount > 0
          ? `${duplicateCount} duplicate removed from ${summary.rawFilingCount} source records`
          : `${summary.rawFilingCount} source records`,
      icon: FileText,
      tone: 'amber',
    },
  ]

  return (
    <section aria-labelledby="financial-snapshot-heading">
      <div className="mb-3">
        <h2
          id="financial-snapshot-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          Financial snapshot
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Headline figures use confirmed Accounts filings only. Unverified and
          missing years are excluded.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <SummaryCard key={card.label} {...card} />
        ))}
      </div>
    </section>
  )
}
