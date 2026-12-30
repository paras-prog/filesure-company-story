import { describe, expect, it } from 'vitest'
import { toCroresFromLakhs, toLakhs } from './units'

describe('unit normalization', () => {
  it('converts rupees to lakhs, including negative values', () => {
    expect(toLakhs(1_840_000, 'rupees')).toBe(18.4)
    expect(toLakhs(-310_000, 'rupees')).toBe(-3.1)
  })

  it('keeps lakhs unchanged', () => {
    expect(toLakhs(96.4, 'lakhs')).toBe(96.4)
    expect(toLakhs(-22.6, 'lakhs')).toBe(-22.6)
  })

  it('converts crores to lakhs without floating-point noise', () => {
    expect(toLakhs(6.38, 'crores')).toBe(638)
    expect(toLakhs(0.54, 'crores')).toBe(54)
    expect(toLakhs(0.77, 'crores')).toBe(77)
  })

  it('converts normalized lakhs to crores for display helpers', () => {
    expect(toCroresFromLakhs(412.9)).toBe(4.129)
    expect(toCroresFromLakhs(1_124.6)).toBe(11.246)
  })
})
