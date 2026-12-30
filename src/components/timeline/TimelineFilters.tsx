import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import type {
  FinancialYearFilter,
  FilingTypeFilter,
  TimelineFilterOptions,
  TimelineFilterState,
} from '../../lib/timelineStory'

interface TimelineFiltersProps {
  filters: TimelineFilterState
  options: TimelineFilterOptions
  resultCount: number
  totalCount: number
  isFiltered: boolean
  onChange: (patch: Partial<TimelineFilterState>) => void
  onReset: () => void
}

const fieldLabelClass =
  'block text-xs font-medium tracking-wide text-slate-500 uppercase'
const controlClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-xs transition focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-60'

export function TimelineFilters({
  filters,
  options,
  resultCount,
  totalCount,
  isFiltered,
  onChange,
  onReset,
}: TimelineFiltersProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <SlidersHorizontal
            aria-hidden="true"
            className="size-4 text-slate-500"
          />
          Filter timeline
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={!isFiltered}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          Reset filters
        </button>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <label htmlFor="timeline-search" className={fieldLabelClass}>
            Search
          </label>
          <div className="relative mt-1.5">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
            />
            <input
              id="timeline-search"
              type="search"
              value={filters.query}
              onChange={(event) => onChange({ query: event.target.value })}
              placeholder="Search ID, lender, director, text…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-9 text-sm text-slate-700 shadow-xs transition placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 [&::-webkit-search-cancel-button]:hidden"
            />
            {filters.query.length > 0 ? (
              <button
                type="button"
                onClick={() => onChange({ query: '' })}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-slate-500"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <div>
          <label htmlFor="timeline-filing-type" className={fieldLabelClass}>
            Filing type
          </label>
          <select
            id="timeline-filing-type"
            value={filters.filingType}
            onChange={(event) =>
              onChange({
                filingType: event.target.value as FilingTypeFilter,
              })
            }
            className={controlClass}
          >
            <option value="all">All filing types</option>
            {options.filingTypes.map((form) => (
              <option key={form} value={form}>
                {form}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="timeline-financial-year" className={fieldLabelClass}>
            Financial year
          </label>
          <select
            id="timeline-financial-year"
            value={filters.financialYear}
            onChange={(event) =>
              onChange({
                financialYear: event.target.value as FinancialYearFilter,
              })
            }
            className={controlClass}
          >
            <option value="all">All financial years</option>
            {options.financialYears.map((year) => (
              <option key={year} value={year}>
                FY {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p
        aria-live="polite"
        className="mt-3 text-xs leading-5 text-slate-500"
      >
        Showing {resultCount} of {totalCount} filing events.
        {filters.financialYear !== 'all'
          ? ' Events without a financial year are excluded while a specific year is selected.'
          : ''}
      </p>
    </div>
  )
}
