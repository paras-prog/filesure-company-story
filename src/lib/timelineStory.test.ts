import { describe, expect, it } from 'vitest'
import { companyFilingsDataset } from '../data/companyFilings'
import { processCompanyFilings } from './processFilings'
import type {
  TimelineEventView,
  TimelineFilterState,
} from './timelineStory'
import {
  EMPTY_TIMELINE_FILTERS,
  buildTimelineViews,
  filterTimelineEvents,
  getTimelineEmptyState,
  getTimelineFilterOptions,
  hasActiveTimelineFilters,
} from './timelineStory'

const ALL_FILING_TYPES = [
  'Incorporation',
  'Accounts',
  'Annual return',
  'Share allotment',
  'Loan registered',
  'Loan repaid',
  'Director left',
  'Director joined',
] as const

function createTimeline() {
  const processed = processCompanyFilings(companyFilingsDataset)
  return {
    processed,
    events: buildTimelineViews(processed),
  }
}

function applyFilters(
  events: TimelineEventView[],
  patch: Partial<TimelineFilterState>,
) {
  return filterTimelineEvents(events, { ...EMPTY_TIMELINE_FILTERS, ...patch })
}

function findEvent(events: TimelineEventView[], id: string) {
  return events.find((event) => event.id === id)!
}

function getFact(view: TimelineEventView, label: string) {
  return view.facts.find((fact) => fact.label === label)?.value
}

