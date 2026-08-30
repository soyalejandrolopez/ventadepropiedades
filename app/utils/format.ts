const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

export function formatCOP(value: number | null | undefined): string {
  return cop.format(value ?? 0)
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' }).format(new Date(iso))
}

export function formatDateOnly(iso: string | null | undefined): string {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'America/Bogota' }).format(new Date(iso))
}

export function durationHuman(sec: number | null | undefined): string {
  if (!sec) return '—'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}m ${s}s`
}

export const STATUS_LABELS: Record<string, string> = {
  nuevo: 'Nuevo',
  contactado: 'Contactado',
  cita: 'Cita agendada',
  cliente: 'Cliente',
  perdido: 'Perdido',
  disponible: 'Disponible',
  reservada: 'Reservada',
  vendida: 'Vendida',
  arrendada: 'Arrendada',
  inactiva: 'Inactiva',
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  completada: 'Completada',
  cancelada: 'Cancelada',
  free: 'Gratis',
  starter: 'Starter',
  profesional: 'Profesional',
  agencia: 'Agencia',
  active: 'Activo',
  inactive: 'Inactivo',
  llamada: 'Llamada',
  web: 'Web',
  manual: 'Manual',
  comprar: 'Comprar',
  arrendar: 'Arrendar',
  vender: 'Vender',
  inbound: 'Entrante',
  outbound: 'Saliente',
}

export const STATUS_COLORS: Record<string, string> = {
  nuevo: 'bg-sky-100 text-sky-700',
  contactado: 'bg-amber-100 text-amber-700',
  cita: 'bg-violet-100 text-violet-700',
  cliente: 'bg-emerald-100 text-emerald-700',
  perdido: 'bg-slate-200 text-slate-600',
  disponible: 'bg-emerald-100 text-emerald-700',
  reservada: 'bg-amber-100 text-amber-700',
  vendida: 'bg-slate-800 text-white',
  arrendada: 'bg-slate-800 text-white',
  inactiva: 'bg-slate-200 text-slate-600',
  pendiente: 'bg-amber-100 text-amber-700',
  confirmada: 'bg-emerald-100 text-emerald-700',
  completada: 'bg-slate-800 text-white',
  cancelada: 'bg-rose-100 text-rose-700',
  active: 'bg-emerald-100 text-emerald-700',
  inactive: 'bg-slate-200 text-slate-600',
}

export function statusLabel(key: string | null | undefined): string {
  return key ? (STATUS_LABELS[key] ?? key) : '—'
}

export function statusColor(key: string | null | undefined): string {
  return key ? (STATUS_COLORS[key] ?? 'bg-slate-100 text-slate-700') : 'bg-slate-100 text-slate-700'
}
