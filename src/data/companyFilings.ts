import rawDataset from '../../filings.json'
import type { CompanyFilingsDataset } from '../types/filings'

/**
 * The root filings.json file is imported read-only and kept exactly as filed.
 * All parsing and normalization happen in `src/lib`.
 */
export const companyFilingsDataset =
  rawDataset as unknown as CompanyFilingsDataset
