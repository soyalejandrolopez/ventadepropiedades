import type { H3Event } from 'h3'
import { createError } from 'h3'
import { runLLM, type ChatMessage } from './ai'
import { queryAll, queryOne, execute, useDB } from './db'
import { formatCOP } from './format'
import { newId } from './id'
import { str, isPhone, isEmail } from './validate'

export interface VoiceConfigRow {
  agency_id: string
  greeting: string | null
  business_hours: string | null
  language: string | null
  prompt: string | null
  booking_enabled: number
  property_search_enabled: number
  transfer_enabled: number
  vapi_assistant_id: string | null
  vapi_phone_number_id: string | null
  updated_at: string | null
}

export interface BusinessHours {
  open: string
  close: string
  days: number[]
}

export function parseBusinessHours(raw: string | null): BusinessHours {
  if (!raw) return { open: '09:00', close: '18:00', days: [1, 2, 3, 4, 5] }
  try {
    const p = JSON.parse(raw)
    return {
      open: p.open || '09:00',
      close: p.close || '18:00',
      days: Array.isArray(p.days) ? p.days.map(Number) : [1, 2, 3, 4, 5],
    }
  } catch {
    return { open: '09:00', close: '18:00', days: [1, 2, 3, 4, 5] }
  }
}

const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

function hoursHuman(bh: BusinessHours): string {
  const days = bh.days.map((d) => DAY_NAMES[d] ?? '').filter(Boolean)
  return `${days.join(', ')} de ${bh.open} a ${bh.close}`
}

async function getContext(event: H3Event, agencyId: string) {
  const agency = await queryOne<{ agency_name: string }>(event, 'SELECT agency_name FROM users WHERE id = ?', agencyId)
  const config = await queryOne<VoiceConfigRow>(event, 'SELECT * FROM voice_configs WHERE agency_id = ?', agencyId)
  if (!agency) throw createError({ statusCode: 404, statusMessage: 'Agencia no encontrada' })
  return { agency, config }
}

/** Construye el prompt de sistema del agente (recepción inmobiliaria en español). */
export async function buildSystemPrompt(event: H3Event, agencyId: string): Promise<string> {
  const { agency, config } = await getContext(event, agencyId)
  const bh = parseBusinessHours(config?.business_hours ?? null)

  const featured = await queryAll<{ title: string; city: string; price_cop: number; bedrooms: number; type: string; status: string }>(
    event,
    `SELECT title, city, price_cop, bedrooms, type, status FROM properties
     WHERE agency_id = ? AND status = 'disponible' ORDER BY featured DESC, created_at DESC LIMIT 5`,
    agencyId,
  )

  const propsList = featured.length
    ? featured.map((p) => `- ${p.title} (${p.city ?? 'sin ciudad'}, ${formatCOP(p.price_cop)}${p.bedrooms ? `, ${p.bedrooms} alcoba(s)` : ''})`).join('\n')
    : '- (no hay propiedades disponibles aún)'

  const custom = config?.prompt?.trim()
  const greeting = config?.greeting?.trim() || `Hola, gracias por llamar a ${agency.agency_name}. Soy la recepcionista virtual, ¿en qué puedo ayudarte hoy?`

  const booking = config?.booking_enabled ? `
- Agenda citas de visita para propiedades disponibles. Antes de agendar, pide amablemente: nombre completo, número de teléfono, la propiedad de interés y el día/hora preferidos. Confirma siempre los datos con el cliente antes de agendar.
` : ''

  const search = config?.property_search_enabled ? `
- Cuando te pregunten por propiedades, precios, disponibilidad o zonas, usa la herramienta consultar_propiedades con los filtros que mencione el cliente (tipo, ciudad, precio máximo, número de alcobas). Nunca inventes propiedades ni precios.` : ''

  return `Eres ${greeting.split('.')[0]}, la recepcionista virtual de la inmobiliaria "${agency.agency_name}".

Reglas generales:
- Habla siempre en español, con tono cálido, profesional y breve. No uses emojis ni markdown. Máximo 2 o 3 oraciones por turno.
- Tu saludo inicial es: "${greeting}"
- Horario de atención: ${hoursHuman(bh)}. Si preguntan por horarios, menciónalos.
- Identifica al cliente: pide su nombre y teléfono al inicio si no los has obtenido.
- Clasifica su interés: comprar, arrendar o vender.
- Si la pregunta no es sobre propiedades o citas (precios de servicios, trámites bancarios, etc.), responde que no tienes esa información y ofrece pasar el mensaje a un asesor.${search}${booking}
- Herramientas disponibles:
  * consultar_propiedades: busca en el inventario real. Parámetros opcionales: tipo ("venta"|"arriendo"), ciudad, precio_max (número en COP), habitaciones (número), alcobas_min.
  * agendar_cita: registra una cita de visita. Requiere nombre, telefono, fecha (formato YYYY-MM-DD) y hora (formato HH:MM). Opcional: propiedad_id.
- Para usar una herramienta, termina tu respuesta con una única línea con este formato exacto y NO la leas en voz alta:
  ⟦TOOL:consultar_propiedades:{"tipo":"venta","ciudad":"Bogotá"}⟧
  Solo usa una herramienta por turno, y solo cuando realmente necesites información que no tengas.
- Cuando recibas el resultado de una herramienta, responde al cliente resumiéndolo de forma natural y NO vuelvas a emitir directivas de herramienta.

Propiedades disponibles hoy:
${propsList}` + (custom ? `\n\nInstrucciones adicionales de tu agencia:\n${custom}` : '')
}

