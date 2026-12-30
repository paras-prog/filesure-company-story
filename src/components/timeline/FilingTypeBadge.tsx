import {
  BadgeIndianRupee,
  Banknote,
  ClipboardList,
  FileText,
  HandCoins,
  Landmark,
  UserMinus,
  UserPlus,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { FilingForm } from '../../types/filings'

interface FilingTypeMeta {
  icon: LucideIcon
  badgeClass: string
  dotClass: string
}

const filingTypeMeta: Record<FilingForm, FilingTypeMeta> = {
  Incorporation: {
    icon: Landmark,
    badgeClass: 'bg-violet-50 text-violet-700 ring-violet-600/10',
    dotClass: 'bg-violet-500',
  },
  Accounts: {
    icon: FileText,
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
    dotClass: 'bg-emerald-500',
  },
  'Annual return': {
    icon: ClipboardList,
    badgeClass: 'bg-sky-50 text-sky-700 ring-sky-600/10',
    dotClass: 'bg-sky-500',
  },
  'Share allotment': {
    icon: BadgeIndianRupee,
    badgeClass: 'bg-indigo-50 text-indigo-700 ring-indigo-600/10',
    dotClass: 'bg-indigo-500',
  },
  'Loan registered': {
    icon: Banknote,
    badgeClass: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    dotClass: 'bg-amber-500',
  },
  'Loan repaid': {
    icon: HandCoins,
    badgeClass: 'bg-teal-50 text-teal-700 ring-teal-600/10',
    dotClass: 'bg-teal-500',
  },
  'Director left': {
    icon: UserMinus,
    badgeClass: 'bg-rose-50 text-rose-700 ring-rose-600/10',
    dotClass: 'bg-rose-500',
  },
  'Director joined': {
    icon: UserPlus,
    badgeClass: 'bg-cyan-50 text-cyan-700 ring-cyan-600/10',
    dotClass: 'bg-cyan-500',
  },
}

export function getFilingTypeMeta(form: FilingForm): FilingTypeMeta {
  return filingTypeMeta[form]
}

interface FilingTypeBadgeProps {
  form: FilingForm
}

export function FilingTypeBadge({ form }: FilingTypeBadgeProps) {
  const meta = filingTypeMeta[form]
  const Icon = meta.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${meta.badgeClass}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {form}
    </span>
  )
}
