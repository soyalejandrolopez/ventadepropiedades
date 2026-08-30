import { requireUser } from '../utils/auth'
import { queryOne, queryAll } from '../utils/db'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)

  const count = async (sql: string, ...params: unknown[]) => {
    const r = await queryOne<{ n: number }>(event, sql, ...params)
    return r?.n ?? 0
  }

  const [contacts, nuevos, citasPendientes, propiedades, disponibles, llamadas] = await Promise.all([
    count('SELECT COUNT(*) AS n FROM contacts WHERE agency_id = ?', user.id),
    count("SELECT COUNT(*) AS n FROM contacts WHERE agency_id = ? AND status = 'nuevo'", user.id),
    count("SELECT COUNT(*) AS n FROM appointments WHERE agency_id = ? AND status IN ('pendiente','confirmada') AND starts_at >= ?", user.id, new Date().toISOString()),
    count('SELECT COUNT(*) AS n FROM properties WHERE agency_id = ?', user.id),
    count("SELECT COUNT(*) AS n FROM properties WHERE agency_id = ? AND status = 'disponible'", user.id),
    count('SELECT COUNT(*) AS n FROM call_logs WHERE agency_id = ?', user.id),
  ])

  const upcoming = await queryAll(
    event,
    `SELECT a.id, a.starts_at, a.status, a.source, c.name AS contact_name, p.title AS property_title
     FROM appointments a
     LEFT JOIN contacts c ON c.id = a.contact_id
     LEFT JOIN properties p ON p.id = a.property_id
     WHERE a.agency_id = ? AND a.starts_at >= ? ORDER BY a.starts_at ASC LIMIT 5`,
    user.id, new Date().toISOString(),
  )

  const recentCalls = await queryAll(
    event,
    `SELECT phone_number, direction, status, started_at, duration_sec, outcome FROM call_logs
     WHERE agency_id = ? ORDER BY created_at DESC LIMIT 5`,
    user.id,
  )

  return {
    stats: { contacts, nuevos, citasPendientes, propiedades, disponibles, llamadas },
    upcoming: upcoming.map((r: any) => ({
      id: r.id,
      startsAt: r.starts_at,
      status: r.status,
      source: r.source,
      contactName: r.contact_name ?? '—',
      propertyTitle: r.property_title,
    })),
    recentCalls,
  }
})