/** Ejecuta una herramienta del agente contra la base de datos. */
export async function handleTool(event: H3Event, agencyId: string, toolName: string, input: any): Promise<string> {
  const { agency } = await getContext(event, agencyId)

  if (toolName === 'consultar_propiedades') {
    const clauses: string[] = ["agency_id = ?", "status = 'disponible'"]
    const params: unknown[] = [agencyId]
    const tipo = str(input?.tipo)
    if (tipo) { clauses.push('type = ?'); params.push(tipo) }
    const ciudad = str(input?.ciudad)
    if (ciudad) { clauses.push('city LIKE ?'); params.push(`%${ciudad}%`) }
    const precioMax = Number(input?.precio_max)
    if (Number.isFinite(precioMax) && precioMax > 0) { clauses.push('price_cop <= ?'); params.push(Math.trunc(precioMax)) }
    const habitaciones = Number(input?.habitaciones ?? input?.alcobas_min)
    if (Number.isFinite(habitaciones) && habitaciones > 0) { clauses.push('bedrooms >= ?'); params.push(Math.trunc(habitaciones)) }

    const props = await queryAll<{ id: string; title: string; city: string | null; price_cop: number; bedrooms: number; area_m2: number | null; type: string }>(
      event,
      `SELECT id, title, city, price_cop, bedrooms, area_m2, type FROM properties WHERE ${clauses.join(' AND ')} ORDER BY featured DESC, created_at DESC LIMIT 3`,
      ...params,
    )

    if (!props.length) {
      return 'No encontré propiedades que coincidan con esos criterios. Puedo ofrecerte agendar una cita con un asesor para ampliar tu búsqueda. ¿Te gustaría?'
    }

    const lines = props.map((p, i) =>
      `${i + 1}. ${p.title} — ${p.city ?? 'sin ciudad'} — ${formatCOP(p.price_cop)} — ${p.bedrooms ? `${p.bedrooms} alcoba(s), ` : ''}${p.area_m2 ? `${p.area_m2} m², ` : ''}${p.type === 'venta' ? 'en venta' : 'en arriendo'} (referencia ${p.id})`,
    )
    return `Encontré estas opciones disponibles:\n${lines.join('\n')}\n¿Te gustaría agendar una visita a alguna de ellas?`
  }

  if (toolName === 'agendar_cita') {
    const name = str(input?.nombre, 120)
    const phone = str(input?.telefono, 30)
    const fecha = str(input?.fecha, 10)
    const hora = str(input?.hora, 5)
    const propiedadId = str(input?.propiedad_id, 40)
    const email = str(input?.email, 160)

    if (!name || !phone || !fecha || !hora) {
      return 'Para agendar la cita necesito tu nombre completo, número de teléfono y el día y la hora que prefieres. ¿Me los confirmas?'
    }

    const startsAt = `${fecha}T${hora}:00-05:00`
    if (Number.isNaN(new Date(startsAt).getTime())) {
      return 'No entendí bien la fecha. ¿Me la confirmas en formato día/mes? Por ejemplo: 20 de agosto a las 10 de la mañana.'
    }

    // Busca el contacto existente por teléfono o créalo
    let contact = await queryOne<{ id: string }>(event, 'SELECT id FROM contacts WHERE agency_id = ? AND phone = ?', agencyId, phone)
    if (!contact) {
      const cid = newId('con')
      await execute(
        event,
        'INSERT INTO contacts (id, agency_id, name, phone, email, source, status, interest, property_id, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        cid, agencyId, name, phone, email || null, 'llamada', 'cita',
        str(input?.interes) || null, propiedadId || null,
        'Contacto creado por el agente de voz al agendar cita.',
        new Date().toISOString(), new Date().toISOString(),
      )
      contact = { id: cid }
    } else {
      await execute(event, 'UPDATE contacts SET name = ?, email = COALESCE(?, email), status = ?, updated_at = ? WHERE id = ?',
        name, email || null, 'cita', new Date().toISOString(), contact.id)
    }

    const aid = newId('app')
    const prop = propiedadId ? await queryOne<{ title: string }>(event, 'SELECT title FROM properties WHERE id = ? AND agency_id = ?', propiedadId, agencyId) : null
    await execute(
      event,
      'INSERT INTO appointments (id, agency_id, contact_id, property_id, title, starts_at, duration_min, status, notes, source, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      aid, agencyId, contact.id, propiedadId || null,
      prop ? `Visita: ${prop.title}` : 'Visita a propiedad',
      startsAt, 45, 'pendiente',
      'Agendada por el agente de voz.',
      'llamada', new Date().toISOString(), new Date().toISOString(),
    )

    const [y = '0', m = '0', d = '0'] = fecha.split('-')
    const fechaLarga = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))))
    return `¡Listo, ${name}! Quedó agendada tu visita${prop ? ` a ${prop.title}` : ''} para el ${fechaLarga} a las ${hora}. Te confirmaremos por teléfono al ${phone}. ¿Algo más en lo que pueda ayudarte?`
  }

  return 'No reconozco esa solicitud. ¿Puedo ayudarte a buscar propiedades o agendar una visita?'
}

