import { Activity, Info, Sun, Zap, Gauge } from 'lucide-react'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { EnvironmentalSensorsPanel } from '@/components/dashboard/EnvironmentalSensorsPanel'
import { TiltGauge } from '@/components/dashboard/TiltGauge'
import { FaultPanel } from '@/components/dashboard/FaultPanel'
import { SensorStatus } from '@/components/dashboard/SensorStatus'
import { SolarPowerChart } from '@/components/dashboard/SolarPowerChart'
import { VoltageChart } from '@/components/dashboard/VoltageChart'
import { LightChart } from '@/components/dashboard/LightChart'
import { TiltChart } from '@/components/dashboard/TiltChart'
import { formatNumber } from '@/lib/utils'
import type {
  DashboardSettings,
  SolarSensorData,
  SystemAlert,
  TelemetryPoint,
} from '@/types/solar'

interface OverviewProps {
  data: SolarSensorData | null
  firebaseConnected: boolean
  isStale: boolean
  secondsSinceUpdate: number | null
  sessionPoints: TelemetryPoint[]
  activeAlerts: SystemAlert[]
  settings: DashboardSettings
  hasHistory: boolean
}

export function Overview({
  data,
  firebaseConnected,
  isStale,
  secondsSinceUpdate,
  sessionPoints,
  activeAlerts,
  settings,
  hasHistory,
}: OverviewProps) {
  const anyLightAvailable =
    data?.gy30_available === true || data?.veml7700_available === true
      ? true
      : data
        ? false
        : null

  return (
    <div className="space-y-6">
      {/* B. Solar Performance Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Solar Voltage"
          value={formatNumber(data?.voltage, 2)}
          unit="V"
          icon={Gauge}
          available={data?.ina219_available ?? null}
          availableLabel={data?.ina219_available ? 'INA219 Connected' : 'INA219 Disconnected'}
          secondsSinceUpdate={secondsSinceUpdate}
          isStale={isStale}
          accentColor="sky"
          subtitle="Bus voltage reading"
          indicatorPercent={data?.voltage !== null && data?.voltage !== undefined ? (data.voltage / 24) * 100 : null}
        />

        <MetricCard
          title="Solar Current"
          value={formatNumber(data?.current, 3)}
          unit="A"
          icon={Activity}
          available={data?.ina219_available ?? null}
          availableLabel={data?.ina219_available ? 'INA219 Connected' : 'INA219 Disconnected'}
          secondsSinceUpdate={secondsSinceUpdate}
          isStale={isStale}
          accentColor="indigo"
          subtitle="Load / panel current"
          indicatorPercent={data?.current !== null && data?.current !== undefined ? (data.current / 3) * 100 : null}
        />

        <MetricCard
          title="Solar Power"
          value={formatNumber(data?.power, 3)}
          unit="W"
          icon={Zap}
          available={data?.ina219_available ?? null}
          availableLabel={data?.ina219_available ? 'INA219 Connected' : 'INA219 Disconnected'}
          secondsSinceUpdate={secondsSinceUpdate}
          isStale={isStale}
          accentColor="emerald"
          subtitle={`Expected: ${formatNumber(data?.expected_power, 3)} W`}
          indicatorPercent={
            data?.power !== null && data?.power !== undefined
              ? (data.power / Math.max(data.expected_power ?? 0, 25)) * 100
              : null
          }
        />

        <MetricCard
          title="Light Intensity"
          value={formatNumber(data?.average_lux, 1)}
          unit="lux"
          icon={Sun}
          available={anyLightAvailable}
          availableLabel={anyLightAvailable ? 'Optical Connected' : 'Optical Disconnected'}
          secondsSinceUpdate={secondsSinceUpdate}
          isStale={isStale}
          accentColor="amber"
          subtitle="Average of active lux sensors"
          indicatorPercent={
            data?.average_lux !== null && data?.average_lux !== undefined
              ? (data.average_lux / 25000) * 100
              : null
          }
        />
      </section>

      {/* C. Environmental Sensors */}
      <EnvironmentalSensorsPanel data={data} />

      {/* D & E. Solar Panel Condition + Fault Monitoring */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <TiltGauge
            tiltAngle={data?.tilt_angle ?? null}
            tiltFault={data?.tilt_fault ?? null}
            expectedPower={data?.expected_power ?? null}
            actualPower={data?.power ?? null}
            calibrationComplete={data?.calibration_complete ?? null}
            thresholdDeg={settings.tiltFaultThresholdDeg}
          />
        </div>
        <div className="xl:col-span-7">
          <FaultPanel
            data={data}
            firebaseConnected={firebaseConnected}
            isStale={isStale}
            activeAlerts={activeAlerts}
            thresholdDeg={settings.tiltFaultThresholdDeg}
          />
        </div>
      </section>

      {/* Info banner about live session buffer vs persisted Firebase history */}
      {!hasHistory && (
        <div className="flex items-start gap-2.5 rounded-xl border border-sky-200/80 bg-sky-50/70 px-4 py-3 text-xs text-sky-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
          <p>
            The ESP32 firmware currently writes only the latest reading (every ~30s) to{' '}
            <code className="rounded bg-sky-100 px-1 py-0.5 font-mono text-[11px]">
              solar_monitoring/latest
            </code>
            . Charts below plot readings received live during this browser session. To persist
            long-term history, configure firmware uploads to{' '}
            <code className="rounded bg-sky-100 px-1 py-0.5 font-mono text-[11px]">
              solar_monitoring/history/&lt;timestamp&gt;
            </code>
            .
          </p>
        </div>
      )}

      {/* Real-time Graphs */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SolarPowerChart points={sessionPoints} />
        <VoltageChart points={sessionPoints} />
        <LightChart points={sessionPoints} />
        <TiltChart points={sessionPoints} thresholdDeg={settings.tiltFaultThresholdDeg} />
      </section>

      {/* F. System Information */}
      <section>
        <SensorStatus data={data} firebaseConnected={firebaseConnected} />
      </section>
    </div>
  )
}
