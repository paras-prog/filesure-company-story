import { describe, expect, it } from 'vitest'
import filings from '../filings.json'

describe('project setup', () => {
  it('keeps the synthetic filings dataset at the project root', () => {
    expect(filings.company).toBe('Tarangini Packaging Private Limited')
    expect(filings.filings.length).toBe(19)
  })
})
