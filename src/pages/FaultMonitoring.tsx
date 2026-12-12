import { AlertTriangle, CheckCircle2, History } from 'lucide-react'
import { FaultPanel } from '@/components/dashboard/FaultPanel'
import { TiltChart } from '@/components/dashboard/TiltChart'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/utils'
import type {
  DashboardSettings,
  SolarSensorData,
  SystemAlert,
  TelemetryPoint,
} from '@/types/solar'

interface FaultMonitoringProps {
  data: SolarSensorData | null
  firebaseConnected: boolean
  isStale: boolean
  activeAlerts: SystemAlert[]
  alertLog: SystemAlert[]
  sessionPoints: TelemetryPoint[]
  settings: DashboardSettings
}

export function FaultMonitoring({
  data,
  firebaseConnected,
  isStale,
  activeAlerts,
  alertLog,
  sessionPoints,
  settings,
}: FaultMonitoringProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Fault Monitoring &amp; Alerts
        </h2>
        <p className="text-xs text-slate-500">
          Real-time hardware fault flags, sensor availability warnings, and alert transitions
        </p>
      </div>

      <FaultPanel
        data={data}
        firebaseConnected={firebaseConnected}
        isStale={isStale}
        activeAlerts={activeAlerts}
        thresholdDeg={settings.tiltFaultThresholdDeg}
      />

      <TiltChart points={sessionPoints} thresholdDeg={settings.tiltFaultThresholdDeg} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4 text-slate-600" />
            Session Alert Log
          </CardTitle>
          <CardDescription>
            Tracks active and resolved alerts observed during the current browser session
          </CardDescription>
        </CardHeader>
        <CardContent>
          {alertLog.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center">
              <CheckCircle2 className="h-7 w-7 text-emerald-500" />
              <p className="mt-2 text-sm font-medium text-slate-700">No faults recorded</p>
              <p className="mt-1 text-xs text-slate-400">
                All hardware fault flags and sensor statuses are normal during this session.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {alertLog.map((alert) => (
                <div
                  key={`${alert.id}-${alert.timestamp}`}
                  className="flex flex-wrap items-start justify-between gap-3 py-3 text-xs"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle
                      className={
                        alert.status === 'Active'
                          ? 'mt-0.5 h-4 w-4 shrink-0 text-red-500'
                          : 'mt-0.5 h-4 w-4 shrink-0 text-slate-400'
                      }
                    />
                    <div>
                      <p className="font-semibold text-slate-900">{alert.title}</p>
                      <p className="mt-0.5 text-slate-600">{alert.description}</p>
                      <p className="mt-1 font-mono text-[11px] text-slate-500">
                        Value: {alert.currentValue} · Detected {formatDateTime(alert.timestamp)}
                        {alert.resolvedAt ? ` · Resolved ${formatDateTime(alert.resolvedAt)}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        alert.severity === 'CRITICAL'
                          ? 'critical'
                          : alert.severity === 'WARNING'
                            ? 'warning'
                            : alert.severity === 'OFFLINE'
                              ? 'offline'
                              : 'normal'
                      }
                    >
                      {alert.severity}
                    </Badge>
                    <Badge variant={alert.status === 'Active' ? 'critical' : 'secondary'}>
                      {alert.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
