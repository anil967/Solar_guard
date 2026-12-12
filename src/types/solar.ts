export interface SolarSensorData {
  voltage: number | null
  current: number | null
  power: number | null
  gy30_lux: number | null
  veml7700_lux: number | null
  average_lux: number | null
  tilt_angle: number | null
  tilt_fault: boolean | null
  power_fault: boolean | null
  expected_power: number | null
  calibration_complete: boolean | null
  ina219_available: boolean | null
  gy30_available: boolean | null
  veml7700_available: boolean | null
  uptime: number | null
  upload_count: number | null
  device: string | null
  // Optional hardware SMS delivery confirmation field (only displayed if uploaded by ESP32)
  sms_delivered?: boolean | null
  sms_status?: string | null
  timestamp?: number | string | null
}

export interface TelemetryPoint {
  id: string
  receivedAt: number
  label: string
  voltage: number | null
  current: number | null
  power: number | null
  expected_power: number | null
  gy30_lux: number | null
  veml7700_lux: number | null
  average_lux: number | null
  tilt_angle: number | null
  tilt_fault: boolean | null
  power_fault: boolean | null
  upload_count: number | null
}

export interface HistoricalRecord extends SolarSensorData {
  key: string
  recordedAt: number
}

export type FaultSeverity = 'NORMAL' | 'WARNING' | 'CRITICAL' | 'OFFLINE'

export interface SystemAlert {
  id: string
  type:
    | 'PANEL_TILT_FAULT'
    | 'LOW_POWER_FAULT'
    | 'INA219_DISCONNECTED'
    | 'GY30_DISCONNECTED'
    | 'VEML7700_DISCONNECTED'
    | 'FIREBASE_DISCONNECTED'
    | 'STALE_DATA'
  title: string
  severity: FaultSeverity
  description: string
  currentValue: string
  status: 'Active' | 'Resolved'
  timestamp: number
  resolvedAt?: number
}

export type NavPage =
  | 'overview'
  | 'live-monitoring'
  | 'solar-performance'
  | 'environmental-sensors'
  | 'fault-monitoring'
  | 'historical-analytics'
  | 'device-information'
  | 'settings'

export interface DashboardSettings {
  staleThresholdSeconds: number
  expectedUploadIntervalSeconds: number
  tiltFaultThresholdDeg: number
  toastAlertsEnabled: boolean
  compactCards: boolean
  themeMode: 'light' | 'dark-sidebar'
}

export type ConnectionState = 'connecting' | 'connected' | 'stale' | 'disconnected' | 'error'
