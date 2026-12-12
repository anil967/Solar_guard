import { ref, onValue, off, query, limitToLast, type DataSnapshot } from 'firebase/database'
import { database, SOLAR_LATEST_PATH, SOLAR_HISTORY_PATH } from './firebase'
import type { HistoricalRecord, SolarSensorData } from '@/types/solar'

function toNullableNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function toNullableBoolean(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value
  if (value === 1 || value === 'true') return true
  if (value === 0 || value === 'false') return false
  return null
}

function toNullableString(value: unknown): string | null {
  if (typeof value === 'string' && value.trim() !== '') return value.trim()
  return null
}

export function normalizeSensorData(raw: Record<string, unknown>): SolarSensorData {
  return {
    voltage: toNullableNumber(raw.voltage),
    current: toNullableNumber(raw.current),
    power: toNullableNumber(raw.power),
    gy30_lux: toNullableNumber(raw.gy30_lux),
    veml7700_lux: toNullableNumber(raw.veml7700_lux),
    average_lux: toNullableNumber(raw.average_lux),
    tilt_angle: toNullableNumber(raw.tilt_angle),
    tilt_fault: toNullableBoolean(raw.tilt_fault),
    power_fault: toNullableBoolean(raw.power_fault),
    expected_power: toNullableNumber(raw.expected_power),
    calibration_complete: toNullableBoolean(raw.calibration_complete),
    ina219_available: toNullableBoolean(raw.ina219_available),
    gy30_available: toNullableBoolean(raw.gy30_available),
    veml7700_available: toNullableBoolean(raw.veml7700_available),
    uptime: toNullableNumber(raw.uptime),
    upload_count: toNullableNumber(raw.upload_count),
    device: toNullableString(raw.device),
    sms_delivered:
      raw.sms_delivered !== undefined ? toNullableBoolean(raw.sms_delivered) : undefined,
    sms_status: raw.sms_status !== undefined ? toNullableString(raw.sms_status) : undefined,
    timestamp:
      typeof raw.timestamp === 'number' || typeof raw.timestamp === 'string'
        ? raw.timestamp
        : undefined,
  }
}

export function subscribeToLatestSensorData(
  onData: (data: SolarSensorData | null, rawExists: boolean) => void,
  onError: (error: Error) => void
): () => void {
  const sensorRef = ref(database, SOLAR_LATEST_PATH)

  const handleValue = (snapshot: DataSnapshot) => {
    if (!snapshot.exists()) {
      onData(null, false)
      return
    }
    const val = snapshot.val()
    if (val && typeof val === 'object') {
      onData(normalizeSensorData(val as Record<string, unknown>), true)
    } else {
      onData(null, false)
    }
  }

  onValue(sensorRef, handleValue, (err) => {
    onError(err instanceof Error ? err : new Error(String(err)))
  })

  return () => {
    off(sensorRef, 'value', handleValue)
  }
}

export function subscribeToFirebaseConnection(
  onStatusChange: (connected: boolean) => void
): () => void {
  const connectedRef = ref(database, '.info/connected')

  const handleValue = (snapshot: DataSnapshot) => {
    onStatusChange(snapshot.val() === true)
  }

  onValue(connectedRef, handleValue)

  return () => {
    off(connectedRef, 'value', handleValue)
  }
}

function parseHistoryTimestamp(key: string, raw: Record<string, unknown>): number {
  const rawTs = raw.timestamp
  if (typeof rawTs === 'number' && Number.isFinite(rawTs)) {
    return rawTs < 1e12 ? rawTs * 1000 : rawTs
  }
  if (typeof rawTs === 'string') {
    const num = Number(rawTs)
    if (Number.isFinite(num)) {
      return num < 1e12 ? num * 1000 : num
    }
    const parsed = Date.parse(rawTs)
    if (!Number.isNaN(parsed)) return parsed
  }
  const keyNum = Number(key)
  if (Number.isFinite(keyNum) && keyNum > 1e8) {
    return keyNum < 1e12 ? keyNum * 1000 : keyNum
  }
  const keyDate = Date.parse(key)
  if (!Number.isNaN(keyDate)) return keyDate
  return Date.now()
}

export function subscribeToHistory(
  onHistory: (records: HistoricalRecord[]) => void,
  onError: (error: Error) => void,
  maxRecords = 500
): () => void {
  const historyRef = query(ref(database, SOLAR_HISTORY_PATH), limitToLast(maxRecords))

  const handleValue = (snapshot: DataSnapshot) => {
    if (!snapshot.exists()) {
      onHistory([])
      return
    }
    const val = snapshot.val()
    if (!val || typeof val !== 'object') {
      onHistory([])
      return
    }
    const entries = Object.entries(val as Record<string, unknown>)
    const records: HistoricalRecord[] = []
    for (const [key, item] of entries) {
      if (item && typeof item === 'object') {
        const raw = item as Record<string, unknown>
        records.push({
          ...normalizeSensorData(raw),
          key,
          recordedAt: parseHistoryTimestamp(key, raw),
        })
      }
    }
    records.sort((a, b) => a.recordedAt - b.recordedAt)
    onHistory(records)
  }

  onValue(historyRef, handleValue, (err) => {
    onError(err instanceof Error ? err : new Error(String(err)))
  })

  return () => {
    off(historyRef, 'value', handleValue)
  }
}
