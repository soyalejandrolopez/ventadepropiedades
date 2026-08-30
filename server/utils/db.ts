import type { H3Event } from 'h3'

function platform(event: H3Event): { env: Env } {
  // nitro-cloudflare-dev declara event.context.cloudflare con env tipado como Record<string, unknown>;
  // casteamos al tipo Env generado por wrangler types.
  return event.context.cloudflare as unknown as { env: Env }
}

/** Acceso a la base D1 del binding de Cloudflare. */
export function useDB(event: H3Event): D1Database {
  return platform(event).env.DB
}

/** Acceso al binding de Workers AI. */
export function useAI(event: H3Event): Ai {
  return platform(event).env.AI
}

/** Variables de entorno (vars + secrets) del Worker. */
export function useEnv(event: H3Event): Env {
  return platform(event).env
}

export async function queryAll<T = any>(event: H3Event, sql: string, ...params: unknown[]): Promise<T[]> {
  const res = await useDB(event).prepare(sql).bind(...params).all<T>()
  return res.results ?? []
}

export async function queryOne<T = any>(event: H3Event, sql: string, ...params: unknown[]): Promise<T | null> {
  const res = await useDB(event).prepare(sql).bind(...params).first<T>()
  return (res as T | null) ?? null
}

export async function execute(event: H3Event, sql: string, ...params: unknown[]): Promise<D1Result> {
  return useDB(event).prepare(sql).bind(...params).run()
}

/** Obtiene la fecha/hora actual en la zona horaria de Colombia. */
export function nowCol(): string {
  return new Date().toISOString()
}
