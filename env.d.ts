/// <reference types="./worker-configuration.d.ts" />

// Los secretos (wrangler secret put) no se generan en worker-configuration.d.ts;
// se declaran aquí como opcionales para mantener el tipado de env.*
interface Env {
  WOMPI_PUBLIC_KEY?: string
  WOMPI_PRIVATE_KEY?: string
  WOMPI_EVENTS_KEY?: string
  WOMPI_INTEGRITY_KEY?: string
  VAPI_API_KEY?: string
  VAPI_WEBHOOK_SECRET?: string
}

export {};
