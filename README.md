# 🏠 ReceptIA — Recepcionista de IA para inmobiliarias

SaaS de inteligencia artificial para **recepción de llamadas en bienes raíces**: un agente de voz que contesta las llamadas de tu inmobiliaria, califica al cliente, responde sobre tus **propiedades**, **agenda visitas** en tu CRM y guarda cada conversación. Todo corre en la nube de **Cloudflare** y los cobros se procesan con **Wompi** (Colombia, COP).

> Hecho con Nuxt 4 (SSR + Nitro) · Cloudflare Workers + D1 + Workers AI · Vapi (voz) · Wompi (pagos) · Tailwind CSS v4.

---

## ✨ Funcionalidades

| Módulo | Descripción |
|---|---|
| 🤖 **Agente de voz IA** | Endpoint "Custom LLM" de Vapi que corre el LLM en **Cloudflare Workers AI** (Llama 3.3 70B). Contesta llamadas 24/7 en español. |
| 📅 **Reserva de citas por voz** | El agente identifica al cliente, consulta el inventario real y agenda visitas creando el contacto y la cita en el CRM automáticamente. |
| 👥 **CRM de contactos** | Leads con estado (nuevo → contactado → cita → cliente), interés (comprar/arrendar/vender), origen (llamada/web/manual) y notas. |
| 🏠 **Gestión de propiedades** | Publica ventas y arriendos con fotos, precios (COP), características y estado. El agente las conoce en cada llamada. |
| 📞 **Historial de llamadas** | Webhook de Vapi que registra cada llamada: número, dirección, duración, transcripción y resultado. |
| 💳 **Suscripción mensual con Wompi** | Planes Starter/Profesional/Agencia, cobro recurrente con tarjeta (payment sources de Wompi), webhook de confirmación y cancelación. |
| 🧪 **Chat de prueba** | Conversa con el mismo cerebro del agente desde el panel, sin gastar minutos de teléfono. |

---

## 🧱 Arquitectura

```
Cliente (Nuxt SSR)
   │
   ▼
Cloudflare Worker (Workers Assets)  ──►  D1 (SQLite: usuarios, CRM, propiedades, citas, llamadas)
   │                                        │
   ├─ /api/auth/*        sesiones httpOnly (PBKDF2 + WebCrypto)
   ├─ /api/contacts|properties|appointments/*   CRUD por agencia
   ├─ /api/voice/*       configuración + chat demo + historial
   ├─ /api/billing/*     Wompi: checkout, webhook, estado
   └─ /api/voz/*         endpoints para Vapi:
        ├─ /api/voz/llm      Custom LLM  → Workers AI (env.AI.run)
        ├─ /api/voz/tool     Custom tools (consultar_propiedades, agendar_cita)
        └─ /api/voz/eventos  Webhook de llamadas
                              │
Vapi (telefonía, voz, transcripción)  ──►  números telefónicos
Wompi (pasarela de pagos Colombia)    ──►  suscripciones con tarjeta
```

---

## 🚀 Setup local

Requisitos: **Node 20+** y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. Generar tipos de bindings de Cloudflare (D1, AI, vars)
npm run cf-typegen

# 3. Crear la base D1 local y aplicar el esquema
npm run db:setup:local

# 4. (Opcional) Datos demo: cuenta demo@receptia.co / demo1234
npm run db:seed:local

# 5. Variables secretas locales
cp .dev.vars.example .dev.vars   # y llena tus claves si las tienes

# 6. ¡A desarrollar! (workerd con bindings de Cloudflare)
npm run dev
```

El servidor corre en `http://localhost:3000` dentro del runtime de Cloudflare (workerd), con **D1, Workers AI y vars locales** activas.

> ⚠️ En local, el binding de Workers AI accede al servicio remoto de Cloudflare; la primera vez puede tardar unos segundos. Si no tienes sesión de `wrangler`, el agente responde con mensajes simulados.

### Tests de humo

```bash
bash /tmp/smoke.sh   # (script de verificación: auth, CRM, voz, billing, endpoints Vapi)
```

O manualmente: `npm run typecheck` y `npm run build`.

---

## ☁️ Despliegue en Cloudflare

### 1. Preparar la cuenta y la base de datos

```bash
npx wrangler login          # abre el navegador para autorizar

# Crear la base D1 (anota el database_id que devuelve)
npx wrangler d1 create receptia-db
```

### 2. Configurar la base en `wrangler.jsonc`

Reemplaza el `database_id` (ahora es un placeholder `00000000-...`) por el real que devolvió `wrangler d1 create`.

### 3. Aplicar el esquema en producción

```bash
npm run db:setup            # wrangler d1 execute receptia-db --file=./db/schema.sql
# Opcional, datos demo:
npm run db:seed             # wrangler d1 execute receptia-db --file=./db/seed.sql
```

### 4. Variables secretas (¡nunca en el repositorio!)

```bash
npx wrangler secret put WOMPI_PUBLIC_KEY
npx wrangler secret put WOMPI_PRIVATE_KEY
npx wrangler secret put WOMPI_EVENTS_KEY
npx wrangler secret put WOMPI_INTEGRITY_KEY
npx wrangler secret put VAPI_API_KEY
npx wrangler secret put VAPI_WEBHOOK_SECRET
```

Las demás variables ya están en `vars` de `wrangler.jsonc` (modelo de IA, precios de planes, `APP_URL`…). Cambia `APP_URL` a tu dominio desplegado.

### 5. Desplegar

```bash
npm run deploy    # = nuxt build && wrangler deploy
```

