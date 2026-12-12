import { useState } from 'react'
import { Toaster } from 'sonner'
import { AlertCircle, Loader2, WifiOff } from 'lucide-react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { Overview } from '@/pages/Overview'
import { LiveMonitoring } from '@/pages/LiveMonitoring'
import { SolarPerformance } from '@/pages/SolarPerformance'
import { EnvironmentalSensors } from '@/pages/EnvironmentalSensors'
import { FaultMonitoring } from '@/pages/FaultMonitoring'
import { HistoricalAnalytics } from '@/pages/HistoricalAnalytics'
import { DeviceInformation } from '@/pages/DeviceInformation'
import { Settings } from '@/pages/Settings'
import { useSolarData } from '@/hooks/useSolarData'
import type { DashboardSettings, NavPage } from '@/types/solar'

const PAGE_TITLES: Record<NavPage, string> = {
  overview: 'Overview',
  'live-monitoring': 'Live Monitoring',
  'solar-performance': 'Solar Performance',
  'environmental-sensors': 'Environmental Sensors',
  'fault-monitoring': 'Fault Monitoring',
  'historical-analytics': 'Historical Analytics',
  'device-information': 'Device Information',
  settings: 'Settings',
}

const DEFAULT_SETTINGS: DashboardSettings = {
  staleThresholdSeconds: 90,
  expectedUploadIntervalSeconds: 30,
  tiltFaultThresholdDeg: 8,
  toastAlertsEnabled: true,
  compactCards: false,
  themeMode: 'dark-sidebar',
}

export default function App() {
  const [activePage, setActivePage] = useState<NavPage>('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [settings, setSettings] = useState<DashboardSettings>(DEFAULT_SETTINGS)

  const solar = useSolarData({ settings })

  const handleUpdateSettings = (partial: Partial<DashboardSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }))
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Toaster position="top-right" richColors closeButton />

      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        activeFaultCount={solar.activeAlerts.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        deviceId={solar.data?.device ?? null}
        firebaseConnected={solar.firebaseConnected}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          deviceId={solar.data?.device ?? null}
          connectionState={solar.connectionState}
          lastReceivedAt={solar.lastReceivedAt}
          secondsSinceUpdate={solar.secondsSinceUpdate}
          now={solar.now}
          updatePulse={solar.updatePulse}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          pageTitle={PAGE_TITLES[activePage]}
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-[1600px] space-y-5">
            {/* Firebase connection error banner */}
            {solar.error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div>
                  <p className="font-semibold">Firebase Realtime Database Error</p>
                  <p className="mt-0.5 text-xs">{solar.error}</p>
                </div>
              </div>
            )}

            {/* Stale data warning banner */}
            {!solar.loading && !solar.error && solar.isStale && solar.firebaseConnected && (
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-semibold">
                    No new reading received in {Math.floor(solar.secondsSinceUpdate ?? 0)} seconds
                  </p>
                  <p className="mt-0.5">
                    The browser is connected to Firebase RTDB, but the ESP32 has not uploaded a new
                    packet within the {settings.staleThresholdSeconds}s freshness window.
                  </p>
                </div>
              </div>
            )}

            {/* Initial loading state */}
            {solar.loading ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  Connecting to Firebase Realtime Database...
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Subscribing to <code className="font-mono">solar_monitoring/latest</code>
                </p>
              </div>
            ) : !solar.hasNode && !solar.data ? (
              <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <AlertCircle className="h-8 w-8 text-slate-400" />
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  No sensor data found in database
                </p>
                <p className="mt-1 max-w-md text-xs text-slate-500">
                  Firebase returned an empty snapshot at{' '}
                  <code className="font-mono">solar_monitoring/latest</code>. As soon as your ESP32
                  uploads telemetry, this dashboard will update automatically.
                </p>
              </div>
            ) : (
              <>
                {activePage === 'overview' && (
                  <Overview
                    data={solar.data}
                    firebaseConnected={solar.firebaseConnected}
                    isStale={solar.isStale}
                    secondsSinceUpdate={solar.secondsSinceUpdate}
                    sessionPoints={solar.sessionPoints}
                    activeAlerts={solar.activeAlerts}
                    settings={settings}
                    hasHistory={solar.historyRecords.length > 0}
                  />
                )}
                {activePage === 'live-monitoring' && (
                  <LiveMonitoring
                    data={solar.data}
                    sessionPoints={solar.sessionPoints}
                    lastReceivedAt={solar.lastReceivedAt}
                    firebaseConnected={solar.firebaseConnected}
                    isStale={solar.isStale}
                  />
                )}
                {activePage === 'solar-performance' && (
                  <SolarPerformance
                    data={solar.data}
                    isStale={solar.isStale}
                    secondsSinceUpdate={solar.secondsSinceUpdate}
                    sessionPoints={solar.sessionPoints}
                    settings={settings}
                  />
                )}
                {activePage === 'environmental-sensors' && (
                  <EnvironmentalSensors
                    data={solar.data}
                    sessionPoints={solar.sessionPoints}
                  />
                )}
                {activePage === 'fault-monitoring' && (
                  <FaultMonitoring
                    data={solar.data}
                    firebaseConnected={solar.firebaseConnected}
                    isStale={solar.isStale}
                    activeAlerts={solar.activeAlerts}
                    alertLog={solar.alertLog}
                    sessionPoints={solar.sessionPoints}
                    settings={settings}
                  />
                )}
                {activePage === 'historical-analytics' && (
                  <HistoricalAnalytics
                    historyRecords={solar.historyRecords}
                    historyLoading={solar.historyLoading}
                    historyError={solar.historyError}
                    settings={settings}
                  />
                )}
                {activePage === 'device-information' && (
                  <DeviceInformation
                    data={solar.data}
                    firebaseConnected={solar.firebaseConnected}
                    lastReceivedAt={solar.lastReceivedAt}
                  />
                )}
                {activePage === 'settings' && (
                  <Settings
                    settings={settings}
                    onUpdateSettings={handleUpdateSettings}
                    data={solar.data}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
