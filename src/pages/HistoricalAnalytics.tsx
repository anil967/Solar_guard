import { useMemo, useState } from 'react'
import { BarChart3, Calendar, Database, Info } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SolarPowerChart } from '@/components/dashboard/SolarPowerChart'
import { VoltageChart } from '@/components/dashboard/VoltageChart'
import { LightChart } from '@/components/dashboard/LightChart'
import { TiltChart } from '@/components/dashboard/TiltChart'
import { formatDateTime, formatNumber, formatTime } from '@/lib/utils'
import { SOLAR_HISTORY_PATH } from '@/services/firebase'
import type { DashboardSettings, HistoricalRecord, TelemetryPoint } from '@/types/solar'

type RangeFilter = '1h' | '6h' | '24h' | '7d' | 'custom'

interface HistoricalAnalyticsProps {
  historyRecords: HistoricalRecord[]
  historyLoading: boolean
  historyError: string | null
  settings: DashboardSettings
}

export function HistoricalAnalytics({
  historyRecords,
  historyLoading,
  historyError,
  settings,
}: HistoricalAnalyticsProps) {
  const [range, setRange] = useState<RangeFilter>('24h')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')

  const filteredRecords = useMemo(() => {
    const now = Date.now()
    let startMs = 0
    let endMs = now

    if (range === '1h') startMs = now - 3600 * 1000
    else if (range === '6h') startMs = now - 6 * 3600 * 1000
    else if (range === '24h') startMs = now - 24 * 3600 * 1000
    else if (range === '7d') startMs = now - 7 * 24 * 3600 * 1000
    else {
      startMs = customStart ? new Date(customStart).getTime() : 0
      endMs = customEnd ? new Date(customEnd).getTime() : now
    }

    return historyRecords.filter((r) => r.recordedAt >= startMs && r.recordedAt <= endMs)
  }, [historyRecords, range, customStart, customEnd])

  const stats = useMemo(() => {
    if (filteredRecords.length === 0) return null
    const powers = filteredRecords.map((r) => r.power).filter((v): v is number => v !== null)
    const voltages = filteredRecords.map((r) => r.voltage).filter((v): v is number => v !== null)
    const currents = filteredRecords.map((r) => r.current).filter((v): v is number => v !== null)
    const lux = filteredRecords.map((r) => r.average_lux).filter((v): v is number => v !== null)
    const faults = filteredRecords.filter(
      (r) => r.tilt_fault === true || r.power_fault === true
    ).length

    const avg = (arr: number[]) =>
      arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : null

    return {
      avgPower: avg(powers),
      maxPower: powers.length > 0 ? Math.max(...powers) : null,
      minPower: powers.length > 0 ? Math.min(...powers) : null,
      avgVoltage: avg(voltages),
      avgCurrent: avg(currents),
      avgLux: avg(lux),
      totalFaults: faults,
    }
  }, [filteredRecords])

  const chartPoints: TelemetryPoint[] = useMemo(
    () =>
      filteredRecords.map((r) => ({
        id: r.key,
        receivedAt: r.recordedAt,
        label: formatTime(r.recordedAt),
        voltage: r.voltage,
        current: r.current,
        power: r.power,
        expected_power: r.expected_power,
        gy30_lux: r.gy30_lux,
        veml7700_lux: r.veml7700_lux,
        average_lux: r.average_lux,
        tilt_angle: r.tilt_angle,
        tilt_fault: r.tilt_fault,
        power_fault: r.power_fault,
        upload_count: r.upload_count,
      })),
    [filteredRecords]
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Historical Analytics
          </h2>
          <p className="text-xs text-slate-500">
            Aggregates real records from{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">
              {SOLAR_HISTORY_PATH}
            </code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: '1h', label: 'Last 1h' },
              { id: '6h', label: 'Last 6h' },
              { id: '24h', label: 'Last 24h' },
              { id: '7d', label: 'Last 7d' },
              { id: 'custom', label: 'Custom' },
            ] as const
          ).map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={range === item.id ? 'default' : 'outline'}
              onClick={() => setRange(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      {range === 'custom' && (
        <Card>
          <CardContent className="flex flex-wrap items-end gap-4 p-4">
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
              Start Date &amp; Time
              <input
                type="datetime-local"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-700">
              End Date &amp; Time
              <input
                type="datetime-local"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </label>
          </CardContent>
        </Card>
      )}

      {historyLoading ? (
        <Card>
          <CardContent className="flex h-48 items-center justify-center text-sm text-slate-500">
            Checking Firebase for historical records...
          </CardContent>
        </Card>
      ) : historyRecords.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-4 w-4 text-sky-600" />
              Historical Logging Not Yet Enabled
            </CardTitle>
            <CardDescription>
              {historyError ? (
                <>
                  Read access to <code className="font-mono">{SOLAR_HISTORY_PATH}</code> returned:{' '}
                  <span className="font-medium text-amber-700">{historyError}</span>
                </>
              ) : (
                <>
                  No records found at <code className="font-mono">{SOLAR_HISTORY_PATH}</code>
                </>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-slate-600">
            <p>
              Your current ESP32 firmware only updates the single latest snapshot at{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">
                solar_monitoring/latest
              </code>{' '}
              every 30 seconds. This dashboard does <strong>not</strong> fabricate historical
              readings.
            </p>
            {historyError && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] text-amber-900">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>
                  To enable Historical Analytics, grant read permission on{' '}
                  <code className="font-mono">solar_monitoring/history</code> in your Firebase
                  Realtime Database Rules once the ESP32 begins logging timestamped records.
                </span>
              </div>
            )}
            <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-[11px] text-slate-200">
              <p className="text-emerald-400">// Required Firebase structure for history:</p>
              <pre className="mt-2 overflow-x-auto leading-relaxed">
{`solar_monitoring/
  history/
    1765513800/   // Unix timestamp key
      voltage: 18.45
      current: 1.25
      power: 23.06
      gy30_lux: 18500
      veml7700_lux: 19200
      average_lux: 18850
      tilt_angle: 0.42
      tilt_fault: false
      power_fault: false
      expected_power: 24.10
      timestamp: 1765513800`}
              </pre>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
              <Calendar className="h-3.5 w-3.5" />
              Once the ESP32 begins writing timestamped records, analytics and filters above will
              populate automatically.
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            {[
              { label: 'Avg Power', value: `${formatNumber(stats?.avgPower, 3)} W` },
              { label: 'Max Power', value: `${formatNumber(stats?.maxPower, 3)} W` },
              { label: 'Min Power', value: `${formatNumber(stats?.minPower, 3)} W` },
              { label: 'Avg Voltage', value: `${formatNumber(stats?.avgVoltage, 2)} V` },
              { label: 'Avg Current', value: `${formatNumber(stats?.avgCurrent, 3)} A` },
              { label: 'Avg Lux', value: `${formatNumber(stats?.avgLux, 1)} lux` },
              { label: 'Recorded Faults', value: String(stats?.totalFaults ?? 0) },
            ].map((item) => (
              <Card key={item.label} className="p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
                <p className="mt-1.5 text-lg font-bold tabular-nums text-slate-900">{item.value}</p>
              </Card>
            ))}
          </div>

          {filteredRecords.length === 0 ? (
            <Card>
              <CardContent className="flex h-36 flex-col items-center justify-center text-center text-xs text-slate-500">
                <BarChart3 className="mb-2 h-6 w-6 text-slate-300" />
                No historical records fall inside the selected timeframe. Latest record is from{' '}
                {formatDateTime(historyRecords[historyRecords.length - 1].recordedAt)}.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <SolarPowerChart points={chartPoints} sourceLabel="Firebase History" />
              <VoltageChart points={chartPoints} sourceLabel="Firebase History" />
              <LightChart points={chartPoints} sourceLabel="Firebase History" />
              <TiltChart
                points={chartPoints}
                thresholdDeg={settings.tiltFaultThresholdDeg}
                sourceLabel="Firebase History"
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
