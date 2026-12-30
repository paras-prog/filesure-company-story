import type {
  AnomalyCode,
  CompanyEvent,
  DataAnomaly,
  FilingForm,
  NormalizedAccountsFiling,
  ProcessedCompanyFilings,
  ResolvedAccountsYear,
  RevisionRole,
} from '../types/filings'
import { compareFinancialYears } from './accounts'
import {
  formatDisplayDate,
  formatInr,
  formatLakhs,
  formatNumber,
} from './format'

export interface TimelineDetailFact {
  label: string
  value: string
  wide?: boolean
}

export interface TimelineEventView {
  event: CompanyEvent
  id: string
  form: FilingForm
  title: string
  summary: string
  filedDate: string
  financialYear: string | null
  revisionRole: RevisionRole | null
  facts: TimelineDetailFact[]
  warnings: DataAnomaly[]
  anomalyCodes: AnomalyCode[]
  searchText: string
}

export type FilingTypeFilter = FilingForm | 'all'
export type FinancialYearFilter = string | 'all'

export interface TimelineFilterState {
  filingType: FilingTypeFilter
  financialYear: FinancialYearFilter
  query: string
}

export const EMPTY_TIMELINE_FILTERS: TimelineFilterState = {
  filingType: 'all',
  financialYear: 'all',
  query: '',
}

export interface TimelineEmptyState {
  description: string
  /** Number of matches revealed by clearing the financial-year filter. */
  clearFinancialYearCount: number | null
}

export interface TimelineFilterOptions {
  filingTypes: FilingForm[]
  financialYears: string[]
}

const FILING_TITLES: Record<FilingForm, string> = {
  Incorporation: 'Incorporation',
  Accounts: 'Accounts filed',
  'Annual return': 'Annual return filed',
  'Share allotment': 'Share allotment',
  'Loan registered': 'Loan registered',
  'Loan repaid': 'Loan repaid',
  'Director left': 'Director left',
  'Director joined': 'Director joined',
}

export function getAnomalyShortLabel(code: AnomalyCode): string {
  switch (code) {
    case 'UNIT_SCALE_SUSPECTED':
      return 'Unit-scale warning'
    case 'LOAN_FILING_DATE_CONFLICT':
      return 'Filing-date conflict'
  }
}

function formatProfitPhrase(profitLakhs: number): string {
  return profitLakhs < 0
    ? `a loss of ${formatLakhs(Math.abs(profitLakhs))}`
    : `a profit of ${formatLakhs(profitLakhs)}`
}

function getAccountsSummary(
  event: CompanyEvent,
  normalized: NormalizedAccountsFiling | undefined,
): string {
  if (!normalized) {
    return 'Accounts filing recorded for this financial year.'
  }

  const values = `revenue of ${formatLakhs(normalized.revenueLakhs)} and ${formatProfitPhrase(normalized.profitLakhs)}`

  if (event.revisionRole === 'revised') {
    return `Revised Accounts filing for FY ${normalized.financialYear}, used as the primary figure for that year. It reports ${values}.`
  }

  if (event.revisionRole === 'original') {
    return `Original Accounts filing for FY ${normalized.financialYear}. It reports ${values}; a later revised filing provides the primary figure for this year.`
  }

  if (event.anomalyCodes.includes('UNIT_SCALE_SUSPECTED')) {
    return `Accounts filing for FY ${normalized.financialYear} reports ${values} as filed. The record is flagged with a unit-scale warning and treated as unverified.`
  }

  return `Accounts filing for FY ${normalized.financialYear} reports ${values}.`
}

function getSummary(
  event: CompanyEvent,
  normalized: NormalizedAccountsFiling | undefined,
  companyName: string,
): string {
  const filing = event.filing

  switch (filing.form) {
    case 'Incorporation': {
      const directors =
        filing.directors.length > 0
          ? ` ${filing.directors.join(' and ')} as initial ${
              filing.directors.length === 1 ? 'director' : 'directors'
            } and`
          : ''
      return `Incorporation filing for ${companyName} records${directors} initial capital of ${formatInr(filing.capital_inr)}.`
    }
    case 'Accounts':
      return getAccountsSummary(event, normalized)
    case 'Annual return':
      return `Annual return filing for FY ${filing.financial_year} reports ${formatNumber(filing.shareholders)} ${
        filing.shareholders === 1 ? 'shareholder' : 'shareholders'
      }.`
    case 'Share allotment':
      return `Share allotment filing records ${formatNumber(filing.shares)} shares allotted and ${formatInr(filing.raised_inr)} raised.`
    case 'Loan registered':
      return `Loan registration filing records a loan of ${formatInr(filing.amount_inr)} from ${filing.lender}.`
    case 'Loan repaid':
      return `Loan repayment filing records ${formatInr(filing.amount_inr)} repaid to ${filing.lender}.`
    case 'Director left':
      return `Filing records that ${filing.name} left the board as a director.`
    case 'Director joined':
      return `Filing records that ${filing.name} joined the board as a director.`
  }
}

