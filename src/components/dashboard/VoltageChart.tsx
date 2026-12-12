import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Activity } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatNumber } from '@/lib/utils'
import type { TelemetryPoint } from '@/types/solar'

interface VoltageChartProps {
  points: TelemetryPoint[]
  sourceLabel?: string
}

export function VoltageChart({
  points,
  sourceLabel = 'Live Session Buffer',
}: VoltageChartProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Activity className="h-4 w-4 text-sky-600" />
            Voltage &amp; Current
          </CardTitle>
          <CardDescription className="mt-1">
            Dual Y-axis trend for panel voltage (V) and current (A)
          </CardDescription>
        </div>
        <Badge variant="info">{sourceLabel}</Badge>
      </CardHeader>

      <CardContent>
        {points.length === 0 ? (
          <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
            <p className="text-sm font-medium text-slate-600">Waiting for live telemetry</p>
            <p className="mt-1 max-w-xs text-xs text-slate-400">
              Voltage and current points plot separately on left/right axes.
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  minTickGap={24}
                />
                <YAxis
                  yAxisId="voltage"
                  orientation="left"
                  tick={{ fontSize: 11, fill: '#0284c7' }}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  tickFormatter={(v) => `${Number(v).toFixed(1)}V`}
                />
                <YAxis
                  yAxisId="current"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#6366f1' }}
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  tickFormatter={(v) => `${Number(v).toFixed(3)}A`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown, name: string) =>
                    name === 'voltage'
                      ? [`${formatNumber(typeof value === 'number' ? value : null, 3)} V`, 'Voltage']
                      : [`${formatNumber(typeof value === 'number' ? value : null, 3)} A`, 'Current']
                  }
                />
                <Line
                  yAxisId="voltage"
                  type="monotone"
                  dataKey="voltage"
                  stroke="#0284c7"
                  strokeWidth={2.2}
                  dot={{ r: points.length <= 20 ? 3 : 0, fill: '#0284c7' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="current"
                  type="monotone"
                  dataKey="current"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={{ r: points.length <= 20 ? 3 : 0, fill: '#6366f1' }}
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
              <span className="h-2 w-2 rounded-full bg-sky-600" /> Voltage (V, left axis)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-500" /> Current (A, right axis)
            </span>
          </div>
          <span className="tabular-nums">{points.length} reading{points.length === 1 ? '' : 's'}</span>
        </div>
      </CardContent>
    </Card>
  )
}
