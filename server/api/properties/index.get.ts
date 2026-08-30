import { requireUser } from '../../utils/auth'
import { queryAll } from '../../utils/db'
import { str, optInt } from '../../utils/validate'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const q = getQuery(event)
  const clauses: string[] = ['agency_id = ?']
  const params: unknown[] = [user.id]

  const status = str(q.status)
  if (status) { clauses.push('status = ?'); params.push(status) }
  const type = str(q.type)
  if (type) { clauses.push('type = ?'); params.push(type) }
  const city = str(q.city)
  if (city) { clauses.push('city LIKE ?'); params.push(`%${city}%`) }
  const search = str(q.q)
  if (search) {
    clauses.push('(title LIKE ? OR address LIKE ?)')
    const like = `%${search}%`
    params.push(like, like)
  }

  const rows = await queryAll(
    event,
    `SELECT * FROM properties WHERE ${clauses.join(' AND ')} ORDER BY featured DESC, created_at DESC LIMIT 200`,
    ...params,
  )

  return { properties: rows.map((p: any) => ({ ...p, photos: safeJson(p.photos) })) }
})

function safeJson(raw: unknown): string[] {
  if (!raw) return []
  try { const v = JSON.parse(String(raw)); return Array.isArray(v) ? v : [] } catch { return [] }
}
