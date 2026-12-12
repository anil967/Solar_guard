import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Sun } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatNumber } from '@/lib/utils'
import type { TelemetryPoint } from '@/types/solar'

interface LightChartProps {
  points: TelemetryPoint[]
  sourceLabel?: string
}

export function LightChart({ points, sourceLabel = 'Live Session Buffer' }: LightChartProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sun className="h-4 w-4 text-amber-500" />
            Light Intensity Sensors
          </CardTitle>
          <CardDescription className="mt-1">
            GY-30, VEML7700, and combined average illuminance (lux)
          </CardDescription>
        </div>
        <Badge variant="info">{sourceLabel}</Badge>
      </CardHeader>

      <CardContent>
        {points.length === 0 ? (
          <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
            <p className="text-sm font-medium text-slate-600">Waiting for live telemetry</p>
            <p className="mt-1 max-w-xs text-xs text-slate-400">
              Ambient light curves plot here automatically upon update.
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  width={54}
                  tickFormatter={(v) => `${Number(v).toLocaleString()}`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown, name: string) => {
                    const label =
                      name === 'gy30_lux'
                        ? 'GY-30'
                        : name === 'veml7700_lux'
                          ? 'VEML7700'
                          : 'Average'
                    return [
                      `${formatNumber(typeof value === 'number' ? value : null, 1)} lux`,
                      label,
                    ]
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="gy30_lux"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ r: points.length <= 20 ? 2.5 : 0, fill: '#f59e0b' }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="veml7700_lux"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  dot={{ r: points.length <= 20 ? 2.5 : 0, fill: '#0ea5e9' }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="average_lux"
                  stroke="#16a34a"
                  strokeWidth={2.4}
                  dot={{ r: points.length <= 20 ? 3 : 0, fill: '#16a34a' }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> GY-30
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-500" /> VEML7700
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-600" /> Average
            </span>
          </div>
          <span className="tabular-nums">{points.length} reading{points.length === 1 ? '' : 's'}</span>
        </div>
      </CardContent>
    </Card>
  )
}
