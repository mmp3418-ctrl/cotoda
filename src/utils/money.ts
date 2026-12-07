/** LYD minor units: 1 LYD = 100 dirhams (fils). Avoids floating-point money math. */

export function lydToMinor(amount: number): number {
  if (!Number.isFinite(amount)) return 0
  return Math.round(amount * 100)
}

export function minorToLyd(minor: number): number {
  if (!Number.isFinite(minor)) return 0
  return Math.round(minor) / 100
}

/** Parse a price field into non-negative LYD minor units. */
export function parseLydToMinor(raw: string | number): number | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw < 0) return null
    return lydToMinor(raw)
  }

  const cleaned = raw.replace(/[^\d.,]/g, '').trim().replace(',', '.')
  if (!cleaned) return null

  const parts = cleaned.split('.')
  if (parts.length > 2) return null

  const whole = parts[0] || '0'
  const frac = (parts[1] || '').slice(0, 2).padEnd(2, '0')
  const minor = Number.parseInt(whole, 10) * 100 + Number.parseInt(frac || '0', 10)

  if (!Number.isFinite(minor) || minor < 0) return null
  return minor
}

export function formatLyd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0
  const formatted = new Intl.NumberFormat('ar-LY', {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe)
  return `${formatted} د.ل`
}

export function formatMinorAsInput(minor: number): string {
  return minorToLyd(minor).toFixed(minor % 100 === 0 ? 0 : 2)
}
