<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'app' })
import { formatDate, statusLabel } from '~/utils/format'
import { apiErrorMessage } from '~/composables/useApi'

const api = useApi()
const contacts = ref<any[]>([])
const properties = ref<any[]>([])
const loading = ref(true)
const q = ref('')
const statusFilter = ref('')
const errorMsg = ref('')
const toast = ref('')

const showModal = ref(false)
const editing = ref<any | null>(null)
const form = reactive({ name: '', phone: '', email: '', interest: '', status: 'nuevo', propertyId: '', notes: '' })
const saving = ref(false)

async function load() {
  loading.value = true
  try {
    const params: Record<string, any> = {}
    if (q.value) params.q = q.value
    if (statusFilter.value) params.status = statusFilter.value
    const res = await api.get('/api/contacts', params)
    contacts.value = res.contacts
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  } finally {
    loading.value = false
  }
}

async function loadProperties() {
  try {
    const res = await api.get('/api/properties', {})
    properties.value = res.properties
  } catch { /* noop */ }
}

function openNew() {
  editing.value = null
  Object.assign(form, { name: '', phone: '', email: '', interest: '', status: 'nuevo', propertyId: '', notes: '' })
  showModal.value = true
}

function openEdit(c: any) {
  editing.value = c
  Object.assign(form, {
    name: c.name, phone: c.phone ?? '', email: c.email ?? '', interest: c.interest ?? '',
    status: c.status, propertyId: c.propertyId ?? '', notes: c.notes ?? '',
  })
  showModal.value = true
}

async function save() {
  saving.value = true
  errorMsg.value = ''
  try {
    if (editing.value) {
      await api.patch(`/api/contacts/${editing.value.id}`, { ...form, propertyId: form.propertyId || null })
      toast.value = 'Contacto actualizado'
    } else {
      await api.post('/api/contacts', { ...form, propertyId: form.propertyId || null })
      toast.value = 'Contacto creado'
    }
    showModal.value = false
    await load()
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  } finally {
    saving.value = false
  }
}

async function remove(c: any) {
  if (!confirm(`¿Eliminar el contacto "${c.name}"?`)) return
  await api.del(`/api/contacts/${c.id}`)
  toast.value = 'Contacto eliminado'
  await load()
}

onMounted(async () => {
  await Promise.all([load(), loadProperties()])
  setTimeout(() => { toast.value = '' }, 3000)
})

let debounceTimer: ReturnType<typeof setTimeout> | null = null
watch([q, statusFilter], () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => load(), 300)
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-1 flex-col gap-3 sm:flex-row">
        <input v-model="q" placeholder="Buscar por nombre, teléfono o correo…"
          class="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 sm:max-w-xs" />
        <select v-model="statusFilter"
          class="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500">
          <option value="">Todos los estados</option>
          <option value="nuevo">Nuevo</option>
          <option value="contactado">Contactado</option>
          <option value="cita">Cita agendada</option>
          <option value="cliente">Cliente</option>
          <option value="perdido">Perdido</option>
        </select>
      </div>
      <button class="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700" @click="openNew">
        + Nuevo contacto
      </button>
    </div>

    <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>

    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div v-if="loading" class="p-10 text-center text-sm text-slate-500">Cargando contactos…</div>
      <EmptyState v-else-if="!contacts.length" title="No hay contactos aún"
        description="Crea tu primer contacto o espera a que el agente de voz capture las llamadas entrantes."
        action-label="Crear contacto" @action="openNew" />
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th class="px-4 py-3 font-semibold">Nombre</th>
              <th class="px-4 py-3 font-semibold">Teléfono</th>
              <th class="px-4 py-3 font-semibold">Interés</th>
              <th class="px-4 py-3 font-semibold">Origen</th>
              <th class="px-4 py-3 font-semibold">Estado</th>
              <th class="px-4 py-3 font-semibold">Creado</th>
              <th class="px-4 py-3 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="c in contacts" :key="c.id" class="hover:bg-slate-50/60">
              <td class="px-4 py-3">
                <p class="font-medium text-slate-900">{{ c.name }}</p>
                <p v-if="c.propertyTitle" class="text-xs text-slate-500">{{ c.propertyTitle }}</p>
              </td>
              <td class="px-4 py-3 text-slate-600">{{ c.phone ?? '—' }}</td>
              <td class="px-4 py-3 text-slate-600">{{ c.interest ? statusLabel(c.interest) : '—' }}</td>
              <td class="px-4 py-3 text-slate-600">{{ statusLabel(c.source) }}</td>
              <td class="px-4 py-3"><UiBadge :status="c.status" /></td>
              <td class="px-4 py-3 text-slate-500">{{ formatDate(c.createdAt) }}</td>
              <td class="px-4 py-3">
                <div class="flex justify-end gap-2">
                  <button class="rounded-lg px-2 py-1 text-xs font-medium text-emerald-600 hover:bg-emerald-50" @click="openEdit(c)">Editar</button>
                  <button class="rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50" @click="remove(c)">Eliminar</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <UiModal :open="showModal" :title="editing ? 'Editar contacto' : 'Nuevo contacto'" @close="showModal = false">
      <form class="space-y-4" @submit.prevent="save">
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Nombre *</label>
          <input v-model="form.name" required class="input-base" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Teléfono</label>
            <input v-model="form.phone" class="input-base" placeholder="+57 300 000 0000" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Correo</label>
            <input v-model="form.email" type="email" class="input-base" />
          </div>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Interés</label>
            <select v-model="form.interest" class="input-base">
              <option value="">Sin definir</option>
              <option value="comprar">Comprar</option>
              <option value="arrendar">Arrendar</option>
              <option value="vender">Vender</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Estado</label>
            <select v-model="form.status" class="input-base">
              <option value="nuevo">Nuevo</option>
              <option value="contactado">Contactado</option>
              <option value="cita">Cita agendada</option>
              <option value="cliente">Cliente</option>
              <option value="perdido">Perdido</option>
            </select>
          </div>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Propiedad de interés</label>
          <select v-model="form.propertyId" class="input-base">
            <option value="">Sin propiedad</option>
            <option v-for="p in properties" :key="p.id" :value="p.id">{{ p.title }}</option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Notas</label>
          <textarea v-model="form.notes" rows="3" class="input-base" placeholder="Contexto de la conversación…"></textarea>
        </div>
        <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>
        <div class="flex justify-end gap-3 pt-2">
          <button type="button" class="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50" @click="showModal = false">Cancelar</button>
          <button type="submit" :disabled="saving" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
            {{ saving ? 'Guardando…' : 'Guardar' }}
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
