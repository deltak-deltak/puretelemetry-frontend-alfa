import { format, parseISO } from 'date-fns'

export function formatCurrency(
  value: number | null | undefined,
  currency = 'USD',
  compact = false
): string {
  if (value == null) return '—'
  const opts: Intl.NumberFormatOptions = {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }
  if (compact) {
    opts.notation = 'compact'
    opts.compactDisplay = 'short'
  }
  return new Intl.NumberFormat('cs-CZ', opts).format(value)
}

export function formatNumber(value: number | null | undefined, decimals = 2): string {
  if (value == null) return '—'
  return new Intl.NumberFormat('cs-CZ', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null) return '—'
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

export function formatPL(value: number | null | undefined, currency = 'USD'): string {
  if (value == null) return '—'
  const sign = value >= 0 ? '+' : ''
  return `${sign}${formatCurrency(value, currency)}`
}

export function plClass(value: number | null | undefined): string {
  if (value == null || value === 0) return 'pl-neutral'
  return value > 0 ? 'pl-positive' : 'pl-negative'
}

export function plSign(value: number): string {
  return value >= 0 ? '+' : ''
}

export function formatDate(dateStr: string | null | undefined, fmt = 'd MMM yy'): string {
  if (!dateStr) return '—'
  try {
    return format(parseISO(dateStr), fmt)
  } catch {
    return dateStr
  }
}

export function formatDateFull(dateStr: string | null | undefined): string {
  return formatDate(dateStr, 'd. M. yyyy')
}

export function dteColor(dte: number | null): string {
  if (dte == null) return 'text-text-secondary'
  if (dte <= 7) return 'text-pl-neg'
  if (dte <= 21) return 'text-yellow-400'
  return 'text-text-secondary'
}

export function optionLabel(right: 'C' | 'P'): string {
  return right === 'C' ? 'CALL' : 'PUT'
}

export function optionRightColor(right: 'C' | 'P'): string {
  return right === 'C' ? 'text-blue-400' : 'text-orange-400'
}

export function truncate(str: string, max: number): string {
  return str.length > max ? `${str.slice(0, max)}…` : str
}

export function clsx(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
