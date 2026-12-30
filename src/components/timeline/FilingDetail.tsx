import { Info } from 'lucide-react'
import type { TimelineEventView } from '../../lib/timelineStory'

interface FilingDetailProps {
  view: TimelineEventView
}

export function FilingDetail({ view }: FilingDetailProps) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="text-sm font-semibold text-slate-900">
          Filing details
        </h4>
        <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700">
          {view.id}
        </code>
      </div>

      <dl className="mt-3 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {view.facts.map((fact) => (
          <div
            key={fact.label}
            className={fact.wide ? 'sm:col-span-2' : undefined}
          >
            <dt className="text-[11px] font-medium tracking-wide text-slate-500 uppercase">
              {fact.label}
            </dt>
            <dd className="mt-1 text-sm leading-6 font-medium break-words text-slate-800">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 flex gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] leading-5 text-slate-500">
        <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
        Taken from this synthetic filing record. Missing values are not
        estimated.
      </p>
    </div>
  )
}
