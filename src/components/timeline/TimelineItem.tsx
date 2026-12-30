import { AlertTriangle, CalendarDays, ChevronDown } from 'lucide-react'
import { formatDisplayDate } from '../../lib/format'
import type { TimelineEventView } from '../../lib/timelineStory'
import { getAnomalyShortLabel } from '../../lib/timelineStory'
import { FilingDetail } from './FilingDetail'
import { FilingTypeBadge, getFilingTypeMeta } from './FilingTypeBadge'

interface TimelineItemProps {
  view: TimelineEventView
  expanded: boolean
  onToggle: (id: string) => void
}

const revisionBadgeClass: Record<'original' | 'revised', string> = {
  original: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  revised: 'bg-violet-50 text-violet-700 ring-violet-600/20',
}

export function TimelineItem({
  view,
  expanded,
  onToggle,
}: TimelineItemProps) {
  const meta = getFilingTypeMeta(view.form)
  const detailId = `filing-detail-${view.id}`

  return (
    <li className="relative pl-10 sm:pl-12">
      <span
        aria-hidden="true"
        className={`absolute top-5 left-[7px] size-4 rounded-full ring-4 ring-white sm:left-[11px] ${meta.dotClass}`}
      />

      <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
            <CalendarDays
              aria-hidden="true"
              className="size-3.5 text-slate-400"
            />
            Filed {formatDisplayDate(view.filedDate)}
          </span>
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700">
            {view.id}
          </code>
          {view.financialYear ? (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              FY {view.financialYear}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <FilingTypeBadge form={view.form} />
          {view.revisionRole ? (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${revisionBadgeClass[view.revisionRole]}`}
            >
              {view.revisionRole === 'original'
                ? 'Original filing'
                : 'Revised filing'}
            </span>
          ) : null}
          {view.anomalyCodes.map((code) => (
            <span
              key={code}
              className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-600/20 ring-inset"
            >
              <AlertTriangle aria-hidden="true" className="size-3" />
              {getAnomalyShortLabel(code)}
            </span>
          ))}
        </div>

        <h3 className="mt-3 text-sm font-semibold tracking-tight text-slate-900">
          {view.title}
        </h3>
        <p className="mt-1.5 text-sm leading-6 text-slate-600">
          {view.summary}
        </p>

        {view.warnings.length > 0 ? (
          <div className="mt-3 space-y-2">
            {view.warnings.map((warning) => (
              <div
                key={warning.code}
                role="note"
                className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs leading-5 text-amber-900"
              >
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-amber-600"
                />
                <div>
                  <p className="font-semibold">{warning.title}</p>
                  <p className="mt-0.5 text-amber-800">{warning.message}</p>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={expanded ? detailId : undefined}
          onClick={() => onToggle(view.id)}
          className="mt-4 flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
        >
          <span>{expanded ? 'Hide filing details' : 'View filing details'}</span>
          <ChevronDown
            aria-hidden="true"
            className={`size-4 shrink-0 text-slate-500 transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        {expanded ? (
          <div id={detailId} className="mt-4 border-t border-slate-200 pt-4">
            <FilingDetail view={view} />
          </div>
        ) : null}
      </article>
    </li>
  )
}
