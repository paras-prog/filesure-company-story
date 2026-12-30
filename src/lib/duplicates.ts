import type {
  DeduplicationResult,
  DuplicateGroup,
  Filing,
} from '../types/filings'
import { parseFilingDate } from './parseDate'

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`
  }

  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entryValue]) => entryValue !== undefined)
      .sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey))

    return `{${entries
      .map(
        ([key, entryValue]) =>
          `${JSON.stringify(key)}:${stableStringify(entryValue)}`,
      )
      .join(',')}}`
  }

  return JSON.stringify(value)
}

function canonicalComparableRecord(filing: Filing): string {
  try {
    return stableStringify({
      ...filing,
      filed: parseFilingDate(filing.filed),
    })
  } catch {
    return stableStringify(filing)
  }
}

function areEquivalentAfterDateNormalization(
  first: Filing,
  second: Filing,
): boolean {
  return canonicalComparableRecord(first) === canonicalComparableRecord(second)
}

/**
 * Groups records by ID. Records that are identical after date normalization
 * are collapsed to the first occurrence. Conflicting records sharing an ID
 * are all kept so that no data is silently discarded.
 */
export function deduplicateFilings(filings: Filing[]): DeduplicationResult {
  const groupsById = new Map<string, Filing[]>()

  for (const filing of filings) {
    const existing = groupsById.get(filing.id)
    if (existing) {
      existing.push(filing)
    } else {
      groupsById.set(filing.id, [filing])
    }
  }

  const unique: Filing[] = []
  const duplicateGroups: DuplicateGroup[] = []

  for (const [id, records] of groupsById) {
    if (records.length === 1) {
      unique.push(records[0])
      continue
    }

    const first = records[0]
    const isExactDuplicate = records.every((record) =>
      areEquivalentAfterDateNormalization(first, record),
    )

    if (isExactDuplicate) {
      unique.push(first)
      duplicateGroups.push({
        id,
        kind: 'exact',
        records,
        keptInUnique: [first],
      })
    } else {
      unique.push(...records)
      duplicateGroups.push({
        id,
        kind: 'conflicting',
        records,
        keptInUnique: records,
      })
    }
  }

  return { unique, duplicateGroups }
}
