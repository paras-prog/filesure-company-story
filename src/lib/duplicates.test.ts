import { describe, expect, it } from 'vitest'
import { companyFilingsDataset } from '../data/companyFilings'
import type { AccountsFiling } from '../types/filings'
import { deduplicateFilings } from './duplicates'

describe('deduplicateFilings', () => {
  it('collapses the exact S1081 duplicate after date normalization', () => {
    const result = deduplicateFilings(companyFilingsDataset.filings)

    expect(result.unique).toHaveLength(18)
    expect(result.duplicateGroups).toHaveLength(1)

    const group = result.duplicateGroups[0]
    expect(group.id).toBe('S1081')
    expect(group.kind).toBe('exact')
    expect(group.records).toHaveLength(2)
    expect(group.keptInUnique).toHaveLength(1)

    const keptRecords = result.unique.filter(
      (filing) => filing.id === 'S1081',
    )
    expect(keptRecords).toHaveLength(1)
    expect(keptRecords[0].filed).toBe('29/10/2019')
  })

  it('keeps conflicting records that share an ID instead of dropping one', () => {
    const first: AccountsFiling = {
      id: 'X1',
      form: 'Accounts',
      filed: '2020-01-01',
      financial_year: '2019-20',
      unit: 'lakhs',
      revenue: 10,
      profit: 1,
    }
    const conflicting: AccountsFiling = { ...first, revenue: 12 }

    const result = deduplicateFilings([first, conflicting])

    expect(result.unique).toHaveLength(2)
    expect(result.duplicateGroups).toHaveLength(1)
    expect(result.duplicateGroups[0].kind).toBe('conflicting')
    expect(result.duplicateGroups[0].keptInUnique).toHaveLength(2)
  })
})
