import { createError, readBody } from 'h3'
import { requireUser } from '../../utils/auth'
import { execute } from '../../utils/db'
import { newId } from '../../utils/id'
import { str, int, optInt } from '../../utils/validate'

const TYPE = ['venta', 'arriendo']
const STATUS = ['disponible', 'reservada', 'vendida', 'arrendada', 'inactiva']

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  const title = str(body?.title, 200)
  const type = str(body?.type, 20)
  const price = int(body?.priceCop)

  if (!title || !TYPE.includes(type) || price <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Título, tipo (venta/arriendo) y precio válidos son obligatorios.' })
  }

  const status = STATUS.includes(str(body?.status)) ? str(body?.status) : 'disponible'
  const photos = Array.isArray(body?.photos) ? body.photos.map((p: any) => String(p)).filter(Boolean).slice(0, 10) : []
  const now = new Date().toISOString()
  const id = newId('prop')

  await execute(
    event,
    `INSERT INTO properties (id, agency_id, title, type, price_cop, address, city, area_m2, bedrooms, bathrooms, parking, photos, status, description, featured, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id, user.id, title, type, price,
    str(body?.address, 300) || null,
    str(body?.city, 120) || null,
    optInt(body?.areaM2),
    optInt(body?.bedrooms),
    optInt(body?.bathrooms),
    optInt(body?.parking),
    photos.length ? JSON.stringify(photos) : null,
    status,
    str(body?.description, 4000) || null,
    body?.featured ? 1 : 0,
    now, now,
  )

  return { property: { id } }
})
