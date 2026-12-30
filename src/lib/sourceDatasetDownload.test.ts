import { describe, expect, it } from 'vitest'
import { companyFilingsDataset } from '../data/companyFilings'
import { getSourceDatasetDownload } from './sourceDatasetDownload'

describe('getSourceDatasetDownload', () => {
  it('describes an unchanged download of the original source dataset', () => {
    const download = getSourceDatasetDownload()

    expect(download.filename).toBe('filings.json')
    expect(download.mimeType).toBe('application/json')
    expect(download.filingCount).toBe(19)
  })

  it('preserves original records, date formats, units, and values', () => {
    const download = getSourceDatasetDownload()
    const parsed = JSON.parse(download.content) as {
      note: string
      company: string
      filings: Array<Record<string, unknown>>
    }

    expect(parsed.note).toBe('This company and every figure are made up.')
    expect(parsed.company).toBe('Tarangini Packaging Private Limited')
    expect(parsed.filings).toHaveLength(19)
    expect(parsed).toEqual(companyFilingsDataset)

    const duplicateRecords = parsed.filings.filter(
      (filing) => filing.id === 'S1081',
    )
    expect(duplicateRecords).toHaveLength(2)
    expect(duplicateRecords.map((filing) => filing.filed)).toEqual([
      '29/10/2019',
      '2019-10-29',
    ])

    const unverified = parsed.filings.find((filing) => filing.id === 'S1239')
    expect(unverified).toMatchObject({
      unit: 'lakhs',
      revenue: 8.91,
      profit: 0.77,
    })

    expect(download.content.startsWith('{\n "note":')).toBe(true)
    expect(download.content).not.toContain('confirmedLakhs')
  })

  it('returns a fresh descriptor without mutating the source text', () => {
    const first = getSourceDatasetDownload()
    const second = getSourceDatasetDownload()

    expect(first).not.toBe(second)
    expect(first.content).toBe(second.content)
    expect(first.filingCount).toBe(19)
  })
})