describe('buildTimelineViews', () => {
  it('represents all 18 unique filing events exactly once', () => {
    const { processed, events } = createTimeline()

    expect(events).toHaveLength(18)
    expect(new Set(events.map((event) => event.id)).size).toBe(18)
    expect(events.map((event) => event.id)).toEqual(
      processed.timeline.map((event) => event.id),
    )

    expect(events.filter((event) => event.id === 'S1081')).toHaveLength(1)
    expect(new Set(events.map((event) => event.form))).toEqual(
      new Set(ALL_FILING_TYPES),
    )

    for (const view of events) {
      expect(view.title.length).toBeGreaterThan(0)
      expect(view.summary.length).toBeGreaterThan(0)
      expect(view.facts.length).toBeGreaterThan(0)
      expect(
        getFact(
          view,
          view.form === 'Incorporation'
            ? 'Incorporation date (as filed)'
            : 'Filed date',
        ),
      ).toBeDefined()
    }
  })

  it('keeps chronological order and deterministic ordering for same-day events', () => {
    const { events } = createTimeline()
    const dates = events.map((event) => event.filedDate)
    const sortedDates = [...dates].sort((left, right) =>
      left.localeCompare(right),
    )

    expect(dates).toEqual(sortedDates)
    expect(events[0].id).toBe('S1001')
    expect(events[0].filedDate).toBe('2016-07-11')
    expect(events.at(-1)?.id).toBe('S1266')

    const directorEvents = events.filter(
      (event) =>
        event.form === 'Director left' || event.form === 'Director joined',
    )
    expect(directorEvents.map((event) => event.id)).toEqual(['S1130', 'S1131'])
    expect(directorEvents.every((event) => event.filedDate === '2020-12-02')).toBe(
      true,
    )

    const repaidIndex = events.findIndex((event) => event.id === 'S1190')
    const registeredIndex = events.findIndex((event) => event.id === 'S1102')
    expect(repaidIndex).toBeLessThan(registeredIndex)
  })

  it('never attaches a financial year to event filings that have none', () => {
    const { events } = createTimeline()
    const noYearEvents = events.filter(
      (event) => event.event.financialYear === null,
    )

    expect(noYearEvents.map((event) => event.id)).toEqual([
      'S1001',
      'S1077',
      'S1190',
      'S1102',
      'S1130',
      'S1131',
    ])

    for (const view of noYearEvents) {
      expect(view.financialYear).toBeNull()
      expect(getFact(view, 'Financial year')).toBeUndefined()
    }

    const fy2019_20 = events.filter(
      (event) => event.financialYear === '2019-20',
    )
    expect(fy2019_20.map((event) => event.id)).toEqual(['S1129'])
  })

  it('keeps the original and revised FY 2021-22 filings distinguishable', () => {
    const { events } = createTimeline()
    const original = findEvent(events, 'S1166')
    const revised = findEvent(events, 'S1171')

    expect(original.financialYear).toBe('2021-22')
    expect(revised.financialYear).toBe('2021-22')
    expect(original.revisionRole).toBe('original')
    expect(revised.revisionRole).toBe('revised')
    expect(original.summary).toContain('Original Accounts filing')
    expect(revised.summary).toContain('Revised Accounts filing')
    expect(getFact(original, 'Later revised filing S1171')).toBe(
      'Revenue ₹412.9 L · Profit ₹29.8 L',
    )
    expect(getFact(revised, 'Original filing S1166')).toBe(
      'Revenue ₹402.9 L · Profit ₹31.5 L',
    )
    expect(getFact(revised, 'Revision status')).toContain(
      'Revised filing — primary value',
    )
    expect(getFact(revised, 'Filing note')).toBe('Revised')

    expect(events.findIndex((event) => event.id === 'S1166')).toBeLessThan(
      events.findIndex((event) => event.id === 'S1171'),
    )
  })

  it('attaches anomaly warnings to the appropriate events', () => {
    const { events } = createTimeline()
    const s1239 = findEvent(events, 'S1239')
    const s1102 = findEvent(events, 'S1102')
    const s1190 = findEvent(events, 'S1190')
    const s1014 = findEvent(events, 'S1014')

    expect(s1014.warnings).toHaveLength(0)
    expect(s1014.anomalyCodes).toEqual([])

    expect(s1239.warnings.map((warning) => warning.code)).toEqual([
      'UNIT_SCALE_SUSPECTED',
    ])
    expect(s1239.warnings[0].message).toContain('marked unverified')
    expect(s1239.warnings[0].message).toContain('not been corrected')
    expect(s1239.anomalyCodes).toEqual(['UNIT_SCALE_SUSPECTED'])
    expect(getFact(s1239, 'Data status')).toBe(
      'Unverified — unit-scale warning',
    )
    expect(getFact(s1239, 'Revenue (as filed)')).toBe('8.91 lakhs')

    expect(s1102.warnings.map((warning) => warning.code)).toEqual([
      'LOAN_FILING_DATE_CONFLICT',
    ])
    expect(s1190.warnings.map((warning) => warning.code)).toEqual([
      'LOAN_FILING_DATE_CONFLICT',
    ])
    for (const loanView of [s1102, s1190]) {
      const warning = loanView.warnings[0]
      expect(warning.message).toContain('filing-date conflict only')
      expect(warning.message).toContain(
        'does not establish when the loan was actually registered or repaid',
      )
      expect(warning.message).not.toMatch(/repayment happened before/i)
      expect(getFact(loanView, 'Lender')).toBe('Sample Bank')
      expect(getFact(loanView, 'Amount')).toBe('₹1,20,00,000')
    }

    expect(getFact(s1102, 'Filing action')).toBe('Loan registered')
    expect(getFact(s1190, 'Filing action')).toBe('Loan repaid')
    expect(getFact(s1190, 'Filed date')).toBe('30 Jun 2019')
    expect(getFact(s1102, 'Filed date')).toBe('20 Jan 2020')
  })

  it('builds filing-specific details without inventing missing values', () => {
    const { events } = createTimeline()

    const incorporation = findEvent(events, 'S1001')
    expect(getFact(incorporation, 'Company name')).toBe(
      companyFilingsDataset.company,
    )
    expect(getFact(incorporation, 'Directors at incorporation')).toBe(
      'Meera Joshi, Arvind Rao',
    )
    expect(getFact(incorporation, 'Initial capital')).toBe('₹1,00,000')
    expect(getFact(incorporation, 'Incorporation date (as filed)')).toBe(
      '11 Jul 2016',
    )

    const s1081 = findEvent(events, 'S1081')
    expect(getFact(s1081, 'Source date as filed')).toBe(
      '29/10/2019 (normalized to 29 Oct 2019)',
    )
    expect(getFact(s1081, 'Filed date')).toBe('29 Oct 2019')

    const annualReturn = findEvent(events, 'S1015')
    expect(getFact(annualReturn, 'Reported shareholders')).toBe('2')
    expect(getFact(annualReturn, 'Financial year')).toBe('FY 2016-17')

    const allotment = findEvent(events, 'S1077')
    expect(getFact(allotment, 'Shares allotted')).toBe('15,000')
    expect(getFact(allotment, 'Amount raised')).toBe('₹45,00,000')

    const rupeesAccounts = findEvent(events, 'S1014')
    expect(getFact(rupeesAccounts, 'Revenue (as filed)')).toBe(
      '18,40,000 rupees',
    )
    expect(getFact(rupeesAccounts, 'Revenue (normalized)')).toBe('₹18.4 L')
    expect(getFact(rupeesAccounts, 'Profit (normalized)')).toBe('-₹3.1 L')
    expect(rupeesAccounts.summary).toContain('a loss of ₹3.1 L')

    const croreAccounts = findEvent(events, 'S1204')
    expect(getFact(croreAccounts, 'Revenue (as filed)')).toBe('6.38 crores')
    expect(getFact(croreAccounts, 'Revenue (normalized)')).toBe('₹638 L')
    expect(getFact(croreAccounts, 'Profit (normalized)')).toBe('₹54 L')

    const left = findEvent(events, 'S1130')
    expect(getFact(left, 'Director')).toBe('Arvind Rao')
    expect(getFact(left, 'Action')).toBe('Left the board')

    const joined = findEvent(events, 'S1131')
    expect(getFact(joined, 'Director')).toBe('Farah Khan')
    expect(getFact(joined, 'Action')).toBe('Joined the board')
  })
})

