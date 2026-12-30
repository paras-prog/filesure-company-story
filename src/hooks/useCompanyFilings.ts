import { useMemo } from 'react'
import { companyFilingsDataset } from '../data/companyFilings'
import { processCompanyFilings } from '../lib/processFilings'
import type { ProcessedCompanyFilings } from '../types/filings'

/**
 * Runs the processing pipeline once per mounted dashboard and reuses the
 * memoized result across renders.
 */
export function useCompanyFilings(): ProcessedCompanyFilings {
  return useMemo(
    () => processCompanyFilings(companyFilingsDataset),
    [],
  )
}
