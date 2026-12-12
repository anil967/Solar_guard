import { Cpu, Database, Radio, Server } from 'lucide-react'
import { SensorStatus } from '@/components/dashboard/SensorStatus'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { firebaseConfig, SOLAR_HISTORY_PATH, SOLAR_LATEST_PATH } from '@/services/firebase'
import { formatDateTime, formatUptime } from '@/lib/utils'
import type { SolarSensorData } from '@/types/solar'

interface DeviceInformationProps {
  data: SolarSensorData | null
  firebaseConnected: boolean
  lastReceivedAt: number | null
}

export function DeviceInformation({
  data,
  firebaseConnected,
  lastReceivedAt,
}: DeviceInformationProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">Device Information</h2>
        <p className="text-xs text-slate-500">
          Hardware node metadata, sensor bus availability, and Firebase endpoint configuration
        </p>
      </div>

      <SensorStatus data={data} firebaseConnected={firebaseConnected} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Cpu className="h-4 w-4 text-emerald-600" />
              Edge Controller Details
            </CardTitle>
            <CardDescription>Reported directly by the ESP32 firmware</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {[
              { label: 'Device ID', value: data?.device ?? 'ESP32-EC200U-SOLAR', mono: true },
              { label: 'Modem / Uplink', value: 'Quectel EC200U GSM/LTE' },
              { label: 'ESP32 Uptime', value: formatUptime(data?.uptime), mono: true },
              {
                label: 'Upload Count',
                value: data?.upload_count !== null && data?.upload_count !== undefined
                  ? String(data.upload_count)
                  : '—',
                mono: true,
              },
              {
                label: 'Last Client Receipt',
                value: lastReceivedAt ? formatDateTime(lastReceivedAt) : 'Waiting...',
              },
              {
                label: 'Calibration Complete',
                value:
                  data?.calibration_complete === true
                    ? 'Yes (Completed)'
                    : data?.calibration_complete === false
                      ? 'No (Running)'
                      : 'Unknown',
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 last:pb-0"
              >
                <span className="text-slate-500">{row.label}</span>
                <span className={row.mono ? 'font-mono font-medium text-slate-900' : 'font-medium text-slate-900'}>
                  {row.value}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-4 w-4 text-sky-600" />
              Firebase RTDB Connection
            </CardTitle>
            <CardDescription>Modular Firebase JS SDK real-time subscription</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {[
              { label: 'Project ID', value: firebaseConfig.projectId, mono: true },
              { label: 'Auth Domain', value: firebaseConfig.authDomain, mono: true },
              { label: 'Latest Path', value: SOLAR_LATEST_PATH, mono: true },
              { label: 'History Path', value: SOLAR_HISTORY_PATH, mono: true },
              { label: 'Transport', value: 'Firebase onValue() WebSocket Listener' },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 last:pb-0"
              >
                <span className="shrink-0 text-slate-500">{row.label}</span>
                <span className={row.mono ? 'truncate font-mono font-medium text-slate-900' : 'font-medium text-slate-900'}>
                  {row.value}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2">
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <Server className="h-3.5 w-3.5" /> Link State
              </span>
              <Badge variant={firebaseConnected ? 'normal' : 'offline'}>
                <Radio className="h-3 w-3" />
                {firebaseConnected ? 'Connected' : 'Disconnected'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