describe('filterTimelineEvents', () => {
  it('filters by each filing type', () => {
    const { events } = createTimeline()

    for (const form of ALL_FILING_TYPES) {
      const filtered = applyFilters(events, { filingType: form })
      expect(filtered.length).toBeGreaterThan(0)
      expect(filtered.every((event) => event.form === form)).toBe(true)
    }

    expect(applyFilters(events, { filingType: 'Accounts' })).toHaveLength(9)
    expect(
      applyFilters(events, { filingType: 'Director left' }).map(
        (event) => event.id,
      ),
    ).toEqual(['S1130'])
  })

  it('filters by financial year and excludes events without a financial year', () => {
    const { events } = createTimeline()

    expect(
      applyFilters(events, { financialYear: '2021-22' }).map(
        (event) => event.id,
      ),
    ).toEqual(['S1166', 'S1171'])

    expect(
      applyFilters(events, { financialYear: '2016-17' }).map(
        (event) => event.id,
      ),
    ).toEqual(['S1014', 'S1015'])

    expect(applyFilters(events, { financialYear: '2020-21' })).toEqual([])
    expect(
      applyFilters(events, {
        filingType: 'Director left',
        financialYear: '2019-20',
      }),
    ).toEqual([])

    expect(
      applyFilters(events, {
        filingType: 'Accounts',
        financialYear: '2019-20',
      }).map((event) => event.id),
    ).toEqual(['S1129'])
  })

  it('searches by filing ID and relevant text, including combined filters', () => {
    const { events } = createTimeline()

    expect(
      applyFilters(events, { query: 's1239' }).map((event) => event.id),
    ).toEqual(['S1239'])

    expect(
      applyFilters(events, { query: 'S1171' }).map((event) => event.id),
    ).toEqual(['S1171'])

    expect(
      applyFilters(events, { query: 'Sample Bank' }).map(
        (event) => event.id,
      ),
    ).toEqual(['S1190', 'S1102'])

    expect(
      applyFilters(events, { query: 'loan sample' }).map(
        (event) => event.id,
      ),
    ).toEqual(['S1190', 'S1102'])

    expect(
      applyFilters(events, { query: 'meera joshi' }).map(
        (event) => event.id,
      ),
    ).toEqual(['S1001'])

    expect(
      applyFilters(events, { query: '29/10/2019' }).map(
        (event) => event.id,
      ),
    ).toEqual(['S1081'])

    expect(
      applyFilters(events, { query: 'unit-scale warning' }).map(
        (event) => event.id,
      ),
    ).toEqual(['S1239'])

    expect(
      applyFilters(events, { query: 'revised' }).map((event) => event.id),
    ).toEqual(['S1166', 'S1171'])

    expect(
      applyFilters(events, {
        filingType: 'Accounts',
        query: 'S1171',
      }).map((event) => event.id),
    ).toEqual(['S1171'])

    expect(
      applyFilters(events, {
        filingType: 'Loan registered',
        query: 'S1190',
      }),
    ).toEqual([])

    expect(
      applyFilters(events, {
        financialYear: '2021-22',
        query: 'S1166',
      }).map((event) => event.id),
    ).toEqual(['S1166'])

    expect(applyFilters(events, { query: 'no-such-filing-xyz' })).toEqual([])
  })

  it('returns all events for empty filters and reports active filters', () => {
    const { events } = createTimeline()

    expect(filterTimelineEvents(events, EMPTY_TIMELINE_FILTERS)).toEqual(
      events,
    )
    expect(hasActiveTimelineFilters(EMPTY_TIMELINE_FILTERS)).toBe(false)
    expect(
      hasActiveTimelineFilters({ ...EMPTY_TIMELINE_FILTERS, query: '   ' }),
    ).toBe(false)
    expect(
      hasActiveTimelineFilters({ ...EMPTY_TIMELINE_FILTERS, filingType: 'Accounts' }),
    ).toBe(true)
    expect(
      hasActiveTimelineFilters({
        ...EMPTY_TIMELINE_FILTERS,
        financialYear: '2021-22',
      }),
    ).toBe(true)
    expect(
      hasActiveTimelineFilters({ ...EMPTY_TIMELINE_FILTERS, query: 'S1239' }),
    ).toBe(true)
  })
})

