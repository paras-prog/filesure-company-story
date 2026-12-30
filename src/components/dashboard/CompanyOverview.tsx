import { CalendarRange, Landmark, Users } from 'lucide-react'
import type { CompanyOverview as CompanyOverviewData } from '../../lib/companySummary'
import { formatDisplayDate, formatInr } from '../../lib/format'

interface CompanyOverviewProps {
  overview: CompanyOverviewData
}

export function CompanyOverview({ overview }: CompanyOverviewProps) {
  const reportingWindow =
    overview.firstFinancialYear && overview.latestFinancialYear
      ? `FY ${overview.firstFinancialYear} – FY ${overview.latestFinancialYear}`
      : 'Not available'

  return (
    <section aria-labelledby="company-overview-heading">
      <div className="mb-3">
        <h2
          id="company-overview-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          Company overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Incorporation facts and reporting coverage recorded in the filing
          dataset.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Landmark aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Incorporation profile
              </h3>
              <p className="text-xs text-slate-500">
                Details from the incorporation filing
                {overview.incorporationFilingId
                  ? ` · ${overview.incorporationFilingId}`
                  : ''}
              </p>
            </div>
          </div>

          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Legal name
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {overview.companyName}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Incorporated
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {overview.incorporationFiledDate
                  ? formatDisplayDate(overview.incorporationFiledDate)
                  : 'Not available'}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Directors at incorporation
              </dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {overview.directorsAtIncorporation.length > 0 ? (
                  overview.directorsAtIncorporation.map((director) => (
                    <span
                      key={director}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      <Users
                        aria-hidden="true"
                        className="size-3.5 text-slate-500"
                      />
                      {director}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-500">Not available</span>
                )}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                Initial capital
              </dt>
              <dd className="mt-1 text-sm font-medium text-slate-900">
                {overview.initialCapitalInr !== null
                  ? formatInr(overview.initialCapitalInr)
                  : 'Not available'}
              </dd>
            </div>
          </dl>
        </article>

        <aside className="rounded-2xl bg-slate-900 p-6 text-slate-100 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-teal-300">
              <CalendarRange aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Reporting coverage
              </h3>
              <p className="text-xs text-slate-400">
                Accounts filings by financial year
              </p>
            </div>
          </div>

          <dl className="mt-6 space-y-4">
            <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-3">
              <dt className="text-xs text-slate-400">Reporting window</dt>
              <dd className="text-right text-sm font-medium text-white">
                {reportingWindow}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-3">
              <dt className="text-xs text-slate-400">Accounts years on file</dt>
              <dd className="text-sm font-semibold text-white">
                {overview.accountsYearsAvailable}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-3">
              <dt className="text-xs text-slate-400">Confirmed years</dt>
              <dd className="text-sm font-semibold text-teal-300">
                {overview.confirmedYearCount}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs text-slate-400">Missing years</dt>
              <dd className="text-right text-sm font-medium text-amber-300">
                {overview.missingFinancialYears.length > 0
                  ? overview.missingFinancialYears
                      .map((year) => `FY ${year}`)
                      .join(', ')
                  : 'None'}
              </dd>
            </div>
          </dl>

          {overview.unverifiedYearCount > 0 ? (
            <p className="mt-5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs leading-5 text-slate-300">
              {overview.unverifiedYearCount} financial{' '}
              {overview.unverifiedYearCount === 1 ? 'year is' : 'years are'}{' '}
              marked unverified and excluded from confirmed headline metrics.
            </p>
          ) : null}
        </aside>
      </div>
    </section>
  )
}
