import { Building2, ShieldAlert } from 'lucide-react'

interface AppHeaderProps {
  companyName: string
}

export function AppHeader({ companyName }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-teal-300 shadow-sm">
            <Building2 aria-hidden="true" className="size-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-teal-700 uppercase">
              FileSure · Company Story
            </p>
            <h1 className="mt-0.5 text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
              {companyName}
            </h1>
          </div>
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          <ShieldAlert aria-hidden="true" className="size-3.5" />
          Fictional dataset
        </span>
      </div>
    </header>
  )
}
