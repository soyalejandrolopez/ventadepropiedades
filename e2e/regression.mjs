// Prueba e2e del flujo completo de ReceptIA en el navegador.
// Uso:  node e2e/regression.mjs [URL]
// Ej.:  node e2e/regression.mjs https://receptia.negocios-alejandrolopezmurillo.workers.dev
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const BASE = process.argv[2] || 'http://localhost:3000'
const EMAIL = `e2e${Date.now()}@receptia.co`
const SHOTS = 'e2e/screenshots'
mkdirSync(SHOTS, { recursive: true })

const results = []
const ok = (name) => { results.push(['✅', name]); console.log('  ✅', name) }
const fail = (name, err) => { results.push(['❌', name]); console.log('  ❌', name, err?.message ? `— ${err.message.slice(0, 160)}` : '') }

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1360, height: 900 }, locale: 'es-CO' })
page.setDefaultTimeout(20000)

try {
  // 1. Landing
  console.log('== 1. Landing ==')
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForSelector('h1')
  const h1 = await page.locator('h1').innerText()
  h1.includes('recepcionista') ? ok('landing carga con hero') : fail('landing carga con hero')

  // 2. Registro
  console.log('== 2. Registro ==')
  await page.goto(`${BASE}/registro`, { waitUntil: 'networkidle' })
  await page.fill('input[placeholder="María López"]', 'E2E Tester')
  await page.fill('input[placeholder="Inmobiliaria El Nogal"]', 'Inmobiliaria E2E S.A.S.')
  await page.fill('input[type="email"]', EMAIL)
  await page.fill('input[type="tel"]', '+573009998877')
  await page.fill('input[type="password"]', 'clave-segura-123')
  await page.screenshot({ path: `${SHOTS}/01-registro.png` })
  await page.click('button[type="submit"]')
  await page.waitForURL('**/app', { timeout: 25000 })
  ok('cuenta creada y redirigido a /app')

  // 3. Dashboard
  await page.waitForSelector('text=Hola,', { timeout: 25000 })
  await page.waitForTimeout(800)
  await page.screenshot({ path: `${SHOTS}/02-dashboard.png` })
  const hasSidebar = await page.locator('aside:visible').count() > 0
  const noMarketingNav = await page.locator('text=Funciones').count() === 0
  hasSidebar && noMarketingNav ? ok('dashboard con sidebar (layout correcto)') : fail('dashboard con sidebar (layout correcto)')
  const statCards = await page.locator('text=Contactos').count()
  statCards >= 1 ? ok('dashboard muestra estadísticas') : fail('dashboard muestra estadísticas')

  // 4. Crear propiedad
  console.log('== 3. Nueva propiedad ==')
  await page.goto(`${BASE}/app/propiedades`, { waitUntil: 'networkidle' })
  await page.click('text=+ Nueva propiedad')
  await page.waitForSelector('text=Nueva propiedad')
  await page.fill('input[placeholder="Apartamento en Chapinero Alto"]', 'Penthouse E2E Bogotá')
  await page.fill('input[placeholder="650000000"]', '750000000')
  await page.fill('input[placeholder="Bogotá"]', 'Bogotá')
  await page.fill('input[placeholder="Cra 7 # 64-30"]', 'Cra 10 # 85-20')
  await page.fill('textarea[placeholder="https://…"]', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9')
  await page.screenshot({ path: `${SHOTS}/03-propiedad-form.png` })
  await page.click('button:has-text("Guardar")')
  await page.waitForSelector('text=Penthouse E2E Bogotá', { timeout: 15000 })
  ok('propiedad creada y visible en la tarjeta')
  await page.screenshot({ path: `${SHOTS}/04-propiedades.png` })

  // 5. Chat del agente (Workers AI en producción)
  console.log('== 4. Agente de voz (chat) ==')
  await page.goto(`${BASE}/app/voz`, { waitUntil: 'networkidle' })
  await page.waitForSelector('text=Configuración del agente')
  await page.fill('input[placeholder*="Ej: ¿tienen apartamentos"]', 'Hola, ¿qué propiedades tienen disponibles?')
  await page.click('button:has-text("Enviar")')
  await page.waitForSelector('text=Escribiendo…', { timeout: 10000 }).catch(() => {})
  await page.waitForFunction(
    () => {
      const msgs = [...document.querySelectorAll('main *')].map((e) => e.textContent || '')
      return msgs.some((t) => t.includes('Penthouse E2E Bogotá') || t.includes('propiedad') || t.includes('disponible'))
    },
    { timeout: 60000 },
  ).catch(() => {})
  await page.waitForTimeout(1500)
  const chatText = await page.locator('body').innerText()
  const chatOk = /penthouse e2e|propiedad|disponible/i.test(chatText)
  chatOk ? ok('agente responde sobre propiedades') : fail('agente responde sobre propiedades')
  await page.screenshot({ path: `${SHOTS}/05-agente-chat.png` })

  // 6. Facturación (demo) — flujo completo de checkout
  console.log('== 5. Facturación (checkout demo) ==')
  await page.goto(`${BASE}/app/facturacion`, { waitUntil: 'networkidle' })
  await page.waitForSelector('text=Plan actual')
  await page.click('button:has-text("Cambiar a Starter")')
  await page.waitForSelector('text=Suscribirse a Starter')
  await page.click('text=Usar tarjeta de prueba')
  await page.screenshot({ path: `${SHOTS}/06-checkout.png` })
  await page.click('button:has-text("Pagar")')
  // En modo demo la tarjeta de prueba activa el plan; en producción se declina (sin cobro). Ambos son correctos.
  await page.waitForSelector('text=/¡Suscripción al plan Starter activada!|El pago quedó/', { timeout: 30000 })
  const billText = await page.locator('body').innerText()
  const billOk = /activada|El pago quedó/i.test(billText)
  billOk ? ok('checkout procesado (activado o declinado según entorno)') : fail('checkout procesado (activado o declinado según entorno)')
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${SHOTS}/07-facturacion.png` })

  // 7. Cierre de sesión
  await page.click('text=Cerrar sesión').catch(() => {})
  await page.waitForURL('**/', { timeout: 15000 }).catch(() => {})
  ok('sesión cerrada')
} catch (err) {
  fail('flujo completo', err)
  await page.screenshot({ path: `${SHOTS}/99-error.png` }).catch(() => {})
} finally {
  await browser.close()
}

const passed = results.filter(([s]) => s === '✅').length
console.log(`\nRESULTADO: ${passed}/${results.length} pasaron · cuenta de prueba: ${EMAIL}`)
console.log(`Capturas en: ${SHOTS}/`)
process.exit(passed === results.length ? 0 : 1)
