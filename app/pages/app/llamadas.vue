<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'app' })
import { formatDate, durationHuman, statusLabel } from '~/utils/format'
import { apiErrorMessage } from '~/composables/useApi'

const api = useApi()
const calls = ref<any[]>([])
const loading = ref(true)
const errorMsg = ref('')
const directionFilter = ref('')
const expanded = ref<string | null>(null)

async function load() {
  loading.value = true
  try {
    const params: Record<string, any> = {}
    if (directionFilter.value) params.direction = directionFilter.value
    const res = await api.get('/api/voice/llamadas', params)
    calls.value = res.calls
  } catch (e) {
    errorMsg.value = apiErrorMessage(e)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-5">
    <div class="flex items-center justify-between">
      <div>
        <p class="text-sm text-slate-500">Llamadas registradas por el webhook de Vapi.</p>
      </div>
      <select v-model="directionFilter" class="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500" @change="load">
        <option value="">Entrantes y salientes</option>
        <option value="inbound">Solo entrantes</option>
        <option value="outbound">Solo salientes</option>
      </select>
    </div>

    <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>

    <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div v-if="loading" class="p-10 text-center text-sm text-slate-500">Cargando llamadas…</div>
      <EmptyState v-else-if="!calls.length" title="No hay llamadas registradas"
        description="Cuando conectes tu número en Vapi, cada llamada con su transcripción aparecerá aquí.">
        <template #icon>
          <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>
        </template>
      </EmptyState>
      <div v-else class="divide-y divide-slate-100">
        <div v-for="c in calls" :key="c.id" class="px-4 py-3 hover:bg-slate-50/60">
          <button class="flex w-full items-center justify-between gap-3 text-left" @click="expanded = expanded === c.id ? null : c.id">
            <div class="flex items-center gap-3">
              <span class="flex h-9 w-9 items-center justify-center rounded-full text-sm"
                :class="c.direction === 'outbound' ? 'bg-sky-100 text-sky-600' : 'bg-emerald-100 text-emerald-600'">
                {{ c.direction === 'outbound' ? '→' : '←' }}
              </span>
              <div>
                <p class="text-sm font-medium text-slate-900">{{ c.phoneNumber ?? 'Número desconocido' }}</p>
                <p class="text-xs text-slate-500">{{ statusLabel(c.direction) }} · {{ durationHuman(c.durationSec) }} · {{ c.status ?? '—' }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs text-slate-500">{{ formatDate(c.startedAt ?? c.createdAt) }}</span>
              <svg class="h-4 w-4 text-slate-400 transition" :class="expanded === c.id ? 'rotate-180' : ''" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg>
            </div>
          </button>
          <div v-if="expanded === c.id" class="mt-3 rounded-xl bg-slate-50 p-4">
            <p v-if="c.outcome" class="mb-2 text-sm text-slate-600"><span class="font-medium text-slate-900">Resultado:</span> {{ c.outcome }}</p>
            <p v-if="c.transcript" class="whitespace-pre-wrap text-sm text-slate-600">{{ c.transcript }}</p>
            <p v-else class="text-sm text-slate-400">Sin transcripción disponible.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
