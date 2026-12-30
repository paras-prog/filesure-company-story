const sections = [
  { href: '#financial-snapshot', label: 'Financial snapshot' },
  { href: '#financial-trends', label: 'Financial trends' },
  { href: '#company-overview', label: 'Company overview' },
  { href: '#company-timeline', label: 'Company timeline' },
  { href: '#data-quality', label: 'Data quality' },
  { href: '#source-dataset', label: 'Source JSON' },
]

export function SectionNav() {
  return (
    <nav
      aria-label="Dashboard sections"
      className="rounded-2xl border border-slate-200 bg-white/80 p-2 shadow-sm"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <p className="px-2 text-[11px] font-semibold tracking-[0.14em] whitespace-nowrap text-slate-500 uppercase">
          On this page
        </p>
        <ul className="flex flex-wrap gap-1">
          {sections.map((section) => (
            <li key={section.href}>
              <a
                href={section.href}
                className="inline-flex rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
