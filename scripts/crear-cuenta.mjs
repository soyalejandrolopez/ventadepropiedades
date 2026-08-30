// Utilidad admin: genera un usuario ReceptIA y escribe el SQL para insertarlo en D1.
// Uso: node scripts/crear-cuenta.mjs <email> <nombre> <nombre-agencia> [contraseña]
// Salida: /tmp/crear-cuenta.sql (ejecutar con: wrangler d1 execute receptia-db --remote --file=/tmp/crear-cuenta.sql)
import { randomBytes, pbkdf2Sync } from 'node:crypto'
import { writeFileSync } from 'node:fs'

const [, , email, name, agency, passArg] = process.argv
if (!email || !name || !agency) {
  console.error('Uso: node scripts/crear-cuenta.mjs <email> <nombre> <agencia> [contraseña]')
  process.exit(1)
}

const id = `usr_${randomBytes(8).toString('hex')}`
const pass = passArg || `Rec-${randomBytes(5).toString('hex').toUpperCase()}`
const salt = randomBytes(16)
const hash = pbkdf2Sync(pass, salt, 100000, 32, 'sha256')
const hashStr = `pbkdf2$100000$${salt.toString('hex')}$${hash.toString('hex')}`
const now = new Date().toISOString()
const esc = (s) => s.replaceAll("'", "''")

const sql = `
INSERT INTO users (id, email, name, agency_name, phone, password_hash, plan, plan_status, created_at, updated_at)
VALUES ('${id}', '${esc(email)}', '${esc(name)}', '${esc(agency)}', NULL, '${hashStr}', 'free', 'active', '${now}', '${now}');

INSERT INTO voice_configs (agency_id, greeting, business_hours, language, prompt, booking_enabled, property_search_enabled, transfer_enabled, updated_at)
VALUES ('${id}', 'Hola, gracias por llamar a ${esc(agency)}. Soy la recepcionista virtual, ¿en qué puedo ayudarte hoy?', '{"open":"09:00","close":"18:00","days":[1,2,3,4,5]}', 'es-CO', NULL, 1, 1, 1, '${now}');
`

writeFileSync('/tmp/crear-cuenta.sql', sql)
console.log(JSON.stringify({ id, email, pass, sqlFile: '/tmp/crear-cuenta.sql' }, null, 2))
