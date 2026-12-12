import { AlertTriangle, CheckCircle2, Info, ShieldAlert, WifiOff } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn, formatNumber, formatTime } from '@/lib/utils'
import type { FaultSeverity, SolarSensorData, SystemAlert } from '@/types/solar'

interface FaultPanelProps {
  data: SolarSensorData | null
  firebaseConnected: boolean
  isStale: boolean
  activeAlerts: SystemAlert[]
  thresholdDeg: number
}

function getSeverityBadge(severity: FaultSeverity) {
  switch (severity) {
    case 'NORMAL':
      return <Badge variant="normal">NORMAL</Badge>
    case 'WARNING':
      return <Badge variant="warning">WARNING</Badge>
    case 'CRITICAL':
      return <Badge variant="critical">CRITICAL</Badge>
    case 'OFFLINE':
      return <Badge variant="offline">OFFLINE</Badge>
  }
}

export function FaultPanel({
  data,
  firebaseConnected,
  isStale,
  activeAlerts,
  thresholdDeg,
}: FaultPanelProps) {
  const anySensorOffline =
    data?.ina219_available === false ||
    data?.gy30_available === false ||
    data?.veml7700_available === false

  const checks: Array<{
    label: string
    severity: FaultSeverity
    detail: string
    source: string
  }> = [
    {
      label: 'Panel Tilt Fault',
      severity: !data ? 'OFFLINE' : data.tilt_fault === true ? 'CRITICAL' : 'NORMAL',
      detail: !data
        ? 'Waiting for hardware telemetry'
        : data.tilt_fault === true
          ? `Tilt exceeds threshold (${formatNumber(data.tilt_angle, 2)}° / ±${thresholdDeg}°)`
          : `Tilt within threshold (${formatNumber(data.tilt_angle, 2)}° / ±${thresholdDeg}°)`,
      source: 'ESP32 tilt_fault',
    },
    {
      label: 'Low Power Fault',
      severity: !data ? 'OFFLINE' : data.power_fault === true ? 'CRITICAL' : 'NORMAL',
      detail: !data
        ? 'Waiting for hardware telemetry'
        : data.power_fault === true
          ? `Actual ${formatNumber(data.power, 3)} W below expected ${formatNumber(data.expected_power, 3)} W`
          : `Actual ${formatNumber(data.power, 3)} W (expected ${formatNumber(data.expected_power, 3)} W)`,
      source: 'ESP32 power_fault',
    },
    {
      label: 'Sensor Availability',
      severity: !data ? 'OFFLINE' : anySensorOffline ? 'WARNING' : 'NORMAL',
      detail: !data
        ? 'No sensor report received'
        : anySensorOffline
          ? 'One or more I²C sensors reported disconnected'
          : 'INA219, GY-30, and VEML7700 all connected',
      source: 'ESP32 *_available',
    },
    {
      label: 'Firebase Connection',
      severity: !firebaseConnected ? 'OFFLINE' : isStale ? 'WARNING' : 'NORMAL',
      detail: !firebaseConnected
        ? 'Client disconnected from Firebase RTDB'
        : isStale
          ? 'Connected, waiting for fresh upload (>90s elapsed)'
          : 'Real-time listener receiving live updates',
      source: 'RTDB .info/connected',
    },
  ]

  const hasSmsField = data?.sms_delivered !== undefined || data?.sms_status !== undefined

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldAlert
              className={cn(
                'h-4 w-4',
                activeAlerts.length > 0 ? 'text-red-600' : 'text-emerald-600'
              )}
            />
            Fault Monitoring
          </CardTitle>
          <CardDescription className="mt-1">
            Hardware-reported fault flags are used as the primary source of truth
          </CardDescription>
        </div>

        <Badge variant={activeAlerts.length > 0 ? 'critical' : 'normal'}>
          {activeAlerts.length > 0 ? `${activeAlerts.length} Active` : 'All Clear'}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {checks.map((item) => (
            <div
              key={item.label}
              className={cn(
                'rounded-xl border p-3 transition-colors',
                item.severity === 'CRITICAL'
                  ? 'border-red-200 bg-red-50/60'
                  : item.severity === 'WARNING'
                    ? 'border-amber-200 bg-amber-50/60'
                    : item.severity === 'OFFLINE'
                      ? 'border-slate-200 bg-slate-50/80'
                      : 'border-emerald-100 bg-emerald-50/30'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">{item.label}</span>
                {getSeverityBadge(item.severity)}
              </div>
              <p className="mt-1.5 text-xs text-slate-600">{item.detail}</p>
              <p className="mt-1 font-mono text-[10px] text-slate-400">Source: {item.source}</p>
            </div>
          ))}
        </div>

        {/* Active alerts list */}
        {activeAlerts.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Active Alerts
            </p>
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  'flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-xs',
                  alert.severity === 'CRITICAL'
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : alert.severity === 'WARNING'
                      ? 'border-amber-200 bg-amber-50 text-amber-900'
                      : 'border-slate-200 bg-slate-100 text-slate-800'
                )}
              >
                {alert.severity === 'OFFLINE' ? (
                  <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">{alert.title}</span>
                    <span className="font-mono text-[10px] opacity-75">
                      {formatTime(alert.timestamp)}
                    </span>
                  </div>
                  <p className="mt-0.5 opacity-90">{alert.description}</p>
                  <p className="mt-1 font-mono text-[11px] font-medium">
                    Current: {alert.currentValue}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SMS Alert disclaimer */}
        <div className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2.5 text-[11px] text-slate-600">
          {hasSmsField ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          ) : (
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          )}
          <p>
            {hasSmsField ? (
              <>
                Hardware SMS status reported:{' '}
                <span className="font-mono font-semibold">
                  {data?.sms_status ?? (data?.sms_delivered ? 'delivered' : 'not_delivered')}
                </span>
              </>
            ) : (
              <>
                SMS alerts are dispatched directly by the ESP32 via the Quectel EC200U GSM
                module. No SMS delivery confirmation field is currently uploaded to Firebase.
              </>
            )}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
