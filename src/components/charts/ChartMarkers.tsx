import type { FinancialChartPoint } from '../../lib/chartData'

interface MarkerProps {
  cx?: number
  cy?: number
  payload?: FinancialChartPoint
  color?: string
}

export function ConfirmedDot({
  cx,
  cy,
  payload,
  color = '#059669',
}: MarkerProps) {
  if (cx == null || cy == null || !payload) return null
  if (payload.status === 'missing' || payload.status === 'unverified') {
    return null
  }

  if (payload.status === 'revised') {
    return (
      <g>
        <title>Revised Accounts filing</title>
        <circle
          cx={cx}
          cy={cy}
          r={9}
          fill="#f5f3ff"
          stroke="#7c3aed"
          strokeWidth={1.5}
        />
        <circle
          cx={cx}
          cy={cy}
          r={4.5}
          fill="#ffffff"
          stroke="#7c3aed"
          strokeWidth={2.5}
        />
      </g>
    )
  }

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={4}
        fill="#ffffff"
        stroke={color}
        strokeWidth={2.5}
      />
    </g>
  )
}

export function UnverifiedDot({ cx, cy, payload }: MarkerProps) {
  if (cx == null || cy == null || !payload || payload.status !== 'unverified') {
    return null
  }

  return (
    <g>
      <title>Unverified reported value</title>
      <path
        d={`M ${cx} ${cy - 7.5} L ${cx + 7} ${cy + 5.5} L ${cx - 7} ${cy + 5.5} Z`}
        fill="#fef3c7"
        stroke="#d97706"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <line
        x1={cx}
        y1={cy - 2.5}
        x2={cx}
        y2={cy + 1.2}
        stroke="#b45309"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy + 3} r={1} fill="#b45309" />
    </g>
  )
}
