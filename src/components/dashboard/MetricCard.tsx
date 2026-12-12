import type { LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn, formatSecondsAgo } from '@/lib/utils'

interface MetricCardProps {
  title: string
  value: string
  unit: string
  icon: LucideIcon
  available: boolean | null
  availableLabel?: string
  secondsSinceUpdate: number | null
  isStale: boolean
  accentColor?: 'emerald' | 'sky' | 'amber' | 'indigo'
  subtitle?: string
  indicatorPercent?: number | null
}

const ACCENT_MAP = {
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    bar: 'bg-emerald-500',
  },
  sky: {
    iconBg: 'bg-sky-50 text-sky-600 ring-sky-100',
    bar: 'bg-sky-500',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600 ring-amber-100',
    bar: 'bg-amber-500',
  },
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
    bar: 'bg-indigo-500',
  },
}

export function MetricCard({
  title,
  value,
  unit,
  icon: Icon,
  available,
  availableLabel,
  secondsSinceUpdate,
  isStale,
  accentColor = 'emerald',
  subtitle,
  indicatorPercent,
}: MetricCardProps) {
  const accent = ACCENT_MAP[accentColor]
  const clampedPercent =
    indicatorPercent !== null && indicatorPercent !== undefined
      ? Math.max(0, Math.min(100, indicatorPercent))
      : null

  return (
    <Card className="relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span
              className={cn(
                'text-2xl font-bold tracking-tight tabular-nums sm:text-3xl',
                available === false ? 'text-slate-400' : 'text-slate-900'
              )}
            >
              {value}
            </span>
            <span className="text-sm font-medium text-slate-500">{unit}</span>
          </div>
          {subtitle && <p className="mt-1 truncate text-xs text-slate-500">{subtitle}</p>}
        </div>

        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1',
            accent.iconBg
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {/* Subtle visual level indicator */}
      {clampedPercent !== null && (
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn('h-full rounded-full transition-all duration-500', accent.bar)}
            style={{ width: `${Math.max(clampedPercent, 2)}%` }}
          />
        </div>
      )}

      {/* Footer status */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        {available === true ? (
          <Badge variant="normal">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {availableLabel ?? 'Connected'}
          </Badge>
        ) : available === false ? (
          <Badge variant="critical">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            {availableLabel ?? 'Disconnected'}
          </Badge>
        ) : (
          <Badge variant="offline">Unknown</Badge>
        )}

        <span
          className={cn(
            'text-[11px] font-medium tabular-nums',
            isStale ? 'text-amber-600' : 'text-slate-400'
          )}
        >
          {isStale ? `Stale · ${formatSecondsAgo(secondsSinceUpdate)}` : formatSecondsAgo(secondsSinceUpdate)}
        </span>
      </div>
    </Card>
  )
}
