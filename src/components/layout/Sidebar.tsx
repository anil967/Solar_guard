import {
  Activity,
  AlertTriangle,
  BarChart3,
  Cpu,
  LayoutDashboard,
  Settings,
  Sun,
  X,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { NavPage } from '@/types/solar'

interface SidebarProps {
  activePage: NavPage
  onSelectPage: (page: NavPage) => void
  activeFaultCount: number
  mobileOpen: boolean
  onCloseMobile: () => void
  deviceId: string | null
  firebaseConnected: boolean
}

const NAV_ITEMS: Array<{
  id: NavPage
  label: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'live-monitoring', label: 'Live Monitoring', icon: Activity },
  { id: 'solar-performance', label: 'Solar Performance', icon: Zap },
  { id: 'environmental-sensors', label: 'Environmental Sensors', icon: Sun },
  { id: 'fault-monitoring', label: 'Fault Monitoring', icon: AlertTriangle },
  { id: 'historical-analytics', label: 'Historical Analytics', icon: BarChart3 },
  { id: 'device-information', label: 'Device Information', icon: Cpu },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function Sidebar({
  activePage,
  onSelectPage,
  activeFaultCount,
  mobileOpen,
  onCloseMobile,
  deviceId,
  firebaseConnected,
}: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0b1220] text-slate-300 transition-transform duration-200 ease-out lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 ring-1 ring-emerald-500/30">
              <Sun className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-white">
                SolarGuard IoT
              </p>
              <p className="truncate text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Efficiency Monitor
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Monitoring Console
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activePage === item.id
            const showBadge = item.id === 'fault-monitoring' && activeFaultCount > 0

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPage(item.id)
                  onCloseMobile()
                }}
                className={cn(
                  'group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-all cursor-pointer',
                  active
                    ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/25'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-colors',
                    active ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'
                  )}
                />
                <span className="flex-1 truncate">{item.label}</span>
                {showBadge && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500/20 px-1.5 text-[10px] font-semibold text-red-300 ring-1 ring-red-500/40">
                    {activeFaultCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Bottom device status footer */}
        <div className="border-t border-slate-800/80 p-4">
          <div className="rounded-lg bg-slate-900/90 p-3 ring-1 ring-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Target Node
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 text-[10px] font-medium',
                  firebaseConnected ? 'text-emerald-400' : 'text-slate-400'
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    firebaseConnected ? 'bg-emerald-400 animate-pulse-dot' : 'bg-red-400'
                  )}
                />
                {firebaseConnected ? 'RTDB Link' : 'Offline'}
              </span>
            </div>
            <p className="mt-1.5 truncate font-mono text-xs font-medium text-slate-200">
              {deviceId ?? 'ESP32-EC200U-SOLAR'}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">Quectel EC200U GSM Uplink</p>
          </div>
        </div>
      </aside>
    </>
  )
}