describe('getTimelineEmptyState', () => {
  it('explains when matching filing types have no financial year for the selected year', () => {
    const { events } = createTimeline()
    const filters: TimelineFilterState = {
      filingType: 'Director left',
      financialYear: '2021-22',
      query: '',
    }

    expect(filterTimelineEvents(events, filters)).toEqual([])
    expect(getTimelineEmptyState(events, filters)).toEqual({
      description:
        'Director left events have no financial year recorded, so they cannot match FY 2021-22. Clear the financial year filter to see 1 matching event.',
      clearFinancialYearCount: 1,
    })
  })

  it('reports multiple matching year-less events when the type filter is all', () => {
    const { events } = createTimeline()
    const filters: TimelineFilterState = {
      filingType: 'all',
      financialYear: '2021-22',
      query: 'Sample Bank',
    }

    expect(getTimelineEmptyState(events, filters)).toEqual({
      description:
        'These matching events have no financial year recorded, so they cannot match FY 2021-22. Clear the financial year filter to see 2 matching events.',
      clearFinancialYearCount: 2,
    })
  })

  it('falls back to generic guidance when clearing the year would not produce matches', () => {
    const { events } = createTimeline()
    const filters: TimelineFilterState = {
      filingType: 'Accounts',
      financialYear: '2021-22',
      query: 'no-such-filing-xyz',
    }

    expect(getTimelineEmptyState(events, filters)).toEqual({
      description:
        'Try a different filing type, financial year, or search term. Events without a financial year are excluded when a specific year is selected.',
      clearFinancialYearCount: null,
    })
  })
})

describe('getTimelineFilterOptions', () => {
  it('offers all filing types and reported financial years only', () => {
    const { events } = createTimeline()
    const options = getTimelineFilterOptions(events)

    expect(new Set(options.filingTypes)).toEqual(new Set(ALL_FILING_TYPES))
    expect(options.filingTypes).toHaveLength(8)
    expect(options.financialYears).toEqual([
      '2016-17',
      '2017-18',
      '2018-19',
      '2019-20',
      '2021-22',
      '2022-23',
      '2023-24',
      '2024-25',
    ])
    expect(options.financialYears).not.toContain('2020-21')
  })
})
