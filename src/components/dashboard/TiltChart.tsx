import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Compass } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatNumber } from '@/lib/utils'
import type { TelemetryPoint } from '@/types/solar'

interface TiltChartProps {
  points: TelemetryPoint[]
  thresholdDeg: number
  sourceLabel?: string
}

export function TiltChart({
  points,
  thresholdDeg,
  sourceLabel = 'Live Session Buffer',
}: TiltChartProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Compass className="h-4 w-4 text-emerald-600" />
            Panel Tilt Angle
          </CardTitle>
          <CardDescription className="mt-1">
            Panel inclination with {thresholdDeg}° fault threshold reference
          </CardDescription>
        </div>
        <Badge variant="info">{sourceLabel}</Badge>
      </CardHeader>

      <CardContent>
        {points.length === 0 ? (
          <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
            <p className="text-sm font-medium text-slate-600">Waiting for live telemetry</p>
            <p className="mt-1 max-w-xs text-xs text-slate-400">
              Tilt stability readings appear here as they arrive.
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  minTickGap={24}
                />
                <YAxis
                  domain={[0, (dataMax: number) => Math.max(thresholdDeg + 4, Math.ceil(dataMax + 2))]}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tickFormatter={(v) => `${v}°`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [
                    `${formatNumber(typeof value === 'number' ? value : null, 2)}°`,
                    'Tilt Angle',
                  ]}
                />
                <ReferenceLine
                  y={thresholdDeg}
                  stroke="#dc2626"
                  strokeDasharray="5 4"
                  strokeWidth={1.5}
                  label={{
                    value: `Threshold ${thresholdDeg}°`,
                    position: 'insideTopRight',
                    fill: '#dc2626',
                    fontSize: 10,
                    fontWeight: 600,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="tilt_angle"
                  stroke="#0f172a"
                  strokeWidth={2.2}
                  dot={{ r: points.length <= 20 ? 3 : 0, fill: '#0f172a' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-900" /> Tilt Angle (°)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 border-t-2 border-dashed border-red-600" /> {thresholdDeg}°
              Threshold
            </span>
          </div>
          <span className="tabular-nums">{points.length} reading{points.length === 1 ? '' : 's'}</span>
        </div>
      </CardContent>
    </Card>
  )
}
