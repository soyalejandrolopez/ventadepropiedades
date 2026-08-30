<script setup lang="ts">
definePageMeta({ middleware: 'auth', layout: 'app' })
import { formatDate, durationHuman, statusLabel } from '~/utils/format'

const api = useApi()
const { state } = useAuth()
const data = ref<any>(null)
const firstName = computed(() => state.value.user?.name?.split(' ')[0] ?? '')
const isEmpty = computed(() => !data.value || (data.value.stats.contacts === 0 && data.value.stats.propiedades === 0))

onMounted(async () => {
  data.value = await api.get('/api/stats')
})

const stats = computed(() => [
  { label: 'Contactos', value: data.value?.stats.contacts ?? 0, icon: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z', chip: 'bg-sky-100 text-sky-600' },
  { label: 'Citas próximas', value: data.value?.stats.citasPendientes ?? 0, icon: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5', chip: 'bg-violet-100 text-violet-600' },
  { label: 'Propiedades disponibles', value: data.value?.stats.disponibles ?? 0, icon: 'M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75', chip: 'bg-emerald-100 text-emerald-600' },
  { label: 'Nuevos leads', value: data.value?.stats.nuevos ?? 0, icon: 'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z', chip: 'bg-amber-100 text-amber-600' },
  { label: 'Propiedades publicadas', value: data.value?.stats.propiedades ?? 0, icon: 'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z', chip: 'bg-slate-200 text-slate-600' },
  { label: 'Llamadas atendidas', value: data.value?.stats.llamadas ?? 0, icon: 'M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z', chip: 'bg-rose-100 text-rose-600' },
])
</script>

<template>
  <div class="space-y-6">
    <!-- ══ Bienvenida + acciones rápidas ══ -->
    <section class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 p-6 text-white shadow-lg shadow-emerald-600/20 sm:p-8">
      <div class="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div class="absolute right-24 -bottom-10 h-32 w-32 rounded-full bg-white/10 blur-xl" />
      <div class="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-sm font-medium text-emerald-100">Panel de control</p>
          <h2 class="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Hola, {{ firstName }} 👋</h2>
          <p class="mt-2 max-w-md text-sm text-emerald-50">
            Tu recepcionista IA está lista para contestar llamadas, agendar citas y capturar cada cliente.
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <NuxtLink to="/app/propiedades" class="inline-flex items-center gap-2 rounded-xl bg-white/95 px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-white">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
            Nueva propiedad
          </NuxtLink>
          <NuxtLink to="/app/contactos" class="inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/30">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM3 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 019.374 21c-2.331 0-4.512-.645-6.374-1.766z" /></svg>
            Nuevo contacto
          </NuxtLink>
          <NuxtLink to="/app/voz" class="inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/30">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" /></svg>
            Probar agente
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- ══ Guía de inicio (cuando no hay datos) ══ -->
    <section v-if="isEmpty" class="rounded-3xl border border-dashed border-emerald-300 bg-emerald-50/50 p-6">
      <h3 class="text-sm font-semibold text-emerald-800">🚀 Pon en marcha tu recepcionista IA en 3 pasos</h3>
      <div class="mt-4 grid gap-4 sm:grid-cols-3">
        <NuxtLink to="/app/propiedades" class="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:ring-emerald-400">
          <span class="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">1</span>
          <p class="mt-3 font-semibold text-slate-900">Publica tus propiedades</p>
          <p class="mt-1 text-xs text-slate-500">El agente las ofrecerá en cada llamada.</p>
        </NuxtLink>
        <NuxtLink to="/app/voz" class="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:ring-emerald-400">
          <span class="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">2</span>
          <p class="mt-3 font-semibold text-slate-900">Conecta tu número</p>
          <p class="mt-1 text-xs text-slate-500">Asocia tu teléfono con Vapi y activa el agente.</p>
        </NuxtLink>
        <NuxtLink to="/app/voz" class="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:ring-emerald-400">
          <span class="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">3</span>
          <p class="mt-3 font-semibold text-slate-900">Prueba a tu agente</p>
          <p class="mt-1 text-xs text-slate-500">Conversa con él desde el chat del panel.</p>
        </NuxtLink>
      </div>
    </section>

    <!-- ══ Métricas ══ -->
    <section class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      <div v-for="s in stats" :key="s.label"
        class="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div class="flex items-center justify-between">
          <span class="flex h-9 w-9 items-center justify-center rounded-xl" :class="s.chip">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" :d="s.icon" /></svg>
          </span>
        </div>
        <p class="mt-3 text-2xl font-bold tracking-tight text-slate-900">{{ s.value }}</p>
        <p class="mt-0.5 text-xs font-medium text-slate-500">{{ s.label }}</p>
      </div>
    </section>

    <!-- ══ Citas y llamadas ══ -->
    <section class="grid gap-6 lg:grid-cols-2">
      <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 class="flex items-center gap-2 text-base font-semibold text-slate-900">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
            </span>
            Próximas citas
          </h3>
          <NuxtLink to="/app/citas" class="text-sm font-semibold text-emerald-600 hover:text-emerald-700">Ver todas →</NuxtLink>
        </div>
        <div v-if="!data?.upcoming?.length" class="px-6 py-10 text-center">
          <p class="text-sm text-slate-400">Aún no hay citas.</p>
          <p class="mt-1 text-xs text-slate-400">El agente de voz las agendará automáticamente.</p>
        </div>
        <ul v-else class="divide-y divide-slate-100">
          <li v-for="c in data.upcoming" :key="c.id" class="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-slate-50/60">
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-slate-900">{{ c.contactName }}</p>
              <p class="truncate text-xs text-slate-500">{{ c.propertyTitle ?? 'Sin propiedad' }} · {{ statusLabel(c.source) }}</p>
            </div>
            <div class="flex shrink-0 items-center gap-3">
              <span class="text-xs text-slate-500">{{ formatDate(c.startsAt) }}</span>
              <UiBadge :status="c.status" />
            </div>
          </li>
        </ul>
      </div>

      <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 class="flex items-center gap-2 text-base font-semibold text-slate-900">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>
            </span>
            Llamadas recientes
          </h3>
          <NuxtLink to="/app/llamadas" class="text-sm font-semibold text-emerald-600 hover:text-emerald-700">Ver todas →</NuxtLink>
        </div>
        <div v-if="!data?.recentCalls?.length" class="px-6 py-10 text-center">
          <p class="text-sm text-slate-400">Sin llamadas todavía.</p>
          <p class="mt-1 text-xs text-slate-400">Cuando conectes tu número con Vapi, aquí verás el historial.</p>
        </div>
        <ul v-else class="divide-y divide-slate-100">
          <li v-for="(c, i) in data.recentCalls" :key="i" class="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-slate-50/60">
            <div class="flex min-w-0 items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                :class="c.direction === 'outbound' ? 'bg-sky-100 text-sky-600' : 'bg-emerald-100 text-emerald-600'">
                {{ c.direction === 'outbound' ? '→' : '←' }}
              </span>
              <div class="min-w-0">
                <p class="truncate text-sm font-semibold text-slate-900">{{ c.phone_number ?? 'Desconocido' }}</p>
                <p class="text-xs text-slate-500">{{ statusLabel(c.direction) }} · {{ durationHuman(c.duration_sec) }}</p>
              </div>
            </div>
            <span class="shrink-0 text-xs text-slate-500">{{ formatDate(c.started_at ?? c.created_at) }}</span>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>
