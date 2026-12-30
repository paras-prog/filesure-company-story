import type {
  Filing,
  FinancialYearPoint,
  LoanFilingDateConflict,
  LoanRegisteredFiling,
  LoanRepaidFiling,
  UnitScaleAnomaly,
} from '../types/filings'
import { parseFilingDate } from './parseDate'

/** A year is suspicious when revenue is below 10% of both nearest reported years. */
const UNIT_SCALE_RATIO_THRESHOLD = 0.1

function formatIndianNumber(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(value)
}

function findNearestReportedPoint(
  series: FinancialYearPoint[],
  startIndex: number,
  step: -1 | 1,
): FinancialYearPoint | null {
  for (
    let index = startIndex + step;
    index >= 0 && index < series.length;
    index += step
  ) {
    const point = series[index]
    if (point.current && point.reportedLakhs) return point
  }
  return null
}

/**
 * Detects an implausibly small revenue value relative to both neighboring
 * reported years. It only flags the record; it never changes its unit or value.
 */
export function detectUnitScaleAnomalies(
  series: FinancialYearPoint[],
): UnitScaleAnomaly[] {
  const anomalies: UnitScaleAnomaly[] = []

  series.forEach((point, index) => {
    if (!point.current || !point.reportedLakhs) return

    const previous = findNearestReportedPoint(series, index, -1)
    const next = findNearestReportedPoint(series, index, 1)

    if (
      !previous?.current ||
      !previous.reportedLakhs ||
      !next?.current ||
      !next.reportedLakhs
    ) {
      return
    }

    const revenue = point.reportedLakhs.revenue
    const previousRevenue = previous.reportedLakhs.revenue
    const nextRevenue = next.reportedLakhs.revenue

    const isSuspiciouslySmall =
      revenue > 0 &&
      previousRevenue > 0 &&
      nextRevenue > 0 &&
      revenue < previousRevenue * UNIT_SCALE_RATIO_THRESHOLD &&
      revenue < nextRevenue * UNIT_SCALE_RATIO_THRESHOLD

    if (!isSuspiciouslySmall) return

    anomalies.push({
      code: 'UNIT_SCALE_SUSPECTED',
      severity: 'warning',
      filingIds: [point.current.id],
      financialYear: point.financialYear,
      title: `Possible unit anomaly in ${point.current.id}`,
      message:
        `${point.current.id} (FY ${point.financialYear}) is filed in ` +
        `"${point.current.unit}" with revenue of ${formatIndianNumber(revenue)} lakhs. ` +
        `That is less than 10% of both nearest reported years ` +
        `(${formatIndianNumber(previousRevenue)} lakhs in FY ${previous.financialYear} and ` +
        `${formatIndianNumber(nextRevenue)} lakhs in FY ${next.financialYear}). ` +
        `The filed values are preserved and marked unverified; the unit has not been corrected.`,
      filedRevenueLakhs: revenue,
      previous: {
        id: previous.current.id,
        financialYear: previous.financialYear,
        revenueLakhs: previousRevenue,
      },
      next: {
        id: next.current.id,
        financialYear: next.financialYear,
        revenueLakhs: nextRevenue,
      },
    })
  })

  return anomalies
}

/**
 * Flags a loan pair when the repayment filing date is earlier than the
 * registration filing date for the same lender and amount. This is a
 * filing-date conflict only; no actual event dates are inferred.
 */
export function detectLoanFilingDateConflicts(
  filings: Filing[],
): LoanFilingDateConflict[] {
  const registeredLoans = filings.filter(
    (filing): filing is LoanRegisteredFiling =>
      filing.form === 'Loan registered',
  )
  const repaidLoans = filings.filter(
    (filing): filing is LoanRepaidFiling => filing.form === 'Loan repaid',
  )

  const conflicts: LoanFilingDateConflict[] = []

  for (const registered of registeredLoans) {
    const registeredFiledDate = parseFilingDate(registered.filed)

    for (const repaid of repaidLoans) {
      if (
        repaid.lender !== registered.lender ||
        repaid.amount_inr !== registered.amount_inr
      ) {
        continue
      }

      const repaidFiledDate = parseFilingDate(repaid.filed)

      if (repaidFiledDate >= registeredFiledDate) continue

      conflicts.push({
        code: 'LOAN_FILING_DATE_CONFLICT',
        severity: 'warning',
        filingIds: [registered.id, repaid.id],
        lender: registered.lender,
        amountInr: registered.amount_inr,
        registeredFilingId: registered.id,
        repaidFilingId: repaid.id,
        registeredFiledDate,
        repaidFiledDate,
        title: `Filing-date conflict for ${registered.lender} loan`,
        message:
          `The repayment filing ${repaid.id} is dated ${repaidFiledDate}, ` +
          `earlier than the registration filing ${registered.id} dated ${registeredFiledDate} ` +
          `for ${registered.lender} (₹${formatIndianNumber(registered.amount_inr)}). ` +
          `This is a filing-date conflict only; the dataset does not establish when the loan ` +
          `was actually registered or repaid.`,
      })
    }
  }

  return conflicts
}
