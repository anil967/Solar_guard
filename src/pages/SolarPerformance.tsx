import { Activity, Gauge, Zap } from 'lucide-react'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { SolarPowerChart } from '@/components/dashboard/SolarPowerChart'
import { VoltageChart } from '@/components/dashboard/VoltageChart'
import { TiltGauge } from '@/components/dashboard/TiltGauge'
import { formatNumber } from '@/lib/utils'
import type { DashboardSettings, SolarSensorData, TelemetryPoint } from '@/types/solar'

interface SolarPerformanceProps {
  data: SolarSensorData | null
  isStale: boolean
  secondsSinceUpdate: number | null
  sessionPoints: TelemetryPoint[]
  settings: DashboardSettings
}

export function SolarPerformance({
  data,
  isStale,
  secondsSinceUpdate,
  sessionPoints,
  settings,
}: SolarPerformanceProps) {
  const powerDelta =
    data?.power !== null &&
    data?.power !== undefined &&
    data?.expected_power !== null &&
    data?.expected_power !== undefined
      ? data.power - data.expected_power
      : null

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">Solar Performance</h2>
        <p className="text-xs text-slate-500">
          Electrical generation metrics from INA219 and tilt orientation monitoring
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Panel Voltage"
          value={formatNumber(data?.voltage, 3)}
          unit="V"
          icon={Gauge}
          available={data?.ina219_available ?? null}
          availableLabel={data?.ina219_available ? 'INA219 Online' : 'INA219 Offline'}
          secondsSinceUpdate={secondsSinceUpdate}
          isStale={isStale}
          accentColor="sky"
        />
        <MetricCard
          title="Panel Current"
          value={formatNumber(data?.current, 3)}
          unit="A"
          icon={Activity}
          available={data?.ina219_available ?? null}
          availableLabel={data?.ina219_available ? 'INA219 Online' : 'INA219 Offline'}
          secondsSinceUpdate={secondsSinceUpdate}
          isStale={isStale}
          accentColor="indigo"
        />
        <MetricCard
          title="Actual Power"
          value={formatNumber(data?.power, 3)}
          unit="W"
          icon={Zap}
          available={data?.ina219_available ?? null}
          availableLabel={data?.ina219_available ? 'INA219 Online' : 'INA219 Offline'}
          secondsSinceUpdate={secondsSinceUpdate}
          isStale={isStale}
          accentColor="emerald"
        />
        <MetricCard
          title="Expected Power"
          value={formatNumber(data?.expected_power, 3)}
          unit="W"
          icon={Zap}
          available={data?.calibration_complete ?? null}
          availableLabel={
            data?.calibration_complete === true
              ? 'Calibrated'
              : data?.calibration_complete === false
                ? 'Calibrating'
                : 'Unknown'
          }
          secondsSinceUpdate={secondsSinceUpdate}
          isStale={isStale}
          accentColor="amber"
          subtitle={
            powerDelta !== null
              ? `Variance: ${powerDelta >= 0 ? '+' : ''}${formatNumber(powerDelta, 3)} W`
              : undefined
          }
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <SolarPowerChart points={sessionPoints} />
        </div>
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
      </div>

      <VoltageChart points={sessionPoints} />
    </div>
  )
}
