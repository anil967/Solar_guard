import { Bell, Database, ShieldCheck, Sliders } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { firebaseConfig, SOLAR_LATEST_PATH } from '@/services/firebase'
import type { DashboardSettings, SolarSensorData } from '@/types/solar'

interface SettingsProps {
  settings: DashboardSettings
  onUpdateSettings: (partial: Partial<DashboardSettings>) => void
  data: SolarSensorData | null
}

export function Settings({ settings, onUpdateSettings, data }: SettingsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">Settings</h2>
        <p className="text-xs text-slate-500">
          Display preferences only. These settings do not modify ESP32 hardware parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sliders className="h-4 w-4 text-emerald-600" />
              Display &amp; Freshness Preferences
            </CardTitle>
            <CardDescription>Control dashboard warnings and alert presentation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-slate-900">Toast Notifications</p>
                <p className="text-slate-500">
                  Show popup alerts when hardware fault flags change
                </p>
              </div>
              <Switch
                checked={settings.toastAlertsEnabled}
                onCheckedChange={(checked) =>
                  onUpdateSettings({ toastAlertsEnabled: checked })
                }
              />
            </div>

            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <label htmlFor="stale-sec" className="font-semibold text-slate-900">
                  Stale Data Warning Threshold (seconds)
                </label>
                <span className="font-mono font-semibold text-emerald-700">
                  {settings.staleThresholdSeconds}s
                </span>
              </div>
              <input
                id="stale-sec"
                type="range"
                min={30}
                max={300}
                step={15}
                value={settings.staleThresholdSeconds}
                onChange={(e) =>
                  onUpdateSettings({ staleThresholdSeconds: Number(e.target.value) })
                }
                className="mt-2 w-full accent-emerald-600"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                ESP32 uploads every ~30s; recommended warning threshold is 90s.
              </p>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <label htmlFor="tilt-deg" className="font-semibold text-slate-900">
                  Reference Tilt Threshold Line (degrees)
                </label>
                <span className="font-mono font-semibold text-slate-800">
                  ±{settings.tiltFaultThresholdDeg}°
                </span>
              </div>
              <input
                id="tilt-deg"
                type="range"
                min={2}
                max={20}
                step={1}
                value={settings.tiltFaultThresholdDeg}
                onChange={(e) =>
                  onUpdateSettings({ tiltFaultThresholdDeg: Number(e.target.value) })
                }
                className="mt-2 w-full accent-emerald-600"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Visual chart reference only. Fault alerts always follow ESP32{' '}
                <code className="font-mono">tilt_fault</code>.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-4 w-4 text-sky-600" />
              Project &amp; Sensor Summary
            </CardTitle>
            <CardDescription>Read-only Firebase &amp; hardware configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-slate-500">Firebase Project</span>
              <span className="font-mono font-medium text-slate-900">
                {firebaseConfig.projectId}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-slate-500">Database Path</span>
              <span className="font-mono font-medium text-slate-900">{SOLAR_LATEST_PATH}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-slate-500">Device ID</span>
              <span className="font-mono font-medium text-slate-900">
                {data?.device ?? 'ESP32-EC200U-SOLAR'}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-slate-500">Expected Upload Cadence</span>
              <span className="font-medium text-slate-900">
                Every {settings.expectedUploadIntervalSeconds} seconds
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-slate-500">Dashboard Theme</span>
              <Badge variant="secondary">Dark Navy Sidebar / Light Workspace</Badge>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/70 p-3 text-[11px] text-emerald-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p>
                Hardware protection thresholds remain safely managed on the ESP32 firmware. This
                interface is strictly read-only toward Firebase.
              </p>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <p>
                Hardware SMS alerts are sent via the Quectel EC200U module directly by the ESP32.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
