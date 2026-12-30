import {
  AlertTriangle,
  BadgeInfo,
  CalendarX,
  CircleAlert,
  ClipboardCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { DataQualityIssueStatus } from '../../lib/dataQuality'

interface StatusMeta {
  label: string
  badgeClass: string
  accentClass: string
  icon: LucideIcon
}

const statusMeta: Record<DataQualityIssueStatus, StatusMeta> = {
  resolved: {
    label: 'Resolved in processing',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    accentClass: 'border-l-emerald-500',
    icon: ClipboardCheck,
  },
  informational: {
    label: 'Informational · revised',
    badgeClass: 'bg-violet-50 text-violet-700 ring-violet-600/20',
    accentClass: 'border-l-violet-500',
    icon: BadgeInfo,
  },
  missing: {
    label: 'Missing data',
    badgeClass: 'bg-slate-100 text-slate-700 ring-slate-500/20',
    accentClass: 'border-l-slate-400',
    icon: CalendarX,
  },
  unverified: {
    label: 'Warning · unverified',
    badgeClass: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    accentClass: 'border-l-amber-500',
    icon: AlertTriangle,
  },
  unresolved: {
    label: 'Unresolved conflict',
    badgeClass: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    accentClass: 'border-l-rose-500',
    icon: CircleAlert,
  },
}

export function getDataQualityStatusMeta(
  status: DataQualityIssueStatus,
): StatusMeta {
  return statusMeta[status]
}

interface DataQualityStatusBadgeProps {
  status: DataQualityIssueStatus
}

export function DataQualityStatusBadge({
  status,
}: DataQualityStatusBadgeProps) {
  const meta = statusMeta[status]
  const Icon = meta.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${meta.badgeClass}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {meta.label}
    </span>
  )
}
