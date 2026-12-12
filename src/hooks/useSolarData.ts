import { useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  subscribeToFirebaseConnection,
  subscribeToHistory,
  subscribeToLatestSensorData,
} from '@/services/sensorService'
import { formatNumber, formatTime } from '@/lib/utils'
import type {
  ConnectionState,
  DashboardSettings,
  HistoricalRecord,
  SolarSensorData,
  SystemAlert,
  TelemetryPoint,
} from '@/types/solar'

const MAX_SESSION_POINTS = 60

interface UseSolarDataOptions {
  settings: DashboardSettings
}

export function useSolarData({ settings }: UseSolarDataOptions) {
  const [data, setData] = useState<SolarSensorData | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasNode, setHasNode] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(false)
  const [lastReceivedAt, setLastReceivedAt] = useState<number | null>(null)
  const [now, setNow] = useState<number>(() => Date.now())
  const [sessionPoints, setSessionPoints] = useState<TelemetryPoint[]>([])
  const [historyRecords, setHistoryRecords] = useState<HistoricalRecord[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [alertLog, setAlertLog] = useState<SystemAlert[]>([])
  const [updatePulse, setUpdatePulse] = useState(false)

  const prevDataRef = useRef<SolarSensorData | null>(null)
  const settingsRef = useRef(settings)
  settingsRef.current = settings

  // Tick every second for live clock and freshness calculation
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  // Subscribe to Firebase .info/connected
  useEffect(() => {
    const unsub = subscribeToFirebaseConnection((connected) => {
      setFirebaseConnected(connected)
    })
    return unsub
  }, [])

  // Subscribe to solar_monitoring/latest
  useEffect(() => {
    setLoading(true)
    const unsub = subscribeToLatestSensorData(
      (sensorData, rawExists) => {
        const receiptTime = Date.now()
        setLoading(false)
        setError(null)
        setHasNode(rawExists)

        if (sensorData) {
          setData(sensorData)
          setLastReceivedAt(receiptTime)
          setUpdatePulse(true)
          window.setTimeout(() => setUpdatePulse(false), 900)

          // Append to live session buffer (in-memory only, received directly from Firebase)
          setSessionPoints((prev) => {
            const point: TelemetryPoint = {
              id: `${receiptTime}-${sensorData.upload_count ?? prev.length}`,
              receivedAt: receiptTime,
              label: formatTime(receiptTime),
              voltage: sensorData.voltage,
              current: sensorData.current,
              power: sensorData.power,
              expected_power: sensorData.expected_power,
              gy30_lux: sensorData.gy30_lux,
              veml7700_lux: sensorData.veml7700_lux,
              average_lux: sensorData.average_lux,
              tilt_angle: sensorData.tilt_angle,
              tilt_fault: sensorData.tilt_fault,
              power_fault: sensorData.power_fault,
              upload_count: sensorData.upload_count,
            }
            const next = [...prev, point]
            return next.length > MAX_SESSION_POINTS ? next.slice(-MAX_SESSION_POINTS) : next
          })

          // Check hardware-reported fault transitions for toast alerts
          const prev = prevDataRef.current
          if (settingsRef.current.toastAlertsEnabled && prev !== null) {
            if (sensorData.tilt_fault === true && prev.tilt_fault !== true) {
              toast.error('Panel Tilt Fault Detected', {
                description: `Tilt angle reported at ${formatNumber(sensorData.tilt_angle, 2)}° (hardware fault flag active).`,
              })
            } else if (sensorData.tilt_fault === false && prev.tilt_fault === true) {
              toast.success('Panel Tilt Fault Resolved', {
                description: `Tilt angle returned to ${formatNumber(sensorData.tilt_angle, 2)}°.`,
              })
            }

            if (sensorData.power_fault === true && prev.power_fault !== true) {
              toast.error('Low Power Fault Detected', {
                description: `Actual power ${formatNumber(sensorData.power, 3)} W vs expected ${formatNumber(sensorData.expected_power, 3)} W.`,
              })
            } else if (sensorData.power_fault === false && prev.power_fault === true) {
              toast.success('Low Power Fault Resolved', {
                description: 'Hardware power fault flag cleared.',
              })
            }

            if (sensorData.ina219_available === false && prev.ina219_available !== false) {
              toast.warning('INA219 Sensor Disconnected', {
                description: 'Voltage/current readings may be unavailable.',
              })
            }
            if (sensorData.gy30_available === false && prev.gy30_available !== false) {
              toast.warning('GY-30 Sensor Disconnected', {
                description: 'BH1750 light intensity sensor reported offline.',
              })
            }
            if (sensorData.veml7700_available === false && prev.veml7700_available !== false) {
              toast.warning('VEML7700 Sensor Disconnected', {
                description: 'High-precision lux sensor reported offline.',
              })
            }
          }

          prevDataRef.current = sensorData
        } else {
          setData(null)
        }
      },
      (err) => {
        setLoading(false)
        setError(err.message || 'Failed to subscribe to Firebase Realtime Database.')
      }
    )

    return unsub
  }, [])

  // Subscribe to optional solar_monitoring/history
  useEffect(() => {
    setHistoryLoading(true)
    const unsub = subscribeToHistory(
      (records) => {
        setHistoryRecords(records)
        setHistoryLoading(false)
        setHistoryError(null)
      },
      (err) => {
        setHistoryLoading(false)
        setHistoryError(err.message || 'Unable to read historical records.')
      },
      500
    )
    return unsub
  }, [])

  const secondsSinceUpdate =
    lastReceivedAt !== null ? Math.max(0, (now - lastReceivedAt) / 1000) : null

  const isStale =
    secondsSinceUpdate !== null && secondsSinceUpdate >= settings.staleThresholdSeconds

  const connectionState: ConnectionState = useMemo(() => {
    if (error) return 'error'
    if (loading) return 'connecting'
    if (!firebaseConnected) return 'disconnected'
    if (isStale) return 'stale'
    return 'connected'
  }, [error, loading, firebaseConnected, isStale])

  // Derive active system alerts from hardware-reported flags & connection state
  const activeAlerts: SystemAlert[] = useMemo(() => {
    const list: SystemAlert[] = []
    const ts = lastReceivedAt ?? now

    if (!loading && !firebaseConnected) {
      list.push({
        id: 'firebase-disconnected',
        type: 'FIREBASE_DISCONNECTED',
        title: 'Firebase Connection Lost',
        severity: 'OFFLINE',
        description:
          'Browser cannot reach Firebase Realtime Database. Note: this reflects client-to-Firebase connectivity, not the ESP32 GSM signal.',
        currentValue: 'Disconnected',
        status: 'Active',
        timestamp: ts,
      })
    } else if (!loading && isStale && data) {
      list.push({
        id: 'stale-data',
        type: 'STALE_DATA',
        title: 'Telemetry Update Stale',
        severity: 'WARNING',
        description: `No new reading received from solar_monitoring/latest in the last ${settings.staleThresholdSeconds} seconds.`,
        currentValue: `${Math.floor(secondsSinceUpdate ?? 0)}s elapsed`,
        status: 'Active',
        timestamp: lastReceivedAt ?? ts,
      })
    }

    if (data) {
      if (data.tilt_fault === true) {
        list.push({
          id: 'tilt-fault',
          type: 'PANEL_TILT_FAULT',
          title: 'Panel Tilt Fault',
          severity: 'CRITICAL',
          description: `Hardware reported tilt_fault = true (threshold ${settings.tiltFaultThresholdDeg}°).`,
          currentValue: `${formatNumber(data.tilt_angle, 2)}°`,
          status: 'Active',
          timestamp: ts,
        })
      }

      if (data.power_fault === true) {
        list.push({
          id: 'power-fault',
          type: 'LOW_POWER_FAULT',
          title: 'Low Power Fault',
          severity: 'CRITICAL',
          description: 'Hardware reported power_fault = true (actual output below expected range).',
          currentValue: `${formatNumber(data.power, 3)} W / exp ${formatNumber(data.expected_power, 3)} W`,
          status: 'Active',
          timestamp: ts,
        })
      }

      if (data.ina219_available === false) {
        list.push({
          id: 'ina219-offline',
          type: 'INA219_DISCONNECTED',
          title: 'INA219 Sensor Disconnected',
          severity: 'WARNING',
          description: 'Voltage and current monitoring sensor is reported unavailable by ESP32.',
          currentValue: 'ina219_available: false',
          status: 'Active',
          timestamp: ts,
        })
      }

      if (data.gy30_available === false) {
        list.push({
          id: 'gy30-offline',
          type: 'GY30_DISCONNECTED',
          title: 'GY-30 Light Sensor Disconnected',
          severity: 'WARNING',
          description: 'Ambient light sensor GY-30 (BH1750) is reported unavailable by ESP32.',
          currentValue: 'gy30_available: false',
          status: 'Active',
          timestamp: ts,
        })
      }

      if (data.veml7700_available === false) {
        list.push({
          id: 'veml7700-offline',
          type: 'VEML7700_DISCONNECTED',
          title: 'VEML7700 Light Sensor Disconnected',
          severity: 'WARNING',
          description: 'High-dynamic-range light sensor VEML7700 is reported unavailable by ESP32.',
          currentValue: 'veml7700_available: false',
          status: 'Active',
          timestamp: ts,
        })
      }
    }

    return list
  }, [
    data,
    firebaseConnected,
    isStale,
    lastReceivedAt,
    loading,
    now,
    secondsSinceUpdate,
    settings.staleThresholdSeconds,
    settings.tiltFaultThresholdDeg,
  ])

  // Maintain alert session log with active/resolved tracking
  useEffect(() => {
    const activeMap = new Map(activeAlerts.map((a) => [a.id, a]))
    setAlertLog((prev) => {
      const next: SystemAlert[] = []
      const seen = new Set<string>()

      for (const existing of prev) {
        seen.add(existing.id)
        const active = activeMap.get(existing.id)
        if (active) {
          next.push({
            ...active,
            timestamp: existing.status === 'Active' ? existing.timestamp : active.timestamp,
          })
        } else if (existing.status === 'Active') {
          next.push({
            ...existing,
            status: 'Resolved',
            resolvedAt: Date.now(),
          })
        } else {
          next.push(existing)
        }
      }

      for (const active of activeAlerts) {
        if (!seen.has(active.id)) {
          next.unshift(active)
        }
      }

      return next.slice(0, 40)
    })
  }, [activeAlerts])

  return {
    data,
    loading,
    hasNode,
    error,
    firebaseConnected,
    connectionState,
    isStale,
    lastReceivedAt,
    secondsSinceUpdate,
    now,
    updatePulse,
    sessionPoints,
    historyRecords,
    historyLoading,
    historyError,
    activeAlerts,
    alertLog,
  }
}
