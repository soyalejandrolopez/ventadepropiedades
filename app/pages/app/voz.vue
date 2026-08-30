<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'app' })
import { apiErrorMessage } from '~/composables/useApi'

const api = useApi()
const { state } = useAuth()

const config = ref({
  greeting: '',
  businessHours: { open: '09:00', close: '18:00', days: [1, 2, 3, 4, 5] as number[] },
  prompt: '',
  bookingEnabled: true,
  propertySearchEnabled: true,
  transferEnabled: true,
})
const saving = ref(false)
const savedMsg = ref('')
const errorMsg = ref('')

const DAYS = [
  { v: 1, label: 'Lun' }, { v: 2, label: 'Mar' }, { v: 3, label: 'Mié' },
  { v: 4, label: 'Jue' }, { v: 5, label: 'Vie' }, { v: 6, label: 'Sáb' }, { v: 0, label: 'Dom' },
]

async function load() {
  try {
    const res = await api.get('/api/voice/config')
    if (res.config) config.value = res.config
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  }
}

async function save() {
  saving.value = true
  savedMsg.value = ''
  errorMsg.value = ''
  try {
    await api.put('/api/voice/config', config.value)
    savedMsg.value = 'Configuración guardada. El agente usará estos ajustes en la próxima llamada.'
    setTimeout(() => { savedMsg.value = '' }, 4000)
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  } finally {
    saving.value = false
  }
}

function toggleDay(d: number) {
  const days = config.value.businessHours.days
  const i = days.indexOf(d)
  if (i >= 0) days.splice(i, 1)
  else days.push(d)
}

// --- Chat de prueba ---
const messages = ref<Array<{ role: 'user' | 'assistant'; content: string }>>([
  { role: 'assistant', content: 'Hola, soy la recepcionista virtual. ¿En qué puedo ayudarte hoy?' },
])
const input = ref('')
const thinking = ref(false)
const chatError = ref('')

async function send() {
  const text = input.value.trim()
  if (!text || thinking.value) return
  messages.value.push({ role: 'user', content: text })
  input.value = ''
  thinking.value = true
  chatError.value = ''
  try {
    const res = await api.post('/api/voice/chat', {
      message: text,
      history: messages.value.slice(0, -1).map((m) => ({ role: m.role, content: m.content })),
    })
    messages.value.push({ role: 'assistant', content: res.reply })
  } catch (e) {
    chatError.value = apiErrorMessage(e)
  } finally {
    thinking.value = false
  }
}

