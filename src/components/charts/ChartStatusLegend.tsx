interface ChartStatusLegendProps {
  confirmedColor: string
}

export function ChartStatusLegend({
  confirmedColor,
}: ChartStatusLegendProps) {
  return (
    <ul
      aria-label="Chart legend"
      className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600"
    >
      <li className="flex items-center gap-2">
        <span className="relative flex h-3 w-5 items-center">
          <span
            aria-hidden="true"
            className="h-0.5 w-full rounded"
            style={{ backgroundColor: confirmedColor }}
          />
          <span
            aria-hidden="true"
            className="absolute left-1/2 size-2.5 -translate-x-1/2 rounded-full border-2 bg-white"
            style={{ borderColor: confirmedColor }}
          />
        </span>
        Confirmed
      </li>

      <li className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="flex size-3.5 items-center justify-center rounded-full border-2 border-violet-600 bg-white ring-2 ring-violet-100"
        />
        Revised
      </li>

      <li className="flex items-center gap-2">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-3.5 shrink-0"
        >
          <path
            d="M8 1.5 L14.5 13.5 L1.5 13.5 Z"
            fill="#fef3c7"
            stroke="#d97706"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line
            x1="8"
            y1="6"
            x2="8"
            y2="9.8"
            stroke="#b45309"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <circle cx="8" cy="11.5" r="0.8" fill="#b45309" />
        </svg>
        Unverified reported
      </li>

      <li className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="w-5 border-t border-dashed border-slate-400"
        />
        Missing year (gap, not zero)
      </li>
    </ul>
  )
}
