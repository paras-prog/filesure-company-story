export type FinancialUnit = 'rupees' | 'lakhs' | 'crores'

export type FilingForm =
  | 'Incorporation'
  | 'Accounts'
  | 'Annual return'
  | 'Share allotment'
  | 'Loan registered'
  | 'Loan repaid'
  | 'Director left'
  | 'Director joined'

export interface BaseFiling {
  id: string
  form: FilingForm
  filed: string
  financial_year: string | null
}

export interface IncorporationFiling extends BaseFiling {
  form: 'Incorporation'
  financial_year: null
  directors: string[]
  capital_inr: number
}

export interface AccountsFiling extends BaseFiling {
  form: 'Accounts'
  financial_year: string
  unit: FinancialUnit
  revenue: number
  profit: number
  note?: string
}

export interface AnnualReturnFiling extends BaseFiling {
  form: 'Annual return'
  financial_year: string
  shareholders: number
}

export interface ShareAllotmentFiling extends BaseFiling {
  form: 'Share allotment'
  financial_year: null
  shares: number
  raised_inr: number
}

export interface LoanRegisteredFiling extends BaseFiling {
  form: 'Loan registered'
  financial_year: null
  lender: string
  amount_inr: number
}

export interface LoanRepaidFiling extends BaseFiling {
  form: 'Loan repaid'
  financial_year: null
  lender: string
  amount_inr: number
}

export interface DirectorLeftFiling extends BaseFiling {
  form: 'Director left'
  financial_year: null
  name: string
}

export interface DirectorJoinedFiling extends BaseFiling {
  form: 'Director joined'
  financial_year: null
  name: string
}

export type LoanFiling = LoanRegisteredFiling | LoanRepaidFiling
export type DirectorChangeFiling = DirectorLeftFiling | DirectorJoinedFiling

export type Filing =
  | IncorporationFiling
  | AccountsFiling
  | AnnualReturnFiling
  | ShareAllotmentFiling
  | LoanFiling
  | DirectorChangeFiling

export interface CompanyFilingsDataset {
  note: string
  company: string
  filings: Filing[]
}

export interface DeduplicationResult {
  unique: Filing[]
  duplicateGroups: DuplicateGroup[]
}

export interface DuplicateGroup {
  id: string
  kind: 'exact' | 'conflicting'
  records: Filing[]
  keptInUnique: Filing[]
}

export interface NormalizedAccountsFiling {
  raw: AccountsFiling
  id: string
  canonicalFiledDate: string
  financialYear: string
  unit: FinancialUnit
  revenueAsFiled: number
  profitAsFiled: number
  revenueLakhs: number
  profitLakhs: number
  isMarkedRevised: boolean
}

export interface ResolvedAccountsYear {
  financialYear: string
  current: NormalizedAccountsFiling
  prior: NormalizedAccountsFiling | null
  isRevised: boolean
  all: NormalizedAccountsFiling[]
}

export interface AmountsInLakhs {
  revenue: number
  profit: number
}

export type FinancialYearStatus = 'reported' | 'unverified' | 'missing'

export interface FinancialYearPoint {
  financialYear: string
  status: FinancialYearStatus
  current: NormalizedAccountsFiling | null
  prior: NormalizedAccountsFiling | null
  allFilings: NormalizedAccountsFiling[]
  /** Values selected from the current filing, even when unverified. */
  reportedLakhs: AmountsInLakhs | null
  /** Values safe for confirmed comparisons; null when missing or unverified. */
  confirmedLakhs: AmountsInLakhs | null
  anomalyIds: string[]
}

export type AnomalyCode =
  | 'UNIT_SCALE_SUSPECTED'
  | 'LOAN_FILING_DATE_CONFLICT'

export interface UnitScaleAnomaly {
  code: 'UNIT_SCALE_SUSPECTED'
  severity: 'warning'
  filingIds: string[]
  financialYear: string
  title: string
  message: string
  filedRevenueLakhs: number
  previous: { id: string; financialYear: string; revenueLakhs: number }
  next: { id: string; financialYear: string; revenueLakhs: number }
}

export interface LoanFilingDateConflict {
  code: 'LOAN_FILING_DATE_CONFLICT'
  severity: 'warning'
  filingIds: string[]
  lender: string
  amountInr: number
  registeredFilingId: string
  repaidFilingId: string
  registeredFiledDate: string
  repaidFiledDate: string
  title: string
  message: string
}

export type DataAnomaly = UnitScaleAnomaly | LoanFilingDateConflict

export type RevisionRole = 'original' | 'revised'

export interface CompanyEvent {
  id: string
  filing: Filing
  form: FilingForm
  /** Canonical ISO date used for chronological sorting. */
  filedDate: string
  /** Date exactly as supplied in the source record. */
  sourceFiledDate: string
  financialYear: string | null
  revisionRole: RevisionRole | null
  anomalyCodes: AnomalyCode[]
}

export interface ProcessedCompanyFilings {
  note: string
  company: string
  rawFilings: Filing[]
  uniqueFilings: Filing[]
  duplicateGroups: DuplicateGroup[]
  normalizedAccounts: NormalizedAccountsFiling[]
  resolvedAccounts: ResolvedAccountsYear[]
  financialYearSeries: FinancialYearPoint[]
  anomalies: DataAnomaly[]
  timeline: CompanyEvent[]
}
