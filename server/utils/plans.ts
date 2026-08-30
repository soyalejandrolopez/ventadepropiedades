export interface Plan {
  id: string
  name: string
  priceCop: number
  tagline: string
  features: string[]
  highlight?: boolean
}

const DEFAULT_PRICES: { starter: number; profesional: number; agencia: number } = {
  starter: 149900,
  profesional: 299900,
  agencia: 599900,
}

export function getPlans(env: Env): Plan[] {
  const price = (key: string, fallback: number) => {
    const v = (env as any)[key]
    const n = Number(v)
    return Number.isFinite(n) && n > 0 ? n : fallback
  }
  const prices = {
    starter: price('PLAN_STARTER_COP', DEFAULT_PRICES.starter),
    profesional: price('PLAN_PROFESIONAL_COP', DEFAULT_PRICES.profesional),
    agencia: price('PLAN_AGENCIA_COP', DEFAULT_PRICES.agencia),
  }

  return [
    {
      id: 'starter',
      name: 'Starter',
      priceCop: prices.starter,
      tagline: 'Para agentes independientes que quieren no perder ninguna llamada.',
      features: [
        'Agente de voz IA (contesta y califica llamadas)',
        'CRM con hasta 200 contactos',
        '10 propiedades publicadas',
        'Reserva de citas por voz y web',
        'Reporte de llamadas y transcripciones',
      ],
    },
    {
      id: 'profesional',
      name: 'Profesional',
      priceCop: prices.profesional,
      tagline: 'Para inmobiliarias en crecimiento con un equipo de agentes.',
      highlight: true,
      features: [
        'Todo lo de Starter',
        'Contactos y propiedades ilimitados',
        'Agente de voz personalizable (saludo, horario, prompt)',
        'Transferencia de llamadas a tu celular',
        'Búsqueda de propiedades por voz',
        'Reportes avanzados de llamadas',
      ],
    },
    {
      id: 'agencia',
      name: 'Agencia',
      priceCop: prices.agencia,
      tagline: 'Para oficinas con varias sedes y equipos grandes.',
      features: [
        'Todo lo de Profesional',
        'Múltiples agentes de voz por sede',
        'Panel multi-usuario',
        'API y webhooks',
        'Soporte prioritario 24/7',
      ],
    },
  ]
}

export function getPlan(env: Env, id: string): Plan | undefined {
  return getPlans(env).find((p) => p.id === id)
}

export const PLAN_FREE = 'free'

/** ¿El usuario tiene un plan de pago activo? */
export function isPlanActive(plan: string | null | undefined, status: string | null | undefined): boolean {
  return !!plan && plan !== PLAN_FREE && status === 'active'
}
