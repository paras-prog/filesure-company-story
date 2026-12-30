import { useState } from 'react'
import { Download, FileJson, Info } from 'lucide-react'
import { getSourceDatasetDownload } from '../../lib/sourceDatasetDownload'

export function JsonDownloadCard() {
  const [status, setStatus] = useState('')
  const download = getSourceDatasetDownload()

  function handleDownload() {
    const blob = new Blob([download.content], {
      type: download.mimeType,
    })
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = objectUrl
    link.download = download.filename
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0)
    setStatus(
      `Download started: ${download.filename} contains the original ${download.filingCount} source records.`,
    )
  }

  return (
    <section
      aria-labelledby="source-dataset-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-600/10 ring-inset">
            <FileJson aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2
              id="source-dataset-heading"
              className="text-sm font-semibold tracking-tight text-slate-900"
            >
              Original source dataset
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
              Download the supplied{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
                filings.json
              </code>{' '}
              unchanged. The file keeps all {download.filingCount} source
              records, including both S1081 entries and the original S1239
              values. It is the source data, not the cleaned dashboard output.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
        >
          <Download aria-hidden="true" className="size-4" />
          Download source JSON
        </button>
      </div>

      <div className="mt-3 flex items-start gap-2 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-500 sm:text-xs">
        <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
        <p>
          The downloaded file is a copy of the original synthetic filings.
          Downloading it does not modify or reprocess the source file.
        </p>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>
    </section>
  )
}
