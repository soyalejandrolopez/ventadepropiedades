/** Genera un ID corto y legible (p. ej. 'a1b2c3d4') usando Web Crypto. */
export function shortId(length = 8): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  let out = ''
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
  for (const b of bytes) out += alphabet[b % alphabet.length]
  return out
}

/** UUID v4 con prefijo opcional para identificar el tipo de entidad. */
export function newId(prefix = 'id'): string {
  return `${prefix}_${crypto.randomUUID().replaceAll('-', '').slice(0, 16)}`
}
