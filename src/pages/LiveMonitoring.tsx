import { Activity, Radio, Database } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatNumber, formatTime, formatUptime } from '@/lib/utils'
import { SOLAR_LATEST_PATH } from '@/services/firebase'
import type { SolarSensorData, TelemetryPoint } from '@/types/solar'

interface LiveMonitoringProps {
  data: SolarSensorData | null
  sessionPoints: TelemetryPoint[]
  lastReceivedAt: number | null
  firebaseConnected: boolean
  isStale: boolean
}

export function LiveMonitoring({
  data,
  sessionPoints,
  lastReceivedAt,
  firebaseConnected,
  isStale,
}: LiveMonitoringProps) {
  const recentRows = [...sessionPoints].reverse().slice(0, 20)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">Live Monitoring</h2>
          <p className="text-xs text-slate-500">
            Real-time payload stream from Firebase listener on{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">
              {SOLAR_LATEST_PATH}
            </code>
          </p>
        </div>
        <Badge variant={!firebaseConnected ? 'offline' : isStale ? 'warning' : 'normal'}>
          <Radio className="h-3 w-3" />
          {!firebaseConnected ? 'Offline' : isStale ? 'Stale' : 'Streaming Live'}
        </Badge>
      </div>

      {/* Live key-value snapshot */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Database className="h-4 w-4 text-emerald-600" />
            Latest Firebase Snapshot
          </CardTitle>
          <CardDescription>
            Received at {lastReceivedAt ? formatTime(lastReceivedAt) : '—'} · Upload #
            {data?.upload_count ?? '—'} · Uptime {formatUptime(data?.uptime)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!data ? (
            <p className="text-sm text-slate-500">Waiting for data from Firebase...</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {[
                { k: 'voltage', v: `${formatNumber(data.voltage, 3)} V` },
                { k: 'current', v: `${formatNumber(data.current, 3)} A` },
                { k: 'power', v: `${formatNumber(data.power, 3)} W` },
                { k: 'expected_power', v: `${formatNumber(data.expected_power, 3)} W` },
                { k: 'gy30_lux', v: `${formatNumber(data.gy30_lux, 2)} lux` },
                { k: 'veml7700_lux', v: `${formatNumber(data.veml7700_lux, 2)} lux` },
                { k: 'average_lux', v: `${formatNumber(data.average_lux, 2)} lux` },
                { k: 'tilt_angle', v: `${formatNumber(data.tilt_angle, 2)}°` },
                { k: 'tilt_fault', v: String(data.tilt_fault) },
                { k: 'power_fault', v: String(data.power_fault) },
                { k: 'calibration_complete', v: String(data.calibration_complete) },
                { k: 'upload_count', v: String(data.upload_count ?? '—') },
              ].map((item) => (
                <div key={item.k} className="rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                  <p className="truncate font-mono text-[10px] text-slate-500">{item.k}</p>
                  <p className="mt-1 truncate font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {item.v}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Live stream table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Activity className="h-4 w-4 text-emerald-600" />
            Session Telemetry Feed
          </CardTitle>
          <CardDescription>
            Last {recentRows.length} readings received in this browser session (in-memory only)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-4">Received</th>
                  <th className="py-2.5 pr-4">Upload #</th>
                  <th className="py-2.5 pr-4">Voltage</th>
                  <th className="py-2.5 pr-4">Current</th>
                  <th className="py-2.5 pr-4">Power</th>
                  <th className="py-2.5 pr-4">Avg Lux</th>
                  <th className="py-2.5 pr-4">Tilt</th>
                  <th className="py-2.5">Hardware Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {recentRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No packets received yet.
                    </td>
                  </tr>
                ) : (
                  recentRows.map((row) => {
                    const fault = row.tilt_fault === true || row.power_fault === true
                    return (
                      <tr key={row.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 pr-4 font-mono text-slate-700">{row.label}</td>
                        <td className="py-2.5 pr-4 font-mono text-slate-600">
                          {row.upload_count ?? '—'}
                        </td>
                        <td className="py-2.5 pr-4 font-medium text-slate-900">
                          {formatNumber(row.voltage, 3)} V
                        </td>
                        <td className="py-2.5 pr-4 font-medium text-slate-900">
                          {formatNumber(row.current, 3)} A
                        </td>
                        <td className="py-2.5 pr-4 font-medium text-emerald-700">
                          {formatNumber(row.power, 3)} W
                        </td>
                        <td className="py-2.5 pr-4 text-slate-700">
                          {formatNumber(row.average_lux, 1)} lux
                        </td>
                        <td className="py-2.5 pr-4 text-slate-700">
                          {formatNumber(row.tilt_angle, 2)}°
                        </td>
                        <td className="py-2.5">
                          <Badge variant={fault ? 'critical' : 'normal'}>
                            {fault ? 'FAULT' : 'NORMAL'}
                          </Badge>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
