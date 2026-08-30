<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'app' })
import { formatCOP, statusLabel, formatDate } from '~/utils/format'
import { apiErrorMessage } from '~/composables/useApi'

const api = useApi()
const { state } = useAuth()
const billing = ref<any>(null)
const loading = ref(true)
const errorMsg = ref('')
const toast = ref('')

const showModal = ref(false)
const selectedPlan = ref<any>(null)
const card = reactive({ number: '', cardHolder: '', expMonth: '', expYear: '', cvc: '' })
const processing = ref(false)
const result = ref<any>(null)

const testCard = { number: '4111111111111111', cardHolder: 'Prueba Sandbox', expMonth: '12', expYear: '2030', cvc: '123' }

async function load() {
  loading.value = true
  try {
    billing.value = await api.get('/api/billing/status')
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  } finally {
    loading.value = false
  }
}

function openCheckout(plan: any) {
  selectedPlan.value = plan
  result.value = null
  Object.assign(card, { number: '', cardHolder: '', expMonth: '', expYear: '', cvc: '' })
  showModal.value = true
}

function fillTestCard() {
  Object.assign(card, testCard)
}

async function pay() {
  processing.value = true
  errorMsg.value = ''
  result.value = null
  try {
    result.value = await api.post('/api/billing/checkout', { plan: selectedPlan.value.id, card: { ...card } })
    await load()
    await useAuth().load()
    if (result.value.approved) {
      setTimeout(() => { showModal.value = false }, 1500)
    }
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  } finally {
    processing.value = false
  }
}

async function cancelPlan() {
  if (!confirm('¿Cancelar tu suscripción? Volverás al plan Gratis de inmediato.')) return
  await api.post('/api/billing/cancel')
  toast.value = 'Suscripción cancelada'
  await load()
  await useAuth().load()
  setTimeout(() => { toast.value = '' }, 3000)
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>

    <!-- Plan actual -->
    <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-sm text-slate-500">Plan actual</p>
          <div class="mt-1 flex items-center gap-3">
            <h2 class="text-2xl font-bold text-slate-900">{{ statusLabel(billing?.plan) }}</h2>
            <UiBadge :status="billing?.planStatus" />
          </div>
          <p class="mt-1 text-sm text-slate-500">
            {{ billing?.plan === 'free' ? 'Sin costo. Actualiza cuando quieras.' : `Activado el ${formatDate(billing?.planActivatedAt)}` }}
          </p>
        </div>
        <div v-if="billing?.plan !== 'free'" class="flex gap-2">
          <button class="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50" @click="cancelPlan">
            Cancelar suscripción
          </button>
        </div>
      </div>
    </section>

    <!-- Planes -->
    <div v-if="!loading && billing" class="grid gap-5 lg:grid-cols-3">
      <div v-for="plan in billing.plans" :key="plan.id"
        class="relative rounded-2xl border bg-white p-6 shadow-sm"
        :class="plan.id === billing.plan ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-slate-200'">
        <div v-if="plan.id === billing.plan" class="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-semibold text-white">Actual</div>
        <h3 class="font-semibold text-slate-900">{{ plan.name }}</h3>
        <p class="mt-2 text-3xl font-extrabold text-slate-900">{{ formatCOP(plan.priceCop) }}<span class="text-sm font-medium text-slate-500">/mes</span></p>
        <ul class="mt-4 space-y-2 text-sm text-slate-600">
          <li v-for="f in plan.features.slice(0, 4)" :key="f" class="flex items-start gap-2">
            <svg class="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
            {{ f }}
          </li>
        </ul>
        <button v-if="plan.id !== billing.plan"
          class="mt-5 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          @click="openCheckout(plan)">
          Cambiar a {{ plan.name }}
        </button>
      </div>
    </div>

    <!-- Historial -->
    <section v-if="billing?.events?.length" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 class="text-base font-semibold text-slate-900">Historial de facturación</h3>
      <ul class="mt-4 divide-y divide-slate-100 text-sm">
        <li v-for="(e, i) in billing.events" :key="i" class="flex items-center justify-between py-2.5">
          <div>
            <p class="font-medium text-slate-900">{{ e.type }}</p>
            <p class="text-xs text-slate-500">{{ e.payload?.plan ? `Plan: ${statusLabel(e.payload.plan)}` : '' }} {{ e.payload?.reference ? `· ${e.payload.reference}` : '' }}</p>
          </div>
          <div class="text-right">
            <p class="text-xs text-slate-500">{{ formatDate(e.createdAt) }}</p>
            <p v-if="e.payload?.status" class="text-xs font-medium" :class="e.payload.status === 'APPROVED' ? 'text-emerald-600' : 'text-amber-600'">{{ e.payload.status }}</p>
          </div>
        </li>
      </ul>
    </section>

    <!-- Modal checkout -->
    <UiModal :open="showModal" :title="`Suscribirse a ${selectedPlan?.name ?? ''}`" @close="showModal = false">
      <form class="space-y-4" @submit.prevent="pay">
        <p class="rounded-xl bg-slate-50 px-4 py-2.5 text-sm text-slate-600">
          Pago recurrente mensual de <strong>{{ formatCOP(selectedPlan?.priceCop) }}</strong> con Wompi (COP).
          <span v-if="result?.demo" class="mt-1 block text-xs text-amber-600">
            ⚠️ Modo demo: sin claves de Wompi configuradas, el cobro se simula.
          </span>
          <span v-if="!result?.demo" class="mt-1 block text-xs text-emerald-600">
            🔒 Cobro real con Wompi: se cobrará <strong>{{ formatCOP(selectedPlan?.priceCop) }}</strong> a tu tarjeta mensualmente.
          </span>
        </p>

        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Número de tarjeta</label>
          <input v-model="card.number" inputmode="numeric" required class="input-base" placeholder="4111 1111 1111 1111" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Titular</label>
          <input v-model="card.cardHolder" required class="input-base" placeholder="Nombre como aparece en la tarjeta" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Mes</label>
            <input v-model="card.expMonth" inputmode="numeric" required class="input-base" placeholder="MM" maxlength="2" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Año</label>
            <input v-model="card.expYear" inputmode="numeric" required class="input-base" placeholder="2030" maxlength="4" />
          </div>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">CVC</label>
          <input v-model="card.cvc" inputmode="numeric" required class="input-base" placeholder="123" maxlength="4" />
        </div>

        <button type="button" class="text-sm font-medium text-emerald-600 hover:underline" @click="fillTestCard">
          Usar tarjeta de prueba (sandbox)
        </button>

        <p v-if="result" class="rounded-xl px-4 py-2.5 text-sm"
          :class="result.approved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">
          {{ result.message }}
        </p>
        <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>

        <div class="flex justify-end gap-3 pt-2">
          <button type="button" class="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50" @click="showModal = false">Cancelar</button>
          <button type="submit" :disabled="processing" class="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
            {{ processing ? 'Procesando…' : `Pagar ${formatCOP(selectedPlan?.priceCop)}` }}
          </button>
        </div>
      </form>
    </UiModal>

    <div v-if="toast" class="fixed bottom-6 right-6 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">{{ toast }}</div>
  </div>
</template>

<style scoped>
@reference "../../assets/css/main.css";
.input-base {
  @apply w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200;
}
</style>
