import type { DataQualityReport } from '../../lib/dataQuality'
import { DataQualityIssueCard } from './DataQualityIssueCard'
import { DataQualityMethodology } from './DataQualityMethodology'
import { DataQualityOverview } from './DataQualityOverview'

interface DataQualitySectionProps {
  report: DataQualityReport
}

export function DataQualitySection({ report }: DataQualitySectionProps) {
  const { summary, issues, methodology } = report

  return (
    <section aria-labelledby="data-quality-heading" className="space-y-7">
      <div>
        <h2
          id="data-quality-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          Data quality
        </h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-500">
          How duplicates, missing years, revisions, unusual figures, and filing
          conflicts are handled. {summary.rawFilingCount} source records reduce
          to {summary.uniqueFilingCount} unique filings, with{' '}
          {summary.detectedAnomalyCount} detected anomalies.
        </p>
      </div>

      <section aria-labelledby="data-quality-summary-heading">
        <div className="mb-3">
          <h3
            id="data-quality-summary-heading"
            className="text-sm font-semibold tracking-tight text-slate-900"
          >
            Data-quality summary
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Counts derived from the processed filing pipeline.
          </p>
        </div>
        <DataQualityOverview summary={summary} />
      </section>

      <section
        aria-labelledby="data-quality-issues-heading"
        className="space-y-3"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3
              id="data-quality-issues-heading"
              className="text-sm font-semibold tracking-tight text-slate-900"
            >
              Data-quality cases explained
            </h3>
            <p className="mt-1 max-w-3xl text-xs leading-5 text-slate-500">
              Each card explains what the source reports, why it is notable, and
              what can and cannot be concluded. Detected anomalies are counted
              separately from duplicates, missing years, and revisions.
            </p>
          </div>
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600">
            {summary.issueCardCount} explanation cards ·{' '}
            {summary.detectedAnomalyCount} detected anomalies
          </span>
        </div>

        <div className="space-y-4">
          {issues.map((issue) => (
            <DataQualityIssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </section>

      <DataQualityMethodology items={methodology} />
    </section>
  )
}
