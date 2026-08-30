import { createError, readBody } from 'h3'
import { queryOne } from '../../utils/db'
import { verifyPassword, createSession, publicUser, type UserRow } from '../../utils/auth'
import { str, isEmail } from '../../utils/validate'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const email = str(body?.email, 200).toLowerCase()
  const password = str(body?.password, 200)

  if (!isEmail(email) || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Ingresa tu correo y contraseña.' })
  }

  const user = await queryOne<UserRow>(event, 'SELECT * FROM users WHERE email = ?', email)
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    throw createError({ statusCode: 401, statusMessage: 'Correo o contraseña incorrectos.' })
  }

  await createSession(event, user.id)
  return { user: publicUser(user) }
})
