import { describe, expect, it } from 'vitest'
import { parseFilingDate } from './parseDate'

describe('parseFilingDate', () => {
  it('keeps valid ISO dates unchanged', () => {
    expect(parseFilingDate('2019-10-29')).toBe('2019-10-29')
    expect(parseFilingDate('2020-02-29')).toBe('2020-02-29')
  })

  it('parses day-first DD/MM/YYYY dates into ISO', () => {
    expect(parseFilingDate('29/10/2019')).toBe('2019-10-29')
    expect(parseFilingDate('1/2/2019')).toBe('2019-02-01')
  })

  it('rejects impossible calendar dates and unsupported formats', () => {
    expect(() => parseFilingDate('31/02/2019')).toThrow('Invalid filing date')
    expect(() => parseFilingDate('2019-13-01')).toThrow('Invalid filing date')
    expect(() => parseFilingDate('29-10-2019')).toThrow(
      'Unsupported or invalid filing date',
    )
    expect(() => parseFilingDate('not-a-date')).toThrow(
      'Unsupported or invalid filing date',
    )
  })
})
