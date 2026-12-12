import { Clock, Cpu, Menu, Radio, Wifi, WifiOff } from 'lucide-react'
import { cn, formatDateTime, formatSecondsAgo, formatTime } from '@/lib/utils'
import type { ConnectionState } from '@/types/solar'

interface HeaderProps {
  deviceId: string | null
  connectionState: ConnectionState
  lastReceivedAt: number | null
  secondsSinceUpdate: number | null
  now: number
  updatePulse: boolean
  onOpenMobileMenu: () => void
  pageTitle: string
}

export function Header({
  deviceId,
  connectionState,
  lastReceivedAt,
  secondsSinceUpdate,
  now,
  updatePulse,
  onOpenMobileMenu,
  pageTitle,
}: HeaderProps) {
  const isHealthy = connectionState === 'connected'
  const isWarning = connectionState === 'stale' || connectionState === 'connecting'

  const statusLabel =
    connectionState === 'connected'
      ? 'Firebase Live'
      : connectionState === 'stale'
        ? 'Data Stale'
        : connectionState === 'connecting'
          ? 'Connecting...'
          : connectionState === 'error'
            ? 'RTDB Error'
            : 'Disconnected'

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                Solar Efficiency Monitoring System
              </h1>
              <span className="hidden rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-block">
                {pageTitle}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-600">
                <Cpu className="h-3 w-3 text-slate-400" />
                {deviceId ?? 'ESP32-EC200U-SOLAR'}
              </span>
              <span className="hidden text-slate-300 sm:inline">•</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3 w-3 text-slate-400" />
                {formatDateTime(now)}
              </span>
            </div>
          </div>
        </div>

        {/* Status indicators */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Live monitoring indicator */}
          <div
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              isHealthy
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : isWarning
                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                  : 'border-red-200 bg-red-50 text-red-700'
            )}
          >
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                isHealthy
                  ? 'bg-emerald-500 animate-pulse-dot'
                  : isWarning
                    ? 'bg-amber-500'
                    : 'bg-red-500'
              )}
            />
            {isHealthy ? (
              <Wifi className="h-3.5 w-3.5" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" />
            )}
            <span>{statusLabel}</span>
          </div>

          {/* Last received pill */}
          <div
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-all tabular-nums',
              updatePulse
                ? 'border-emerald-300 bg-emerald-50/90 text-emerald-800'
                : 'border-slate-200 bg-slate-50 text-slate-600'
            )}
            title="Client receipt time of last Firebase update"
          >
            <Radio
              className={cn(
                'h-3.5 w-3.5',
                updatePulse ? 'text-emerald-600' : 'text-slate-400'
              )}
            />
            <span className="hidden sm:inline">Last rx:</span>
            <span className="font-medium text-slate-800">
              {lastReceivedAt ? formatTime(lastReceivedAt) : 'Waiting...'}
            </span>
            <span className="text-[11px] text-slate-400">
              ({formatSecondsAgo(secondsSinceUpdate)})
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
