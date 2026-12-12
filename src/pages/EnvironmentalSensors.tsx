import { EnvironmentalSensorsPanel } from '@/components/dashboard/EnvironmentalSensorsPanel'
import { LightChart } from '@/components/dashboard/LightChart'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatNumber } from '@/lib/utils'
import type { SolarSensorData, TelemetryPoint } from '@/types/solar'

interface EnvironmentalSensorsProps {
  data: SolarSensorData | null
  sessionPoints: TelemetryPoint[]
}

export function EnvironmentalSensors({ data, sessionPoints }: EnvironmentalSensorsProps) {
  const sensorDelta =
    data?.gy30_lux !== null &&
    data?.gy30_lux !== undefined &&
    data?.veml7700_lux !== null &&
    data?.veml7700_lux !== undefined
      ? Math.abs(data.gy30_lux - data.veml7700_lux)
      : null

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Environmental Sensors
        </h2>
        <p className="text-xs text-slate-500">
          Dual ambient illuminance monitoring via GY-30 (BH1750) and VEML7700
        </p>
      </div>

      <EnvironmentalSensorsPanel data={data} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-0">
            <LightChart points={sessionPoints} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Dual-Sensor Comparison</CardTitle>
            <CardDescription>Cross-check between optical channels</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-slate-600">GY-30 Reading</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {formatNumber(data?.gy30_lux, 2)} lux
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-slate-600">VEML7700 Reading</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {formatNumber(data?.veml7700_lux, 2)} lux
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-slate-600">Channel Spread</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {sensorDelta !== null ? `${formatNumber(sensorDelta, 2)} lux` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-emerald-50 p-3">
              <span className="font-medium text-emerald-800">ESP32 Average</span>
              <span className="font-mono font-semibold tabular-nums text-emerald-900">
                {formatNumber(data?.average_lux, 2)} lux
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
