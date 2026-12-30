import {
  Calculator,
  CalendarX,
  CopyCheck,
  FilePenLine,
  Info,
  ListOrdered,
  ShieldAlert,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type {
  DataQualityMethodologyId,
  DataQualityMethodologyItem,
} from '../../lib/dataQuality'

interface MethodologyIconMeta {
  icon: LucideIcon
  iconClass: string
}

const methodologyMeta: Record<
  DataQualityMethodologyId,
  MethodologyIconMeta
> = {
  'unit-conversion': {
    icon: Calculator,
    iconClass: 'bg-sky-50 text-sky-700 ring-sky-600/10',
  },
  deduplication: {
    icon: CopyCheck,
    iconClass: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10',
  },
  revisions: {
    icon: FilePenLine,
    iconClass: 'bg-violet-50 text-violet-700 ring-violet-600/10',
  },
  'missing-years': {
    icon: CalendarX,
    iconClass: 'bg-slate-100 text-slate-700 ring-slate-500/10',
  },
  'unverified-values': {
    icon: ShieldAlert,
    iconClass: 'bg-amber-50 text-amber-700 ring-amber-600/10',
  },
  chronology: {
    icon: ListOrdered,
    iconClass: 'bg-indigo-50 text-indigo-700 ring-indigo-600/10',
  },
  'source-limits': {
    icon: Info,
    iconClass: 'bg-slate-100 text-slate-700 ring-slate-500/10',
  },
}

interface DataQualityMethodologyProps {
  items: DataQualityMethodologyItem[]
}

export function DataQualityMethodology({
  items,
}: DataQualityMethodologyProps) {
  return (
    <section
      aria-labelledby="data-quality-methodology-heading"
      className="space-y-3"
    >
      <div>
        <h3
          id="data-quality-methodology-heading"
          className="text-sm font-semibold tracking-tight text-slate-900"
        >
          How the data is interpreted
        </h3>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          Processing rules applied before figures and filing events are shown.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => {
          const meta = methodologyMeta[item.id]
          const Icon = meta.icon
          const isWide = item.id === 'source-limits'

          return (
            <article
              key={item.id}
              className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${
                isWide ? 'md:col-span-2' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${meta.iconClass}`}
                >
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
                    {item.description}
                  </p>
                  {item.example ? (
                    <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-2 text-xs leading-5 text-slate-500">
                      {item.example}
                    </p>
                  ) : null}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