function buildFacts(
  processed: ProcessedCompanyFilings,
  event: CompanyEvent,
  normalized: NormalizedAccountsFiling | undefined,
  resolved: ResolvedAccountsYear | undefined,
  warnings: DataAnomaly[],
): TimelineDetailFact[] {
  const filing = event.filing
  const facts: TimelineDetailFact[] = [
    {
      label:
        filing.form === 'Incorporation'
          ? 'Incorporation date (as filed)'
          : 'Filed date',
      value: formatDisplayDate(event.filedDate),
    },
  ]

  if (event.sourceFiledDate !== event.filedDate) {
    facts.push({
      label: 'Source date as filed',
      value: `${event.sourceFiledDate} (normalized to ${formatDisplayDate(event.filedDate)})`,
      wide: true,
    })
  }

  if (event.financialYear) {
    facts.push({
      label: 'Financial year',
      value: `FY ${event.financialYear}`,
    })
  }

  switch (filing.form) {
    case 'Incorporation':
      facts.push(
        {
          label: 'Company name',
          value: processed.company,
          wide: true,
        },
        {
          label: 'Directors at incorporation',
          value:
            filing.directors.length > 0
              ? filing.directors.join(', ')
              : 'Not available',
          wide: true,
        },
        {
          label: 'Initial capital',
          value: formatInr(filing.capital_inr),
        },
      )
      break

    case 'Accounts': {
      if (normalized) {
        facts.push(
          {
            label: 'Revenue (as filed)',
            value: `${formatNumber(normalized.revenueAsFiled)} ${normalized.unit}`,
          },
          {
            label: 'Profit (as filed)',
            value: `${formatNumber(normalized.profitAsFiled)} ${normalized.unit}`,
          },
          {
            label: 'Revenue (normalized)',
            value: formatLakhs(normalized.revenueLakhs),
          },
          {
            label: 'Profit (normalized)',
            value: formatLakhs(normalized.profitLakhs),
          },
          {
            label: 'Filed unit',
            value: normalized.unit,
          },
        )
      } else {
        facts.push(
          {
            label: 'Revenue (as filed)',
            value: `${formatNumber(filing.revenue)} ${filing.unit}`,
          },
          {
            label: 'Profit (as filed)',
            value: `${formatNumber(filing.profit)} ${filing.unit}`,
          },
          {
            label: 'Filed unit',
            value: filing.unit,
          },
        )
      }

      if (event.revisionRole === 'revised') {
        facts.push({
          label: 'Revision status',
          value: 'Revised filing — primary value for this financial year',
          wide: true,
        })
        if (resolved?.prior) {
          facts.push({
            label: `Original filing ${resolved.prior.id}`,
            value: `Revenue ${formatLakhs(resolved.prior.revenueLakhs)} · Profit ${formatLakhs(resolved.prior.profitLakhs)}`,
            wide: true,
          })
        }
      } else if (event.revisionRole === 'original') {
        facts.push({
          label: 'Revision status',
          value:
            'Original filing — a later revised filing provides the primary value',
          wide: true,
        })
        if (resolved?.current) {
          facts.push({
            label: `Later revised filing ${resolved.current.id}`,
            value: `Revenue ${formatLakhs(resolved.current.revenueLakhs)} · Profit ${formatLakhs(resolved.current.profitLakhs)}`,
            wide: true,
          })
        }
      } else {
        facts.push({
          label: 'Revision status',
          value: 'No revision recorded',
        })
      }

      if (filing.note) {
        facts.push({
          label: 'Filing note',
          value: filing.note,
        })
      }

      if (warnings.some((warning) => warning.code === 'UNIT_SCALE_SUSPECTED')) {
        facts.push({
          label: 'Data status',
          value: 'Unverified — unit-scale warning',
          wide: true,
        })
      }
      break
    }

    case 'Annual return':
      facts.push({
        label: 'Reported shareholders',
        value: formatNumber(filing.shareholders),
      })
      break

    case 'Share allotment':
      facts.push(
        {
          label: 'Shares allotted',
          value: formatNumber(filing.shares),
        },
        {
          label: 'Amount raised',
          value: formatInr(filing.raised_inr),
        },
      )
      break

    case 'Loan registered':
    case 'Loan repaid':
      facts.push(
        {
          label: 'Lender',
          value: filing.lender,
        },
        {
          label: 'Amount',
          value: formatInr(filing.amount_inr),
        },
        {
          label: 'Filing action',
          value:
            filing.form === 'Loan registered'
              ? 'Loan registered'
              : 'Loan repaid',
        },
      )
      break

    case 'Director left':
    case 'Director joined':
      facts.push(
        {
          label: 'Director',
          value: filing.name,
        },
        {
          label: 'Action',
          value:
            filing.form === 'Director left'
              ? 'Left the board'
              : 'Joined the board',
        },
      )
      break
  }

  return facts
}

/**
 * Turns the already processed CompanyEvent timeline into presentation-level
 * rows. It reuses processed anomalies, normalized Accounts values, revision
 * resolution, and the original filing payload; it does not re-parse dates.
 */
