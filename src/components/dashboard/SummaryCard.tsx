import type { LucideIcon } from 'lucide-react'

export type SummaryCardTone = 'emerald' | 'sky' | 'violet' | 'amber'

export interface SummaryCardProps {
  label: string
  value: string
  detail: string
  icon: LucideIcon
  tone?: SummaryCardTone
}

const toneStyles: Record<
  SummaryCardTone,
  { bar: string; icon: string }
> = {
  emerald: {
    bar: 'bg-emerald-500',
    icon: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  },
  sky: {
    bar: 'bg-sky-500',
    icon: 'bg-sky-50 text-sky-700 ring-sky-600/10',
  },
  violet: {
    bar: 'bg-violet-500',
    icon: 'bg-violet-50 text-violet-700 ring-violet-600/10',
  },
  amber: {
    bar: 'bg-amber-500',
    icon: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  },
}

export function SummaryCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = 'emerald',
}: SummaryCardProps) {
  const styles = toneStyles[tone]

  return (
    <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1 ${styles.bar}`}
      />
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ${styles.icon}`}
        >
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {value}
      </p>
      <p className="mt-2 text-xs leading-5 text-slate-500">{detail}</p>
    </article>
  )
}
