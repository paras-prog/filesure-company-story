import type { FinancialUnit } from '../types/filings'

export const RUPEES_PER_LAKH = 100_000
export const LAKHS_PER_CRORE = 100

function roundAmount(value: number, decimals = 6): number {
  const factor = 10 ** decimals
  return Math.round((value + Number.EPSILON) * factor) / factor
}

/**
 * Converts a financial amount into lakhs without changing the source record.
 * 1 crore = 100 lakhs; 1 lakh = 100,000 rupees.
 */
export function toLakhs(amount: number, unit: FinancialUnit): number {
  switch (unit) {
    case 'rupees':
      return roundAmount(amount / RUPEES_PER_LAKH)
    case 'lakhs':
      return amount
    case 'crores':
      return roundAmount(amount * LAKHS_PER_CRORE)
    default: {
      const unreachable: never = unit
      throw new Error(`Unsupported financial unit: ${String(unreachable)}`)
    }
  }
}

export function toCroresFromLakhs(amountInLakhs: number): number {
  return roundAmount(amountInLakhs / LAKHS_PER_CRORE)
}