const vapiUrl = computed(() => {
  if (import.meta.client) return window.location.origin
  return ''
})

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>

    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Configuración -->
      <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 class="text-base font-semibold text-slate-900">Configuración del agente</h2>
        <p class="mt-1 text-sm text-slate-500">Cómo se presenta y responde tu recepcionista virtual.</p>

        <form class="mt-5 space-y-4" @submit.prevent="save">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Saludo de bienvenida</label>
            <textarea v-model="config.greeting" rows="2" class="input-base"
              placeholder="Hola, gracias por llamar a mi inmobiliaria…"></textarea>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Horario de atención</label>
            <div class="flex items-center gap-3">
              <input v-model="config.businessHours.open" type="time" class="input-base !w-auto" />
              <span class="text-slate-400">a</span>
              <input v-model="config.businessHours.close" type="time" class="input-base !w-auto" />
            </div>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <button v-for="d in DAYS" :key="d.v" type="button"
                class="rounded-lg px-3 py-1.5 text-xs font-medium transition"
                :class="config.businessHours.days.includes(d.v) ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
                @click="toggleDay(d.v)">
                {{ d.label }}
              </button>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Instrucciones personalizadas</label>
            <textarea v-model="config.prompt" rows="4" class="input-base"
              placeholder="Ej: Menciona siempre la promoción del mes. Si el cliente es inversionista, ofrece la oficina del Centro Empresarial…"></textarea>
          </div>

          <div class="space-y-2.5">
            <label class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <span>
                <span class="block text-sm font-medium text-slate-900">Reserva de citas</span>
                <span class="block text-xs text-slate-500">El agente agenda visitas y crea el contacto en el CRM.</span>
              </span>
              <input v-model="config.bookingEnabled" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
            </label>
            <label class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <span>
                <span class="block text-sm font-medium text-slate-900">Búsqueda de propiedades</span>
                <span class="block text-xs text-slate-500">Responde sobre tu inventario real en cada llamada.</span>
              </span>
              <input v-model="config.propertySearchEnabled" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
            </label>
            <label class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <span>
                <span class="block text-sm font-medium text-slate-900">Transferencia a asesor</span>
                <span class="block text-xs text-slate-500">Sugiere pasar la llamada a un asesor cuando sea necesario.</span>
              </span>
              <input v-model="config.transferEnabled" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
            </label>
          </div>

          <div class="flex items-center justify-between">
            <p v-if="savedMsg" class="text-sm font-medium text-emerald-600">{{ savedMsg }}</p>
            <button type="submit" :disabled="saving"
              class="ml-auto rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
              {{ saving ? 'Guardando…' : 'Guardar configuración' }}
            </button>
          </div>
        </form>
      </section>

      <!-- Chat de prueba -->
      <section class="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-100 px-6 py-4">
          <h2 class="text-base font-semibold text-slate-900">Prueba a tu agente</h2>
          <p class="mt-0.5 text-sm text-slate-500">Conversa con el mismo cerebro que atiende las llamadas (Workers AI).</p>
        </div>
        <div class="flex-1 space-y-3 overflow-y-auto px-6 py-4" style="max-height: 420px">
          <div v-for="(m, i) in messages" :key="i" class="flex" :class="m.role === 'user' ? 'justify-end' : 'justify-start'">
            <div class="max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap"
              :class="m.role === 'user' ? 'rounded-tr-sm bg-slate-900 text-white' : 'rounded-tl-sm bg-emerald-50 text-slate-800'">
              {{ m.content }}
            </div>
          </div>
          <div v-if="thinking" class="flex justify-start">
            <div class="rounded-2xl rounded-tl-sm bg-emerald-50 px-4 py-2.5 text-sm text-slate-400">Escribiendo…</div>
          </div>
          <p v-if="chatError" class="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{{ chatError }}</p>
        </div>
        <form class="flex gap-2 border-t border-slate-100 p-4" @submit.prevent="send">
          <input v-model="input" placeholder="Ej: ¿tienen apartamentos de 3 alcobas en Bogotá?" class="input-base flex-1" />
          <button type="submit" :disabled="thinking || !input.trim()"
            class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
            Enviar
          </button>
        </form>
      </section>
    </div>

    <!-- Conexión Vapi -->
    <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 class="text-base font-semibold text-slate-900">Conectar con Vapi (teléfono real)</h2>
      <p class="mt-1 text-sm text-slate-500">Asocia un número telefónico y tu agente empezará a contestar llamadas reales.</p>

      <div class="mt-4 grid gap-4 text-sm sm:grid-cols-3">
        <div class="rounded-xl border border-slate-200 p-4">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">ID de agencia</p>
          <p class="mt-1 font-mono text-sm font-medium text-emerald-700">{{ state.user?.id }}</p>
          <p class="mt-1 text-xs text-slate-500">Úsalo como variable <code class="rounded bg-slate-100 px-1">agencyId</code> en tu asistente Vapi.</p>
        </div>
        <div class="rounded-xl border border-slate-200 p-4">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Endpoint LLM</p>
          <p class="mt-1 break-all font-mono text-xs text-slate-700">{{ vapiUrl }}/api/voz/llm</p>
          <p class="mt-1 text-xs text-slate-500">En Vapi: Model → Custom LLM (serverUrl).</p>
        </div>
        <div class="rounded-xl border border-slate-200 p-4">
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Webhook de llamadas</p>
          <p class="mt-1 break-all font-mono text-xs text-slate-700">{{ vapiUrl }}/api/voz/eventos</p>
          <p class="mt-1 text-xs text-slate-500">Para registrar el historial de llamadas aquí.</p>
        </div>
      </div>

      <ol class="mt-5 space-y-2 text-sm text-slate-600">
        <li class="flex gap-2"><span class="font-semibold text-emerald-600">1.</span> Crea una cuenta en <a href="https://vapi.ai" target="_blank" rel="noopener" class="font-medium text-emerald-600 hover:underline">vapi.ai</a> y compra/porta un número.</li>
        <li class="flex gap-2"><span class="font-semibold text-emerald-600">2.</span> Crea un asistente: voz en español (ej. "Matilda"), transcripción con idioma <code class="rounded bg-slate-100 px-1">es</code> y LLM.</li>
        <li class="flex gap-2"><span class="font-semibold text-emerald-600">3.</span> En el asistente, agrega la variable <code class="rounded bg-slate-100 px-1">agencyId</code> con tu ID de agencia (arriba).</li>
        <li class="flex gap-2"><span class="font-semibold text-emerald-600">4.</span> Configura el modelo como <strong>Custom LLM</strong> apuntando a <code class="rounded bg-slate-100 px-1">{{ vapiUrl }}/api/voz/llm</code>. El LLM corre en Cloudflare Workers AI.</li>
        <li class="flex gap-2"><span class="font-semibold text-emerald-600">5.</span> En Webhooks, apunta a <code class="rounded bg-slate-100 px-1">{{ vapiUrl }}/api/voz/eventos</code> (opcional: secreto = valor de VAPI_WEBHOOK_SECRET).</li>
        <li class="flex gap-2"><span class="font-semibold text-emerald-600">6.</span> Asigna el número de teléfono al asistente y ¡haz una llamada de prueba!</li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
@reference "../../assets/css/main.css";
.input-base {
  @apply w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200;
}
</style>
