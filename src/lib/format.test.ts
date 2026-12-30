import { describe, expect, it } from 'vitest'
import {
  formatAxisLakhs,
  formatCroresFromLakhs,
  formatDisplayDate,
  formatInr,
  formatLakhs,
  formatNumber,
} from './format'

describe('currency and date formatting', () => {
  it('formats lakhs and crores with Indian digit grouping', () => {
    expect(formatLakhs(1_124.6)).toBe('₹1,124.6 L')
    expect(formatLakhs(-22.6)).toBe('-₹22.6 L')
    expect(formatCroresFromLakhs(1_124.6)).toBe('₹11.246 Cr')
    expect(formatCroresFromLakhs(102.3)).toBe('₹1.023 Cr')
    expect(formatCroresFromLakhs(-22.6)).toBe('-₹0.226 Cr')
  })

  it('formats axis ticks in lakhs, including negative ticks', () => {
    expect(formatAxisLakhs(0)).toBe('₹0 L')
    expect(formatAxisLakhs(1_000)).toBe('₹1,000 L')
    expect(formatAxisLakhs(-250)).toBe('-₹250 L')
  })

  it('formats rupee amounts and canonical ISO dates', () => {
    expect(formatInr(100_000)).toBe('₹1,00,000')
    expect(formatDisplayDate('2016-07-11')).toBe('11 Jul 2016')
  })

  it('formats raw filing numbers with Indian grouping', () => {
    expect(formatNumber(15_000)).toBe('15,000')
    expect(formatNumber(8.91)).toBe('8.91')
    expect(formatNumber(1_840_000)).toBe('18,40,000')
    expect(formatNumber(-310_000)).toBe('-3,10,000')
  })
})
