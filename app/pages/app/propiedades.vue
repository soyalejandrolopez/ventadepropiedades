<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'app' })
import { formatCOP, statusLabel } from '~/utils/format'
import { apiErrorMessage } from '~/composables/useApi'

const api = useApi()
const properties = ref<any[]>([])
const loading = ref(true)
const q = ref('')
const statusFilter = ref('')
const errorMsg = ref('')
const toast = ref('')

const showModal = ref(false)
const editing = ref<any | null>(null)
const form = reactive({
  title: '', type: 'venta', priceCop: 0, address: '', city: '', areaM2: null as number | null,
  bedrooms: null as number | null, bathrooms: null as number | null, parking: null as number | null,
  photos: '', status: 'disponible', description: '', featured: false,
})
const saving = ref(false)

async function load() {
  loading.value = true
  try {
    const params: Record<string, any> = {}
    if (q.value) params.q = q.value
    if (statusFilter.value) params.status = statusFilter.value
    const res = await api.get('/api/properties', params)
    properties.value = res.properties
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  } finally {
    loading.value = false
  }
}

function openNew() {
  editing.value = null
  Object.assign(form, {
    title: '', type: 'venta', priceCop: 0, address: '', city: '', areaM2: null,
    bedrooms: null, bathrooms: null, parking: null, photos: '', status: 'disponible', description: '', featured: false,
  })
  showModal.value = true
}

function openEdit(p: any) {
  editing.value = p
  Object.assign(form, {
    title: p.title, type: p.type, priceCop: p.price_cop, address: p.address ?? '', city: p.city ?? '',
    areaM2: p.area_m2, bedrooms: p.bedrooms, bathrooms: p.bathrooms, parking: p.parking,
    photos: (p.photos ?? []).join('\n'), status: p.status, description: p.description ?? '', featured: !!p.featured,
  })
  showModal.value = true
}

async function save() {
  saving.value = true
  errorMsg.value = ''
  const body = {
    ...form,
    photos: form.photos.split('\n').map((s: string) => s.trim()).filter(Boolean),
  }
  try {
    if (editing.value) {
      await api.patch(`/api/properties/${editing.value.id}`, body)
      toast.value = 'Propiedad actualizada'
    } else {
      await api.post('/api/properties', body)
      toast.value = 'Propiedad creada'
    }
    showModal.value = false
    await load()
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  } finally {
    saving.value = false
  }
}

async function remove(p: any) {
  if (!confirm(`¿Eliminar la propiedad "${p.title}"?`)) return
  await api.del(`/api/properties/${p.id}`)
  toast.value = 'Propiedad eliminada'
  await load()
}

async function toggleFeatured(p: any) {
  await api.patch(`/api/properties/${p.id}`, { featured: !p.featured })
  await load()
}

