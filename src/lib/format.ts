import { toCroresFromLakhs } from './units'

const oneDecimal = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 1,
})

const threeDecimals = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 3,
})

const axisLakhs = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 1,
})

const rawNumber = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 4,
})

const inrCurrency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const displayDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatCroresFromLakhs(amountInLakhs: number): string {
  const crores = toCroresFromLakhs(amountInLakhs)
  const sign = crores < 0 ? '-' : ''
  return `${sign}₹${threeDecimals.format(Math.abs(crores))} Cr`
}

export function formatLakhs(amountInLakhs: number): string {
  const sign = amountInLakhs < 0 ? '-' : ''
  return `${sign}₹${oneDecimal.format(Math.abs(amountInLakhs))} L`
}

export function formatAxisLakhs(amountInLakhs: number): string {
  const sign = amountInLakhs < 0 ? '-' : ''
  return `${sign}₹${axisLakhs.format(Math.abs(amountInLakhs))} L`
}

export function formatInr(amountInRupees: number): string {
  return inrCurrency.format(amountInRupees)
}

/** Formats a raw filing number with Indian grouping and up to 4 decimals. */
export function formatNumber(value: number): string {
  return rawNumber.format(value)
}

/** Formats a canonical ISO date (`YYYY-MM-DD`) without timezone drift. */
export function formatDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return displayDate.format(new Date(Date.UTC(year, month - 1, day)))
}
