import { CheckCircle2, CloudOff, Cpu, Sun, Zap } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn, formatNumber, formatUptime } from '@/lib/utils'
import type { SolarSensorData } from '@/types/solar'

interface SensorStatusProps {
  data: SolarSensorData | null
  firebaseConnected: boolean
}

export function SensorStatus({ data, firebaseConnected }: SensorStatusProps) {
  const sensors = [
    {
      name: 'INA219',
      role: 'Voltage / Current / Power',
      available: data?.ina219_available ?? null,
      icon: Zap,
    },
    {
      name: 'GY-30 (BH1750)',
      role: 'Ambient Light Sensor',
      available: data?.gy30_available ?? null,
      icon: Sun,
    },
    {
      name: 'VEML7700',
      role: 'High-Precision Lux Sensor',
      available: data?.veml7700_available ?? null,
      icon: Sun,
    },
  ]

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Cpu className="h-4 w-4 text-emerald-600" />
          System Information &amp; Hardware
        </CardTitle>
        <CardDescription>ESP32 telemetry summary and sensor bus health</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <p className="text-[11px] font-medium text-slate-500">Device ID</p>
            <p className="mt-0.5 truncate font-mono text-xs font-semibold text-slate-800">
              {data?.device ?? 'ESP32-EC200U-SOLAR'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <p className="text-[11px] font-medium text-slate-500">ESP32 Uptime</p>
            <p className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-800">
              {formatUptime(data?.uptime)}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <p className="text-[11px] font-medium text-slate-500">Successful Uploads</p>
            <p className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-800">
              {data?.upload_count !== null && data?.upload_count !== undefined
                ? formatNumber(data.upload_count, 0)
                : '—'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <p className="text-[11px] font-medium text-slate-500">Calibration</p>
            <p className="mt-0.5 text-xs font-semibold text-slate-800">
              {data?.calibration_complete === true
                ? 'Completed'
                : data?.calibration_complete === false
                  ? 'Running'
                  : '—'}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {sensors.map((sensor) => {
            const Icon = sensor.icon
            const online = sensor.available === true
            const offline = sensor.available === false
            return (
              <div
                key={sensor.name}
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2.5 transition-colors hover:bg-slate-50/60"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg',
                      online
                        ? 'bg-emerald-50 text-emerald-600'
                        : offline
                          ? 'bg-red-50 text-red-600'
                          : 'bg-slate-100 text-slate-500'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">{sensor.name}</p>
                    <p className="text-[11px] text-slate-500">{sensor.role}</p>
                  </div>
                </div>

                {online ? (
                  <Badge variant="normal">Connected</Badge>
                ) : offline ? (
                  <Badge variant="critical">Disconnected</Badge>
                ) : (
                  <Badge variant="offline">Unknown</Badge>
                )}
              </div>
            )
          })}

          <div className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg',
                  firebaseConnected
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-slate-100 text-slate-500'
                )}
              >
                {firebaseConnected ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <CloudOff className="h-4 w-4" />
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">Firebase RTDB</p>
                <p className="text-[11px] text-slate-500">Client WebSocket listener</p>
              </div>
            </div>
            {firebaseConnected ? (
              <Badge variant="normal">Connected</Badge>
            ) : (
              <Badge variant="offline">Offline</Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