onMounted(() => { load(); setTimeout(() => { toast.value = '' }, 3000) })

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
        <input v-model="q" placeholder="Buscar por título o dirección…"
          class="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 sm:max-w-xs" />
        <select v-model="statusFilter"
          class="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500">
          <option value="">Todos los estados</option>
          <option value="disponible">Disponible</option>
          <option value="reservada">Reservada</option>
          <option value="vendida">Vendida</option>
          <option value="arrendada">Arrendada</option>
          <option value="inactiva">Inactiva</option>
        </select>
      </div>
      <button class="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700" @click="openNew">
        + Nueva propiedad
      </button>
    </div>

    <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>

    <div v-if="loading" class="p-10 text-center text-sm text-slate-500">Cargando propiedades…</div>
    <EmptyState v-else-if="!properties.length" title="No hay propiedades aún"
      description="Publica tu primer inmueble. El agente de voz lo ofrecerá automáticamente en las llamadas."
      action-label="Crear propiedad" @action="openNew" />

    <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="p in properties" :key="p.id" class="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
        <div class="relative h-44 bg-slate-100">
          <img v-if="p.photos?.length" :src="p.photos[0]" :alt="p.title" class="h-full w-full object-cover" />
          <div v-else class="flex h-full items-center justify-center text-slate-300">
            <svg class="h-10 w-10" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75" /></svg>
          </div>
          <div class="absolute left-3 top-3 flex gap-2">
            <UiBadge :status="p.status" />
            <span class="rounded-full bg-slate-900/70 px-2.5 py-0.5 text-xs font-medium text-white">{{ p.type === 'venta' ? 'Venta' : 'Arriendo' }}</span>
          </div>
          <button v-if="p.featured" class="absolute right-3 top-3 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-amber-900" title="Destacada">★</button>
        </div>
        <div class="p-4">
          <h3 class="truncate font-semibold text-slate-900">{{ p.title }}</h3>
          <p class="mt-0.5 text-sm text-slate-500">{{ p.city ?? 'Sin ciudad' }}{{ p.address ? ` · ${p.address}` : '' }}</p>
          <p class="mt-2 text-lg font-bold text-slate-900">{{ formatCOP(p.price_cop) }}</p>
          <p class="mt-1 text-xs text-slate-500">
            {{ p.area_m2 ? `${p.area_m2} m² · ` : '' }}{{ p.bedrooms ? `${p.bedrooms} alc. · ` : '' }}{{ p.bathrooms ? `${p.bathrooms} baños` : '' }}{{ !p.area_m2 && !p.bedrooms && !p.bathrooms ? 'Sin características' : '' }}
          </p>
          <div class="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <button class="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100" :title="p.featured ? 'Quitar destacada' : 'Destacar'" @click="toggleFeatured(p)">
              {{ p.featured ? 'Quitar ★' : 'Destacar' }}
            </button>
            <div class="flex gap-1">
              <button class="rounded-lg px-2 py-1 text-xs font-medium text-emerald-600 hover:bg-emerald-50" @click="openEdit(p)">Editar</button>
              <button class="rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50" @click="remove(p)">Eliminar</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <UiModal :open="showModal" :title="editing ? 'Editar propiedad' : 'Nueva propiedad'" @close="showModal = false">
      <form class="space-y-4" @submit.prevent="save">
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Título *</label>
          <input v-model="form.title" required class="input-base" placeholder="Apartamento en Chapinero Alto" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Tipo</label>
            <select v-model="form.type" class="input-base">
              <option value="venta">Venta</option>
              <option value="arriendo">Arriendo</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Precio (COP) *</label>
            <input v-model.number="form.priceCop" type="number" min="1" required class="input-base" placeholder="650000000" />
          </div>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Ciudad</label>
            <input v-model="form.city" class="input-base" placeholder="Bogotá" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Dirección</label>
            <input v-model="form.address" class="input-base" placeholder="Cra 7 # 64-30" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Área m²</label>
            <input v-model.number="form.areaM2" type="number" class="input-base" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Alcobas</label>
            <input v-model.number="form.bedrooms" type="number" class="input-base" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Baños</label>
            <input v-model.number="form.bathrooms" type="number" class="input-base" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Parqueo</label>
            <input v-model.number="form.parking" type="number" class="input-base" />
          </div>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Fotos (URLs, una por línea)</label>
          <textarea v-model="form.photos" rows="2" class="input-base" placeholder="https://…"></textarea>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Estado</label>
            <select v-model="form.status" class="input-base">
              <option value="disponible">Disponible</option>
              <option value="reservada">Reservada</option>
              <option value="vendida">Vendida</option>
              <option value="arrendada">Arrendada</option>
              <option value="inactiva">Inactiva</option>
            </select>
          </div>
          <div class="flex items-end pb-2">
            <label class="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input v-model="form.featured" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
              Destacada en llamadas
            </label>
          </div>
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">Descripción</label>
          <textarea v-model="form.description" rows="3" class="input-base" placeholder="Detalles del inmueble…"></textarea>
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