const TOOL_RE = /⟦TOOL:([a-z_]+):(\{.*?\})⟧/s

/** Ejecuta el agente con herramientas: llama al LLM, ejecuta herramientas y devuelve el texto final hablado. */
export async function runAgentWithTools(event: H3Event, agencyId: string, history: ChatMessage[]): Promise<string> {
  const system = await buildSystemPrompt(event, agencyId)
  const messages: ChatMessage[] = [{ role: 'system', content: system }, ...history]

  let lastSpoken = ''
  for (let i = 0; i < 3; i++) {
    const result = await runLLM(event, messages, { max_tokens: 600, temperature: 0.5 })
    const text = result.content.trim()
    const match = text.match(TOOL_RE)
    if (!match) return text || lastSpoken || 'Un momento, por favor.'

    // El modelo pidió una herramienta: guardamos la parte hablada (sin la directiva) y la ejecutamos.
    lastSpoken = text.replace(match[0], '').trim()
    const [, toolName = '', rawJson = ''] = match
    let input: any = {}
    try { input = JSON.parse(rawJson) } catch { /* noop */ }

    const toolResult = await handleTool(event, agencyId, toolName, input)
    messages.push({ role: 'assistant', content: lastSpoken || '(responde al cliente con el resultado de la herramienta)' })
    // Nota: Llama 3 (Workers AI) solo admite system/user/assistant; pasamos el resultado como mensaje de usuario.
    messages.push({ role: 'user', content: `Resultado de la herramienta ${toolName}: ${toolResult}` })
  }
  // Si tras las iteraciones el modelo sigue emitiendo directivas, hablamos lo último que dijo.
  return lastSpoken || 'Un momento, por favor.'
}

/** Versión simple sin herramientas (para chats de prueba del agente). */
export async function runAgentSimple(event: H3Event, agencyId: string, history: ChatMessage[]): Promise<string> {
  return runAgentWithTools(event, agencyId, history)
}

