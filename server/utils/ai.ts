import type { H3Event } from 'h3'
import { createError } from 'h3'
import { useAI, useEnv } from './db'

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string
  name?: string
}

export interface AIResult {
  content: string
  usage?: { input_tokens: number; output_tokens: number }
  model: string
}

/**
 * Ejecuta una conversación con el LLM de Workers AI.
 * El modelo es configurable vía la variable WORKERS_AI_MODEL (gratis en el plan de Workers AI).
 */
export async function runLLM(event: H3Event, messages: ChatMessage[], opts: { max_tokens?: number; temperature?: number } = {}): Promise<AIResult> {
  const env = useEnv(event)
  const model = env.WORKERS_AI_MODEL ?? '@cf/meta/llama-3.3-70b-instruct-fp8-fast'

  // En desarrollo sin binding de AI (p. ej. builds sin workerd) respondemos con un mensaje claro.
  if (!useAI(event)) {
    throw createError({ statusCode: 503, statusMessage: 'El binding de Workers AI no está disponible.' })
  }

  const res = await useAI(event).run(model as any, {
    messages: messages as any,
    max_tokens: opts.max_tokens ?? 600,
    temperature: opts.temperature ?? 0.6,
  } as any) as any

  const content: string = res?.response ?? res?.output_text ?? ''
  return {
    content,
    usage: res?.usage,
    model,
  }
}
