import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(
  value: number | null | undefined,
  decimals = 2,
  fallback = '—'
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return fallback
  }
  return value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatUptime(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) {
    return '—'
  }
  const s = Math.max(0, Math.floor(seconds))
  const days = Math.floor(s / 86400)
  const hrs = Math.floor((s % 86400) / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const secs = s % 60

  const parts: string[] = []
  if (days > 0) parts.push(`${days}d`)
  if (hrs > 0 || days > 0) parts.push(`${hrs}h`)
  if (mins > 0 || hrs > 0 || days > 0) parts.push(`${mins}m`)
  parts.push(`${secs}s`)
  return parts.join(' ')
}

export function formatTime(date: Date | number | null | undefined): string {
  if (!date) return '—'
  const d = typeof date === 'number' ? new Date(date) : date
  return d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function formatDateTime(date: Date | number | null | undefined): string {
  if (!date) return '—'
  const d = typeof date === 'number' ? new Date(date) : date
  return d.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function formatSecondsAgo(seconds: number | null): string {
  if (seconds === null) return 'Waiting...'
  if (seconds < 2) return 'Just now'
  if (seconds < 60) return `${Math.floor(seconds)}s ago`
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  if (mins < 60) return `${mins}m ${secs}s ago`
  const hrs = Math.floor(mins / 60)
  return `${hrs}h ${mins % 60}m ago`
}
