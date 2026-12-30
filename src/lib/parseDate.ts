const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const DAY_FIRST_DATE_PATTERN = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/

function toValidatedIsoDate(
  year: number,
  month: number,
  day: number,
  source: string,
): string {
  const date = new Date(Date.UTC(year, month - 1, day))

  const isRealDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day

  if (!isRealDate) {
    throw new Error(`Invalid filing date: "${source}"`)
  }

  const isoYear = String(year).padStart(4, '0')
  const isoMonth = String(month).padStart(2, '0')
  const isoDay = String(day).padStart(2, '0')
  return `${isoYear}-${isoMonth}-${isoDay}`
}

/**
 * Converts supported filing dates into an ISO `YYYY-MM-DD` string.
 * Supports ISO dates (`2019-10-29`) and day-first dates (`29/10/2019`).
 */
export function parseFilingDate(value: string): string {
  const trimmed = value.trim()

  const isoMatch = ISO_DATE_PATTERN.exec(trimmed)
  if (isoMatch) {
    const [, year, month, day] = isoMatch
    return toValidatedIsoDate(
      Number(year),
      Number(month),
      Number(day),
      value,
    )
  }

  const dayFirstMatch = DAY_FIRST_DATE_PATTERN.exec(trimmed)
  if (dayFirstMatch) {
    const [, day, month, year] = dayFirstMatch
    return toValidatedIsoDate(
      Number(year),
      Number(month),
      Number(day),
      value,
    )
  }

  throw new Error(`Unsupported or invalid filing date: "${value}"`)
}
