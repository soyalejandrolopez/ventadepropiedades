<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'app' })
import { formatDate, statusLabel } from '~/utils/format'
import { apiErrorMessage } from '~/composables/useApi'

const api = useApi()
const citas = ref<any[]>([])
const contacts = ref<any[]>([])
const properties = ref<any[]>([])
const loading = ref(true)
const statusFilter = ref('')
const errorMsg = ref('')
const toast = ref('')

const showModal = ref(false)
const form = reactive({ contactId: '', propertyId: '', startsAt: '', durationMin: 30, title: '', notes: '', source: 'manual' })
const saving = ref(false)

async function load() {
  loading.value = true
  try {
    const params: Record<string, any> = {}
    if (statusFilter.value) params.status = statusFilter.value
    const res = await api.get('/api/appointments', params)
    citas.value = res.appointments
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  } finally {
    loading.value = false
  }
}

async function openNew() {
  errorMsg.value = ''
  const [c, p] = await Promise.all([api.get('/api/contacts'), api.get('/api/properties')])
  contacts.value = c.contacts
  properties.value = p.properties
  Object.assign(form, { contactId: '', propertyId: '', startsAt: '', durationMin: 30, title: '', notes: '', source: 'manual' })
  showModal.value = true
}

async function save() {
  saving.value = true
  errorMsg.value = ''
  try {
    const body = {
      ...form,
      propertyId: form.propertyId || null,
      startsAt: new Date(form.startsAt).toISOString(),
    }
    await api.post('/api/appointments', body)
    toast.value = 'Cita creada'
    showModal.value = false
    await load()
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  } finally {
    saving.value = false
  }
}

async function setStatus(c: any, status: string) {
  await api.patch(`/api/appointments/${c.id}`, { status })
  toast.value = `Cita ${statusLabel(status).toLowerCase()}`
  await load()
}

async function remove(c: any) {
  if (!confirm('¿Eliminar esta cita?')) return
  await api.del(`/api/appointments/${c.id}`)
  toast.value = 'Cita eliminada'
  await load()
}

onMounted(() => { load(); setTimeout(() => { toast.value = '' }, 3000) })

let debounceTimer: ReturnType<typeof setTimeout> | null = null
watch(statusFilter, () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => load(), 200)
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <select v-model="statusFilter"
        class="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500">
        <option value="">Todas las citas</option>
        <option value="pendiente">Pendientes</option>
        <option value="confirmada">Confirmadas</option>
        <option value="completada">Completadas</option>
        <option value="cancelada">Canceladas</option>
      </select>
      <button class="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700" @click="openNew">
        + Nueva cita
      </button>
    </div>

    <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>

    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div v-if="loading" class="p-10 text-center text-sm text-slate-500">Cargando citas…</div>
      <EmptyState v-else-if="!citas.length" title="No hay citas"
        description="Las visitas que agenda el agente de voz aparecerán aquí automáticamente."
        action-label="Crear cita" @action="openNew" />
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th class="px-4 py-3 font-semibold">Fecha y hora</th>
              <th class="px-4 py-3 font-semibold">Cliente</th>
              <th class="px-4 py-3 font-semibold">Propiedad</th>
              <th class="px-4 py-3 font-semibold">Origen</th>
              <th class="px-4 py-3 font-semibold">Estado</th>
              <th class="px-4 py-3 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="c in citas" :key="c.id" class="hover:bg-slate-50/60">
              <td class="px-4 py-3">
                <p class="font-medium text-slate-900">{{ formatDate(c.startsAt) }}</p>
                <p class="text-xs text-slate-500">{{ c.durationMin }} min · {{ c.title }}</p>
              </td>
              <td class="px-4 py-3">
                <p class="text-slate-900">{{ c.contactName }}</p>
                <p v-if="c.contactPhone" class="text-xs text-slate-500">{{ c.contactPhone }}</p>
              </td>
              <td class="px-4 py-3 text-slate-600">{{ c.propertyTitle ?? '—' }}</td>
              <td class="px-4 py-3 text-slate-600">{{ statusLabel(c.source) }}</td>
              <td class="px-4 py-3"><UiBadge :status="c.status" /></td>
              <td class="px-4 py-3">
                <div class="flex justify-end gap-1">
                  <button v-if="c.status === 'pendiente'" class="rounded-lg px-2 py-1 text-xs font-medium text-emerald-600 hover:bg-emerald-50" @click="setStatus(c, 'confirmada')">Confirmar</button>
                  <button v-if="['pendiente', 'confirmada'].includes(c.status)" class="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100" @click="setStatus(c, 'completada')">Completar</button>
                  <button v-if="!['cancelada', 'completada'].includes(c.status)" class="rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50" @click="setStatus(c, 'cancelada')">Cancelar</button>
                  <button class="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100" @click="remove(c)">Eliminar</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <UiModal :open="showModal" title="Nueva cita" @close="showModal = false">
      <form class="space-y-4" @submit.prevent="save">
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Cliente *</label>
          <select v-model="form.contactId" required class="input-base">
            <option value="" disabled>Selecciona un contacto…</option>
            <option v-for="c in contacts" :key="c.id" :value="c.id">{{ c.name }} {{ c.phone ? `· ${c.phone}` : '' }}</option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Propiedad</label>
          <select v-model="form.propertyId" class="input-base">
            <option value="">Sin propiedad</option>
            <option v-for="p in properties" :key="p.id" :value="p.id">{{ p.title }}</option>
          </select>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Fecha y hora *</label>
            <input v-model="form.startsAt" type="datetime-local" required class="input-base" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Duración (min)</label>
            <input v-model.number="form.durationMin" type="number" min="10" class="input-base" />
          </div>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Título</label>
          <input v-model="form.title" class="input-base" placeholder="Visita a propiedad" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Notas</label>
          <textarea v-model="form.notes" rows="2" class="input-base"></textarea>
        </div>
        <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>
        <div class="flex justify-end gap-3 pt-2">
          <button type="button" class="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50" @click="showModal = false">Cancelar</button>
          <button type="submit" :disabled="saving" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
            {{ saving ? 'Guardando…' : 'Guardar cita' }}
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