export function buildTimelineViews(
  processed: ProcessedCompanyFilings,
): TimelineEventView[] {
  const normalizedById = new Map(
    processed.normalizedAccounts.map((account) => [account.id, account]),
  )
  const resolvedByYear = new Map(
    processed.resolvedAccounts.map((entry) => [entry.financialYear, entry]),
  )

  const warningsByFilingId = new Map<string, DataAnomaly[]>()
  for (const anomaly of processed.anomalies) {
    for (const filingId of anomaly.filingIds) {
      const existing = warningsByFilingId.get(filingId)
      if (existing) {
        existing.push(anomaly)
      } else {
        warningsByFilingId.set(filingId, [anomaly])
      }
    }
  }

  return processed.timeline.map((event) => {
    const filing = event.filing
    const warnings = warningsByFilingId.get(event.id) ?? []
    const normalized =
      filing.form === 'Accounts' ? normalizedById.get(filing.id) : undefined
    const resolved =
      filing.form === 'Accounts' && event.financialYear
        ? resolvedByYear.get(event.financialYear)
        : undefined

    const title = FILING_TITLES[filing.form]
    const summary = getSummary(event, normalized, processed.company)
    const facts = buildFacts(
      processed,
      event,
      normalized,
      resolved,
      warnings,
    )

    const searchText = [
      event.id,
      event.form,
      title,
      summary,
      event.filedDate,
      formatDisplayDate(event.filedDate),
      event.sourceFiledDate,
      event.financialYear ?? '',
      event.revisionRole ?? '',
      ...facts.flatMap((fact) => [fact.label, fact.value]),
      ...warnings.flatMap((warning) => [warning.title, warning.message]),
    ]
      .join(' ')
      .toLowerCase()

    return {
      event,
      id: event.id,
      form: event.form,
      title,
      summary,
      filedDate: event.filedDate,
      financialYear: event.financialYear,
      revisionRole: event.revisionRole,
      facts,
      warnings,
      anomalyCodes: event.anomalyCodes,
      searchText,
    }
  })
}

export function filterTimelineEvents(
  events: TimelineEventView[],
  filters: TimelineFilterState,
): TimelineEventView[] {
  const query = filters.query.trim().toLowerCase()
  const queryTerms = query.split(/\s+/).filter(Boolean)
  const isExactIdQuery =
    query.length > 0 &&
    queryTerms.length === 1 &&
    events.some((event) => event.id.toLowerCase() === query)

  return events.filter((event) => {
    if (filters.filingType !== 'all' && event.form !== filters.filingType) {
      return false
    }

    if (
      filters.financialYear !== 'all' &&
      event.financialYear !== filters.financialYear
    ) {
      return false
    }

    if (isExactIdQuery) {
      return event.id.toLowerCase() === query
    }

    if (
      queryTerms.length > 0 &&
      !queryTerms.every((term) => event.searchText.includes(term))
    ) {
      return false
    }

    return true
  })
}

export function hasActiveTimelineFilters(
  filters: TimelineFilterState,
): boolean {
  return (
    filters.filingType !== 'all' ||
    filters.financialYear !== 'all' ||
    filters.query.trim().length > 0
  )
}

/**
 * Explains an empty filtered result. When a financial-year filter is the only
 * thing hiding matching type/text results because those events have no
 * financial year, the message says so and reports how many would be shown
 * after clearing that filter. It never assigns a year to those events.
 */
export function getTimelineEmptyState(
  events: TimelineEventView[],
  filters: TimelineFilterState,
): TimelineEmptyState {
  if (filters.financialYear !== 'all') {
    const eventsWithoutYearFilter = filterTimelineEvents(events, {
      ...filters,
      financialYear: 'all',
    })
    const eventsWithNoYear = eventsWithoutYearFilter.filter(
      (event) => event.financialYear === null,
    )

    if (
      eventsWithNoYear.length > 0 &&
      eventsWithNoYear.length === eventsWithoutYearFilter.length
    ) {
      const subject =
        filters.filingType === 'all'
          ? 'These matching events'
          : `${filters.filingType} events`
      const matchCount = eventsWithNoYear.length
      return {
        description: `${subject} have no financial year recorded, so they cannot match FY ${filters.financialYear}. Clear the financial year filter to see ${matchCount} matching ${matchCount === 1 ? 'event' : 'events'}.`,
        clearFinancialYearCount: matchCount,
      }
    }
  }

  return {
    description:
      'Try a different filing type, financial year, or search term. Events without a financial year are excluded when a specific year is selected.',
    clearFinancialYearCount: null,
  }
}

export function getTimelineFilterOptions(
  events: TimelineEventView[],
): TimelineFilterOptions {
  const filingTypes: FilingForm[] = []
  const financialYears = new Set<string>()

  for (const event of events) {
    if (!filingTypes.includes(event.form)) {
      filingTypes.push(event.form)
    }
    if (event.financialYear) {
      financialYears.add(event.financialYear)
    }
  }

  return {
    filingTypes,
    financialYears: Array.from(financialYears).sort(compareFinancialYears),
  }
}
