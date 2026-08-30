import { requireUser } from '../../utils/auth'
import { queryAll } from '../../utils/db'
import { str } from '../../utils/validate'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const q = getQuery(event)
  const clauses: string[] = ['c.agency_id = ?']
  const params: unknown[] = [user.id]

  const status = str(q.status)
  if (status) { clauses.push('c.status = ?'); params.push(status) }
  const source = str(q.source)
  if (source) { clauses.push('c.source = ?'); params.push(source) }
  const search = str(q.q)
  if (search) {
    clauses.push('(c.name LIKE ? OR c.phone LIKE ? OR c.email LIKE ?)')
    const like = `%${search}%`
    params.push(like, like, like)
  }

  const rows = await queryAll(
    event,
    `SELECT c.*, p.title AS property_title FROM contacts c
     LEFT JOIN properties p ON p.id = c.property_id
     WHERE ${clauses.join(' AND ')} ORDER BY c.created_at DESC LIMIT 200`,
    ...params,
  )

  return {
    contacts: rows.map((c: any) => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      source: c.source,
      status: c.status,
      interest: c.interest,
      propertyId: c.property_id,
      propertyTitle: c.property_title,
      notes: c.notes,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
    })),
  }
})
