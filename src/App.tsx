import { useMemo } from 'react'
import { FinancialCharts } from './components/charts/FinancialCharts'
import { CompanyOverview } from './components/dashboard/CompanyOverview'
import { SummaryCards } from './components/dashboard/SummaryCards'
import { JsonDownloadCard } from './components/dataset/JsonDownloadCard'
import { AppHeader } from './components/layout/AppHeader'
import { FictionDisclaimer } from './components/layout/FictionDisclaimer'
import { SectionNav } from './components/layout/SectionNav'
import { DataQualitySection } from './components/quality/DataQualitySection'
import { CompanyTimeline } from './components/timeline/CompanyTimeline'
import { useCompanyFilings } from './hooks/useCompanyFilings'
import { buildFinancialChartData } from './lib/chartData'
import { buildCompanySummary } from './lib/companySummary'
import { buildDataQualityReport } from './lib/dataQuality'
import {
  buildTimelineViews,
  getTimelineFilterOptions,
} from './lib/timelineStory'

function App() {
  const processed = useCompanyFilings()
  const summary = useMemo(
    () => buildCompanySummary(processed),
    [processed],
  )
  const chartData = useMemo(
    () => buildFinancialChartData(processed),
    [processed],
  )
  const timelineEvents = useMemo(
    () => buildTimelineViews(processed),
    [processed],
  )
  const timelineFilterOptions = useMemo(
    () => getTimelineFilterOptions(timelineEvents),
    [timelineEvents],
  )
  const dataQualityReport = useMemo(
    () => buildDataQualityReport(processed),
    [processed],
  )

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-teal-300"
      >
        Skip to main content
      </a>

      <AppHeader companyName={processed.company} />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 space-y-7 px-4 py-6 focus:outline-none sm:px-6 lg:px-8 lg:py-8"
      >
        <SectionNav />
        <FictionDisclaimer companyName={processed.company} />
        <div id="source-dataset" className="scroll-mt-32 sm:scroll-mt-24">
          <JsonDownloadCard />
        </div>
        <div id="financial-snapshot" className="scroll-mt-32 sm:scroll-mt-24">
          <SummaryCards summary={summary} />
        </div>
        <div id="financial-trends" className="scroll-mt-32 sm:scroll-mt-24">
          <FinancialCharts data={chartData} />
        </div>
        <div id="company-overview" className="scroll-mt-32 sm:scroll-mt-24">
          <CompanyOverview overview={summary.overview} />
        </div>
        <div id="company-timeline" className="scroll-mt-32 sm:scroll-mt-24">
          <CompanyTimeline
            events={timelineEvents}
            filterOptions={timelineFilterOptions}
          />
        </div>
        <div id="data-quality" className="scroll-mt-32 sm:scroll-mt-24">
          <DataQualitySection report={dataQualityReport} />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs leading-5 text-slate-500 sm:px-6 lg:px-8">
          Source:{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700">
            filings.json
          </code>{' '}
          · Synthetic demonstration data. All company details and figures are
          fictional.
        </div>
      </footer>
    </div>
  )
}

export default App
