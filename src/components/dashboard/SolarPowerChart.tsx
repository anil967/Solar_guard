import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Zap } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatNumber } from '@/lib/utils'
import type { TelemetryPoint } from '@/types/solar'

interface SolarPowerChartProps {
  points: TelemetryPoint[]
  sourceLabel?: string
}

export function SolarPowerChart({
  points,
  sourceLabel = 'Live Session Buffer',
}: SolarPowerChartProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Zap className="h-4 w-4 text-emerald-600" />
            Solar Power Output
          </CardTitle>
          <CardDescription className="mt-1">
            Actual power (W) vs expected power (W) over time
          </CardDescription>
        </div>
        <Badge variant="info">{sourceLabel}</Badge>
      </CardHeader>

      <CardContent>
        {points.length === 0 ? (
          <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
            <p className="text-sm font-medium text-slate-600">Waiting for live telemetry</p>
            <p className="mt-1 max-w-xs text-xs text-slate-400">
              Readings appear here automatically as Firebase pushes updates.
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="powerFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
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
                  width={48}
                  tickFormatter={(v) => `${Number(v).toFixed(2)}`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown, name: string) => [
                    `${formatNumber(typeof value === 'number' ? value : null, 3)} W`,
                    name === 'power' ? 'Actual Power' : 'Expected Power',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="power"
                  stroke="#16a34a"
                  strokeWidth={2.2}
                  fill="url(#powerFill)"
                  dot={{ r: points.length <= 20 ? 3 : 0, fill: '#16a34a' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="expected_power"
                  stroke="#64748b"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fill="none"
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-600" /> Actual Power (W)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 border-t-2 border-dashed border-slate-500" /> Expected
              Power (W)
            </span>
          </div>
          <span className="tabular-nums">{points.length} reading{points.length === 1 ? '' : 's'}</span>
        </div>
      </CardContent>
    </Card>
  )
}
