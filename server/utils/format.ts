const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

export function formatCOP(value: number): string {
  return cop.format(value)
}

export function formatDate(iso: string): string {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' }).format(d)
}

export function formatDateOnly(iso: string): string {
  const d = new Date(iso)
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'America/Bogota' }).format(d)
}

export function nowBogotaISO(): string {
  // ISO 8601 con offset -05:00 para Colombia
  const now = new Date()
  const iso = now.toISOString().replace('Z', '-05:00')
  return iso
}

export function durationHuman(sec: number | null | undefined): string {
  if (!sec) return '—'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}m ${s}s`
}
