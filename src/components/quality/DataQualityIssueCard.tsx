import type { DataQualityIssueCard as DataQualityIssue } from '../../lib/dataQuality'
import {
  DataQualityStatusBadge,
  getDataQualityStatusMeta,
} from './DataQualityStatusBadge'

interface DataQualityIssueCardProps {
  issue: DataQualityIssue
}

type SectionTone = 'slate' | 'amber' | 'emerald' | 'rose'

const sectionToneClass: Record<SectionTone, string> = {
  slate: 'border-slate-200 bg-slate-50/80',
  amber: 'border-amber-200/70 bg-amber-50/50',
  emerald: 'border-emerald-200/70 bg-emerald-50/50',
  rose: 'border-rose-200/70 bg-rose-50/40',
}

const sectionTitleClass: Record<SectionTone, string> = {
  slate: 'text-slate-600',
  amber: 'text-amber-800',
  emerald: 'text-emerald-800',
  rose: 'text-rose-800',
}

interface IssueSectionProps {
  title: string
  items: string[]
  tone: SectionTone
}

function IssueSection({ title, items, tone }: IssueSectionProps) {
  return (
    <div className={`rounded-xl border p-3 ${sectionToneClass[tone]}`}>
      <h4
        className={`text-[11px] font-semibold tracking-wide uppercase ${sectionTitleClass[tone]}`}
      >
        {title}
      </h4>
      <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-xs leading-5 text-slate-700 marker:text-slate-400 sm:text-sm sm:leading-6">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

export function DataQualityIssueCard({ issue }: DataQualityIssueCardProps) {
  const status = getDataQualityStatusMeta(issue.status)
  const titleId = `${issue.id}-title`

  return (
    <article
      aria-labelledby={titleId}
      className={`rounded-2xl border border-l-4 border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${status.accentClass}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <DataQualityStatusBadge status={issue.status} />
            {issue.financialYear ? (
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                FY {issue.financialYear}
              </span>
            ) : null}
          </div>

          <h3
            id={titleId}
            className="mt-2.5 text-sm font-semibold tracking-tight text-slate-900 sm:text-base"
          >
            {issue.title}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <span className="font-medium">
              {issue.filingIds.length === 1 ? 'Filing ID:' : 'Filing IDs:'}
            </span>
            {issue.filingIds.length > 0 ? (
              issue.filingIds.map((filingId) => (
                <code
                  key={filingId}
                  className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700"
                >
                  {filingId}
                </code>
              ))
            ) : (
              <span>None — no filing exists for this year</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <IssueSection
          title="What the source data reports"
          items={issue.sourceReports}
          tone="slate"
        />
        <IssueSection
          title="Why this is unusual"
          items={issue.whyUnusual}
          tone="amber"
        />
        <IssueSection
          title="What can safely be concluded"
          items={issue.canConclude}
          tone="emerald"
        />
        <IssueSection
          title="What cannot be concluded"
          items={issue.cannotConclude}
          tone="rose"
        />
      </div>
    </article>
  )
}