Obtendrás una URL tipo `https://receptia.<tu-subdominio>.workers.dev`.

### 6. (Opcional) Dominio propio

```bash
npx wrangler domains add <tusitio.com>
# y actualiza APP_URL en vars
```

---

## 📞 Conectar el agente de voz (Vapi)

1. Crea una cuenta en [vapi.ai](https://vapi.ai) y adquiere/porta un número de teléfono (Colombia incluido).
2. En **Assistants**, crea uno: elige una voz en español, transcripción con idioma `es` y configúralo así:
   - **Variables**: agrega `agencyId` con el ID de tu agencia (lo ves en el panel: *Agente de voz*).
   - **Model → Custom LLM**: pega la URL `https://TU-APP/api/voz/llm`. El LLM corre en Cloudflare Workers AI.
   - **Webhooks**: pega `https://TU-APP/api/voz/eventos`. (Opcional) define un secreto = tu `VAPI_WEBHOOK_SECRET`.
   - **(Opcional) Herramientas**: si prefieres que Vapi maneje el function-calling, crea herramientas `serverUrl` hacia `https://TU-APP/api/voz/tool` con los nombres `consultar_propiedades` y `agendar_cita`.
3. Asigna el número de teléfono al asistente y prueba con una llamada real.

> El agente ya conoce tus propiedades (las lee de D1) y agenda citas creando contactos automáticamente. Configura saludo, horario e instrucciones en *Panel → Agente de voz*.

---

## 💳 Pagos con Wompi (Colombia)

1. Crea tu comercio en [wompi.co](https://wompi.co) y obtén **Public Key**, **Private Key**, **Events Key** y el **Secreto de Integridad** (Desarrolladores → Secretos para integración técnica).
2. Configura el webhook de eventos en Wompi apuntando a `https://TU-APP/api/billing/webhook`.
3. Guarda las llaves como **secretos** de Cloudflare (ver arriba) y pon `WOMPI_ENV` en `sandbox` o `production`.

Flujo implementado (suscripción mensual):

```
Panel → Elegir plan → servidor obtiene acceptance tokens (obligatorio en Colombia)
     → tokeniza la tarjeta (año de expiración de 2 dígitos)
     → crea payment source (cobro recurrente)
     → firma de integridad SHA-256("<referencia><monto><moneda><secreto>")
     → crea la transacción inicial → webhook confirma y activa el plan
```

> 💡 Nota técnica: Wompi Colombia exige la **firma de integridad** en las transacciones
> (error `Firma de integridad requerida no enviada`) y el id de la fuente de pago se
> envía como string. La app ya lo maneja automáticamente.

- **Modo demo**: si no hay llaves de Wompi configuradas, el checkout **simula** el cobro aprobado para que puedas probar el flujo completo localmente (se indica claramente en la UI).
- **Tarjetas de prueba (sandbox)**: `4111 1111 1111 1111` (Visa) / `4242 4242 4242 4242` (Mastercard), cualquier fecha futura y CVC `123`.

---

## 🔐 Seguridad

- Contraseñas con **PBKDF2-SHA256** (100k iteraciones) vía Web Crypto; nunca en texto plano.
- Sesiones con cookie `httpOnly` + `SameSite=Lax`, almacenadas en D1 e invalidables.
- Todos los endpoints de datos exigen sesión y filtran por **agencia**.
- Webhooks de Wompi verificados por firma **HMAC-SHA256** (`x-event-signature`); webhooks de Vapi con secreto opcional.
- Los datos sensibles de tarjetas **no se almacenan**: solo se tokenizan contra Wompi.

---

## 📁 Estructura del proyecto

```
├── app/
│   ├── components/        # UiModal, UiBadge, EmptyState, StatCard
│   ├── composables/       # useApi, useAuth (estado de sesión)
│   ├── layouts/           # default (marketing) y app (panel con sidebar)
│   ├── middleware/        # auth (protege /app)
│   ├── pages/             # landing, pricing, login, registro + /app/* (dashboard, CRM, voz, llamadas, facturación)
│   └── utils/             # formato COP/fechas, etiquetas
├── db/
│   ├── schema.sql         # esquema D1
│   └── seed.sql           # datos demo (demo@receptia.co / demo1234)
├── public/                # favicon
├── server/
│   ├── api/               # rutas Nitro (/api/*)
│   └── utils/             # db, auth, wompi, ai, voice (cerebro del agente), plans, format
├── wrangler.jsonc         # bindings D1 + AI + vars (config de Cloudflare)
├── nuxt.config.ts         # Nuxt 4 con preset cloudflare + nitro-cloudflare-dev
└── env.d.ts               # referencia a worker-configuration.d.ts (generado por wrangler types)
```

---

## 🧰 Stack

- **Nuxt 4.5** — SSR + Nitro (framework full-stack)
- **Cloudflare Workers (Workers Assets)** — hosting en el edge
- **Cloudflare D1** — base de datos SQLite distribuida
- **Cloudflare Workers AI** — LLM (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`, configurable)
- **Vapi** — telefonía, voz y transcripción de llamadas
- **Wompi** — pagos recurrentes en COP (Colombia)
- **Tailwind CSS v4** — UI

## 📝 Notas

- Los planes y sus precios se leen de las `vars` de Cloudflare (`PLAN_STARTER_COP`, etc.) — cámbialos sin tocar código.
- El modelo de Workers AI es configurable con `WORKERS_AI_MODEL` (hay modelos gratis en el plan de Workers AI).
- Para producción con volúmenes altos, considera activar el plan pago de Workers AI y revisar el rate limit de Vapi.
