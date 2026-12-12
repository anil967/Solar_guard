import { CheckCircle2, Compass, Loader2, ShieldAlert } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn, formatNumber } from '@/lib/utils'

interface TiltGaugeProps {
  tiltAngle: number | null
  tiltFault: boolean | null
  expectedPower: number | null
  actualPower: number | null
  calibrationComplete: boolean | null
  thresholdDeg: number
}

export function TiltGauge({
  tiltAngle,
  tiltFault,
  expectedPower,
  actualPower,
  calibrationComplete,
  thresholdDeg,
}: TiltGaugeProps) {
  const angle = tiltAngle ?? 0
  const isFault = tiltFault === true
  const isNearThreshold = !isFault && tiltAngle !== null && Math.abs(angle) >= thresholdDeg * 0.75
  const visualAngle = Math.max(-45, Math.min(45, angle))

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Compass className="h-4 w-4 text-emerald-600" />
            Solar Panel Condition
          </CardTitle>
          <CardDescription className="mt-1">
            Physical tilt orientation, power expectation &amp; calibration state
          </CardDescription>
        </div>

        {isFault ? (
          <Badge variant="critical">
            <ShieldAlert className="h-3 w-3" />
            Tilt Fault
          </Badge>
        ) : isNearThreshold ? (
          <Badge variant="warning">Tilt Warning</Badge>
        ) : (
          <Badge variant="normal">Normal Position</Badge>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Visual panel tilt SVG gauge */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-5">
          <svg
            viewBox="0 0 260 128"
            className="w-full max-w-[260px]"
            role="img"
            aria-label={`Solar panel tilt angle ${formatNumber(tiltAngle, 2)} degrees`}
          >
            {/* Reference horizontal baseline */}
            <line
              x1="28"
              y1="88"
              x2="232"
              y2="88"
              stroke="#cbd5e1"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Threshold guide lines (+threshold / -threshold) */}
            <g transform="translate(130, 88)">
              <line
                x1="0"
                y1="0"
                x2={Math.cos((-thresholdDeg * Math.PI) / 180) * 92}
                y2={Math.sin((-thresholdDeg * Math.PI) / 180) * 92}
                stroke="#f59e0b"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.7"
              />
              <line
                x1="0"
                y1="0"
                x2={-Math.cos((thresholdDeg * Math.PI) / 180) * 92}
                y2={-Math.sin((thresholdDeg * Math.PI) / 180) * 92}
                stroke="#f59e0b"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.7"
              />

              {/* Arc scale */}
              <path
                d="M -78 0 A 78 78 0 0 1 78 0"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="2"
              />

              {/* Tilted solar panel bar */}
              <g
                style={{
                  transform: `rotate(${visualAngle}deg)`,
                  transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <rect
                  x="-74"
                  y="-7"
                  width="148"
                  height="14"
                  rx="4"
                  fill={isFault ? '#dc2626' : isNearThreshold ? '#d97706' : '#0f172a'}
                />
                {/* Solar cell grid lines */}
                <line x1="-44" y1="-6" x2="-44" y2="6" stroke="#38bdf8" strokeWidth="1" opacity="0.55" />
                <line x1="-15" y1="-6" x2="-15" y2="6" stroke="#38bdf8" strokeWidth="1" opacity="0.55" />
                <line x1="15" y1="-6" x2="15" y2="6" stroke="#38bdf8" strokeWidth="1" opacity="0.55" />
                <line x1="44" y1="-6" x2="44" y2="6" stroke="#38bdf8" strokeWidth="1" opacity="0.55" />
                <rect
                  x="-72"
                  y="-5"
                  width="144"
                  height="4"
                  rx="2"
                  fill={isFault ? '#fca5a5' : '#34d399'}
                  opacity="0.65"
                />
              </g>

              {/* Pivot stand */}
              <polygon points="-10,30 10,30 4,6 -4,6" fill="#64748b" />
              <circle cx="0" cy="0" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
            </g>

            {/* Threshold labels */}
            <text x="16" y="92" fontSize="9" fill="#64748b" fontFamily="monospace">
              -{thresholdDeg}°
            </text>
            <text x="226" y="92" fontSize="9" fill="#64748b" fontFamily="monospace">
              +{thresholdDeg}°
            </text>
          </svg>

          <div className="mt-1 flex items-baseline gap-1">
            <span
              className={cn(
                'text-2xl font-bold tabular-nums',
                isFault ? 'text-red-600' : 'text-slate-900'
              )}
            >
              {formatNumber(tiltAngle, 2)}
            </span>
            <span className="text-sm font-medium text-slate-500">deg</span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Configured hardware fault threshold: <span className="font-semibold">±{thresholdDeg}°</span>
          </p>
        </div>

        {/* Power comparison and calibration rows */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-slate-100 bg-white p-3">
            <p className="text-[11px] font-medium text-slate-500">Actual Power</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-slate-900">
              {formatNumber(actualPower, 3)} <span className="text-xs font-normal text-slate-500">W</span>
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-white p-3">
            <p className="text-[11px] font-medium text-slate-500">Expected Power</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-slate-900">
              {formatNumber(expectedPower, 3)} <span className="text-xs font-normal text-slate-500">W</span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            {calibrationComplete === true ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : (
              <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
            )}
            <span className="text-xs font-medium text-slate-700">Power Calibration</span>
          </div>
          {calibrationComplete === true ? (
            <Badge variant="normal">Calibration Completed</Badge>
          ) : calibrationComplete === false ? (
            <Badge variant="warning">Calibration Running</Badge>
          ) : (
            <Badge variant="offline">Unknown</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
