import { AlertTriangle } from 'lucide-react'

interface FictionDisclaimerProps {
  companyName: string
}

export function FictionDisclaimer({ companyName }: FictionDisclaimerProps) {
  return (
    <section
      role="note"
      aria-label="Fictional company and figures disclaimer"
      className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-amber-950 shadow-sm sm:gap-4 sm:p-5"
    >
      <AlertTriangle
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-amber-600"
      />
      <div>
        <h2 className="text-sm font-semibold tracking-tight text-amber-950">
          Fictional company and financial figures
        </h2>
        <p className="mt-1 text-sm leading-6 text-amber-900">
          {companyName} and every financial figure shown in this dashboard are
          made up for a demonstration dataset. Do not treat this information as
          a real company record or as financial advice.
        </p>
      </div>
    </section>
  )
}
