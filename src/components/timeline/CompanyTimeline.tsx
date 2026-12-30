import { useMemo, useState } from 'react'
import { Info, Inbox, RotateCcw } from 'lucide-react'
import type {
  TimelineEventView,
  TimelineFilterOptions,
  TimelineFilterState,
} from '../../lib/timelineStory'
import {
  EMPTY_TIMELINE_FILTERS,
  filterTimelineEvents,
  getTimelineEmptyState,
  hasActiveTimelineFilters,
} from '../../lib/timelineStory'
import { TimelineFilters } from './TimelineFilters'
import { TimelineItem } from './TimelineItem'

interface CompanyTimelineProps {
  events: TimelineEventView[]
  filterOptions: TimelineFilterOptions
}

export function CompanyTimeline({
  events,
  filterOptions,
}: CompanyTimelineProps) {
  const [filters, setFilters] =
    useState<TimelineFilterState>(EMPTY_TIMELINE_FILTERS)
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  )

  const filteredEvents = useMemo(
    () => filterTimelineEvents(events, filters),
    [events, filters],
  )
  const emptyState = useMemo(
    () =>
      filteredEvents.length === 0
        ? getTimelineEmptyState(events, filters)
        : null,
    [events, filters, filteredEvents.length],
  )
  const isFiltered = hasActiveTimelineFilters(filters)

  function handleFilterChange(patch: Partial<TimelineFilterState>) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function handleReset() {
    setFilters({ ...EMPTY_TIMELINE_FILTERS })
  }

  function handleToggle(id: string) {
    setExpandedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <section aria-labelledby="company-timeline-heading" className="space-y-4">
      <div>
        <h2
          id="company-timeline-heading"
          className="text-base font-semibold tracking-tight text-slate-900"
        >
          Company timeline
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          All {events.length} unique filing events in chronological order, with
          plain-English explanations and the original filing details.
        </p>
      </div>

      <TimelineFilters
        filters={filters}
        options={filterOptions}
        resultCount={filteredEvents.length}
        totalCount={events.length}
        isFiltered={isFiltered}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {filteredEvents.length > 0 ? (
        <div className="relative">
          <span
            aria-hidden="true"
            className="absolute top-4 bottom-4 left-[15px] w-px bg-slate-200 sm:left-[19px]"
          />
          <ol
            aria-label="Company filing events"
            className="relative space-y-4"
          >
            {filteredEvents.map((event) => (
              <TimelineItem
                key={event.id}
                view={event}
                expanded={expandedIds.has(event.id)}
                onToggle={handleToggle}
              />
            ))}
          </ol>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
          <Inbox aria-hidden="true" className="mx-auto size-8 text-slate-300" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            No filings match these filters
          </h3>
          <p className="mx-auto mt-1 max-w-lg text-sm leading-6 text-slate-500">
            {emptyState?.description}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {emptyState?.clearFinancialYearCount !== null &&
            emptyState ? (
              <button
                type="button"
                onClick={() => handleFilterChange({ financialYear: 'all' })}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
              >
                Clear financial year
              </button>
            ) : null}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
            >
              <RotateCcw aria-hidden="true" className="size-3.5" />
              Reset filters
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 text-xs leading-5 text-slate-600 shadow-sm">
        <Info
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-slate-400"
        />
        <div className="space-y-1">
          <p>
            <span className="font-medium text-slate-800">
              Dates are filing dates:
            </span>{' '}
            they show when a record was filed, not necessarily when the
            underlying event happened.
          </p>
          <p>
            <span className="font-medium text-slate-800">Duplicates:</span>{' '}
            S1081 appears once because its two records are exact duplicates
            with different date formats (29/10/2019 and 2019-10-29).
          </p>
          <p>
            <span className="font-medium text-slate-800">Revisions:</span> FY
            2021-22 keeps both S1166 (original) and S1171 (revised) as separate
            events. S1171 is the primary figure for that year.
          </p>
          <p>
            <span className="font-medium text-slate-800">Warnings:</span> loan
            filing-date conflict warnings do not establish when the loan was
            actually registered or repaid.
          </p>
        </div>
      </div>
    </section>
  )
}
