import rawFilingsText from '../../filings.json?raw'

export const SOURCE_DATASET_FILENAME = 'filings.json'
export const SOURCE_DATASET_MIME_TYPE = 'application/json'

export interface SourceDatasetDownload {
  filename: string
  mimeType: string
  content: string
  filingCount: number
}

/**
 * Returns the original filings.json text exactly as supplied.
 *
 * Vite's `?raw` import exposes the file contents as a string without parsing
 * or formatting them. The download therefore keeps the original 19 records,
 * including the duplicate S1081 entry and unverified S1239 values.
 */
export function getSourceDatasetDownload(): SourceDatasetDownload {
  const parsed = JSON.parse(rawFilingsText) as { filings?: unknown[] }

  return {
    filename: SOURCE_DATASET_FILENAME,
    mimeType: SOURCE_DATASET_MIME_TYPE,
    content: rawFilingsText,
    filingCount: Array.isArray(parsed.filings) ? parsed.filings.length : 0,
  }
}
