import { describe, expect, it } from 'vitest'
import { companyFilingsDataset } from '../data/companyFilings'
import { processCompanyFilings } from './processFilings'

function createProcessed() {
  const snapshot = structuredClone(companyFilingsDataset.filings)
  const processed = processCompanyFilings(companyFilingsDataset)
  return { snapshot, processed }
}

describe('processCompanyFilings', () => {
  it('does not mutate the original dataset or filing values', () => {
    const snapshot = structuredClone(companyFilingsDataset.filings)
    const processed = processCompanyFilings(companyFilingsDataset)

    expect(companyFilingsDataset.filings).toEqual(snapshot)
    expect(processed.rawFilings).toBe(companyFilingsDataset.filings)

    const rawS1081 = processed.rawFilings.find(
      (filing) => filing.id === 'S1081' && filing.filed === '29/10/2019',
    )
    expect(rawS1081?.filed).toBe('29/10/2019')

    const rawS1239 = processed.rawFilings.find(
      (filing) => filing.id === 'S1239',
    )
    expect(rawS1239).toMatchObject({
      form: 'Accounts',
      unit: 'lakhs',
      revenue: 8.91,
      profit: 0.77,
    })
  })

  it('produces the expected record, series, anomaly, and timeline counts', () => {
    const { processed } = createProcessed()

    expect(processed.note).toBe(
      'This company and every figure are made up.',
    )
    expect(processed.company).toBe('Tarangini Packaging Private Limited')

    expect(processed.rawFilings).toHaveLength(19)
    expect(processed.uniqueFilings).toHaveLength(18)
    expect(processed.duplicateGroups).toHaveLength(1)
    expect(processed.duplicateGroups[0].id).toBe('S1081')

    expect(processed.normalizedAccounts).toHaveLength(9)
    expect(processed.resolvedAccounts).toHaveLength(8)
    expect(processed.financialYearSeries).toHaveLength(9)
    expect(processed.timeline).toHaveLength(18)
    expect(processed.anomalies).toHaveLength(2)
  })

  it('marks FY 2020-21 as missing and S1239 as unverified, with no zeroes or corrections', () => {
    const { processed } = createProcessed()

    const missing = processed.financialYearSeries.find(
      (point) => point.financialYear === '2020-21',
    )!
    expect(missing.status).toBe('missing')
    expect(missing.reportedLakhs).toBeNull()
    expect(missing.confirmedLakhs).toBeNull()

    const unverified = processed.financialYearSeries.find(
      (point) => point.financialYear === '2023-24',
    )!
    expect(unverified.status).toBe('unverified')
    expect(unverified.current?.id).toBe('S1239')
    expect(unverified.reportedLakhs).toEqual({
      revenue: 8.91,
      profit: 0.77,
    })
    expect(unverified.confirmedLakhs).toBeNull()
    expect(unverified.current?.raw.unit).toBe('lakhs')
    expect(unverified.anomalyIds).toEqual(['S1239'])
  })

  it('uses revised FY 2021-22 values while retaining both filings', () => {
    const { processed } = createProcessed()

    const fy2021_22 = processed.financialYearSeries.find(
      (point) => point.financialYear === '2021-22',
    )!
    expect(fy2021_22.status).toBe('reported')
    expect(fy2021_22.current?.id).toBe('S1171')
    expect(fy2021_22.prior?.id).toBe('S1166')
    expect(fy2021_22.confirmedLakhs).toEqual({
      revenue: 412.9,
      profit: 29.8,
    })
    expect(fy2021_22.allFilings.map((filing) => filing.id)).toEqual([
      'S1166',
      'S1171',
    ])
  })

  it('sorts the timeline chronologically and keeps director events independent', () => {
    const { processed } = createProcessed()
    const dates = processed.timeline.map((event) => event.filedDate)
    const sortedDates = [...dates].sort((left, right) =>
      left.localeCompare(right),
    )

    expect(dates).toEqual(sortedDates)

    expect(processed.timeline[0].id).toBe('S1001')
    expect(processed.timeline[0].filedDate).toBe('2016-07-11')
    expect(processed.timeline.at(-1)?.id).toBe('S1266')

    const s1081Events = processed.timeline.filter(
      (event) => event.id === 'S1081',
    )
    expect(s1081Events).toHaveLength(1)
    expect(s1081Events[0].filedDate).toBe('2019-10-29')
    expect(s1081Events[0].sourceFiledDate).toBe('29/10/2019')

    const repaidIndex = processed.timeline.findIndex(
      (event) => event.id === 'S1190',
    )
    const registeredIndex = processed.timeline.findIndex(
      (event) => event.id === 'S1102',
    )
    expect(repaidIndex).toBeLessThan(registeredIndex)

    const directorEvents = processed.timeline.filter(
      (event) =>
        event.form === 'Director left' || event.form === 'Director joined',
    )
    expect(directorEvents.map((event) => event.id)).toEqual([
      'S1130',
      'S1131',
    ])
    for (const event of directorEvents) {
      expect(event.filedDate).toBe('2020-12-02')
      expect(event.financialYear).toBeNull()
    }

    expect(
      processed.timeline
        .filter((event) => event.financialYear === '2019-20')
        .map((event) => event.id),
    ).toEqual(['S1129'])
  })

  it('labels original and revised events and attaches anomaly codes to affected filings', () => {
    const { processed } = createProcessed()
    const eventById = new Map(
      processed.timeline.map((event) => [event.id, event]),
    )

    expect(eventById.get('S1166')?.revisionRole).toBe('original')
    expect(eventById.get('S1171')?.revisionRole).toBe('revised')
    expect(eventById.get('S1014')?.revisionRole).toBeNull()

    expect(eventById.get('S1239')?.anomalyCodes).toEqual([
      'UNIT_SCALE_SUSPECTED',
    ])
    expect(eventById.get('S1102')?.anomalyCodes).toEqual([
      'LOAN_FILING_DATE_CONFLICT',
    ])
    expect(eventById.get('S1190')?.anomalyCodes).toEqual([
      'LOAN_FILING_DATE_CONFLICT',
    ])

    expect(eventById.has('S1239')).toBe(true)
    expect(eventById.get('S1239')?.revisionRole).toBeNull()
  })

  it('keeps confirmed values free of the unverified S1239 record and missing years', () => {
    const { processed } = createProcessed()

    for (const point of processed.financialYearSeries) {
      if (point.financialYear === '2023-24' || point.financialYear === '2020-21') {
        expect(point.confirmedLakhs).toBeNull()
      } else {
        expect(point.confirmedLakhs).not.toBeNull()
      }
    }

    const fy2022_23 = processed.financialYearSeries.find(
      (point) => point.financialYear === '2022-23',
    )!
    expect(fy2022_23.confirmedLakhs).toEqual({
      revenue: 638,
      profit: 54,
    })

    const fy2024_25 = processed.financialYearSeries.find(
      (point) => point.financialYear === '2024-25',
    )!
    expect(fy2024_25.confirmedLakhs).toEqual({
      revenue: 1_124.6,
      profit: 102.3,
    })
  })
})
