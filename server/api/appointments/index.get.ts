import { requireUser } from '../../utils/auth'
import { queryAll } from '../../utils/db'
import { str } from '../../utils/validate'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const q = getQuery(event)
  const clauses: string[] = ['a.agency_id = ?']
  const params: unknown[] = [user.id]

  const status = str(q.status)
  if (status) { clauses.push('a.status = ?'); params.push(status) }

  const from = str(q.from)
  if (from) { clauses.push('a.starts_at >= ?'); params.push(from) }
  const to = str(q.to)
  if (to) { clauses.push('a.starts_at <= ?'); params.push(to) }

  const rows = await queryAll(
    event,
    `SELECT a.*, c.name AS contact_name, c.phone AS contact_phone, p.title AS property_title
     FROM appointments a
     LEFT JOIN contacts c ON c.id = a.contact_id
     LEFT JOIN properties p ON p.id = a.property_id
     WHERE ${clauses.join(' AND ')} ORDER BY a.starts_at ASC LIMIT 200`,
    ...params,
  )

  return {
    appointments: rows.map((r: any) => ({
      id: r.id,
      contactId: r.contact_id,
      contactName: r.contact_name ?? '—',
      contactPhone: r.contact_phone,
      propertyId: r.property_id,
      propertyTitle: r.property_title,
      title: r.title,
      startsAt: r.starts_at,
      durationMin: r.duration_min,
      status: r.status,
      notes: r.notes,
      source: r.source,
      createdAt: r.created_at,
    })),
  }
})
