import { Sun } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn, formatNumber } from '@/lib/utils'
import type { SolarSensorData } from '@/types/solar'

interface EnvironmentalSensorsPanelProps {
  data: SolarSensorData | null
}

function LuxGaugeBar({
  label,
  sensorModel,
  value,
  available,
  maxRef,
  colorClass,
}: {
  label: string
  sensorModel: string
  value: number | null
  available: boolean | null
  maxRef: number
  colorClass: string
}) {
  const percent = value !== null && maxRef > 0 ? Math.min(100, (value / maxRef) * 100) : 0

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          <p className="text-[11px] text-slate-500">{sensorModel}</p>
        </div>
        {available === true ? (
          <Badge variant="normal">Connected</Badge>
        ) : available === false ? (
          <Badge variant="critical">Disconnected</Badge>
        ) : (
          <Badge variant="offline">Derived</Badge>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-2xl font-bold tabular-nums text-slate-900">
          {formatNumber(value, 2)}
        </span>
        <span className="text-xs font-medium text-slate-500">lux</span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className={cn('h-full rounded-full transition-all duration-500', colorClass)}
          style={{ width: `${value !== null && value > 0 ? Math.max(percent, 2) : 0}%` }}
        />
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
        <span>0 lux</span>
        <span>Scale ref: {maxRef.toLocaleString()} lux</span>
      </div>
    </div>
  )
}

export function EnvironmentalSensorsPanel({ data }: EnvironmentalSensorsPanelProps) {
  const maxDynamic = Math.max(
    1000,
    Math.ceil(
      Math.max(
        data?.gy30_lux ?? 0,
        data?.veml7700_lux ?? 0,
        data?.average_lux ?? 0
      ) / 500
    ) * 500
  )

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sun className="h-4 w-4 text-amber-500" />
          Environmental Light Intensity Monitoring
        </CardTitle>
        <CardDescription>
          Independent readings from dual optical sensors and their averaged illuminance
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <LuxGaugeBar
            label="GY-30 Light Sensor"
            sensorModel="BH1750 I²C Digital Lux"
            value={data?.gy30_lux ?? null}
            available={data?.gy30_available ?? null}
            maxRef={maxDynamic}
            colorClass="bg-amber-500"
          />
          <LuxGaugeBar
            label="VEML7700 Light Sensor"
            sensorModel="High-Accuracy Ambient Lux"
            value={data?.veml7700_lux ?? null}
            available={data?.veml7700_available ?? null}
            maxRef={maxDynamic}
            colorClass="bg-sky-500"
          />
          <LuxGaugeBar
            label="Average Light Intensity"
            sensorModel="Combined ESP32 reading"
            value={data?.average_lux ?? null}
            available={
              data?.gy30_available === true || data?.veml7700_available === true
                ? true
                : data
                  ? false
                  : null
            }
            maxRef={maxDynamic}
            colorClass="bg-emerald-500"
          />
        </div>
      </CardContent>
    </Card>
  )
}
