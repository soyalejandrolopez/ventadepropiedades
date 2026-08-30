<script setup lang="ts">
import { statusLabel } from '~/utils/format'

const { state, ensure, logout } = useAuth()
const route = useRoute()
const sidebarOpen = ref(false)

onMounted(async () => {
  await ensure(true)
})

const nav = [
  { to: '/app', label: 'Dashboard', icon: 'M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z' },
  { to: '/app/contactos', label: 'Contactos', icon: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z' },
  { to: '/app/propiedades', label: 'Propiedades', icon: 'M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75' },
  { to: '/app/citas', label: 'Citas', icon: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5' },
  { to: '/app/voz', label: 'Agente de voz', icon: 'M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z' },
  { to: '/app/llamadas', label: 'Llamadas', icon: 'M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 002.25-2.25V6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 6.75v10.5a2.25 2.25 0 002.25 2.25zm.75-12h9v9h-9v-9z' },
  { to: '/app/facturacion', label: 'Facturación', icon: 'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z' },
]

const isActive = (to: string) => route.path === to || route.path.startsWith(to + '/')

watch(() => route.fullPath, () => { sidebarOpen.value = false })
</script>

<template>
  <div class="min-h-screen bg-slate-100/70">
    <!-- ══ Sidebar (escritorio: fija) ══ -->
    <aside class="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
      <NuxtLink to="/" class="flex h-16 items-center gap-2 border-b border-slate-100 px-6">
        <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>
        </span>
        <span class="text-lg font-bold tracking-tight text-slate-900">Recept<span class="text-emerald-600">IA</span></span>
      </NuxtLink>

      <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <NuxtLink v-for="item in nav" :key="item.to" :to="item.to"
          class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition"
          :class="isActive(item.to) ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" :d="item.icon" /></svg>
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="border-t border-slate-100 p-4">
        <p class="truncate text-sm font-semibold text-slate-900">{{ state.user?.agencyName }}</p>
        <p class="truncate text-xs text-slate-500">{{ state.user?.email }}</p>
        <button class="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50" @click="logout()">
          Cerrar sesión
        </button>
      </div>
    </aside>

    <!-- ══ Drawer móvil (hamburguesa) ══ -->
    <Teleport to="body">
      <Transition name="drawer">
        <div v-if="sidebarOpen" class="fixed inset-0 z-50 lg:hidden">
          <div class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" @click="sidebarOpen = false" />
          <aside class="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl">
            <div class="flex h-16 items-center justify-between border-b border-slate-100 px-5">
              <span class="flex items-center gap-2">
                <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>
                </span>
                <span class="text-lg font-bold tracking-tight text-slate-900">Recept<span class="text-emerald-600">IA</span></span>
              </span>
              <button class="rounded-lg p-2 text-slate-400 hover:bg-slate-100" @click="sidebarOpen = false" aria-label="Cerrar menú">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              <NuxtLink v-for="item in nav" :key="item.to" :to="item.to" @click="sidebarOpen = false"
                class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition"
                :class="isActive(item.to) ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" :d="item.icon" /></svg>
                {{ item.label }}
              </NuxtLink>
            </nav>

            <div class="border-t border-slate-100 p-4">
              <p class="truncate text-sm font-semibold text-slate-900">{{ state.user?.agencyName }}</p>
              <p class="truncate text-xs text-slate-500">{{ state.user?.email }}</p>
              <button class="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50" @click="logout()">
                Cerrar sesión
              </button>
            </div>
          </aside>
        </div>
      </Transition>
    </Teleport>

    <!-- ══ Topbar móvil ══ -->
    <header class="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
      <button class="rounded-lg p-2 text-slate-600 hover:bg-slate-100" @click="sidebarOpen = true" aria-label="Abrir menú">
        <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>
      </button>
      <span class="font-bold text-slate-900">Recept<span class="text-emerald-600">IA</span></span>
      <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
        {{ state.user?.agencyName?.charAt(0) ?? 'R' }}
      </span>
    </header>

    <!-- ══ Contenido ══ -->
    <div class="lg:pl-64">
      <div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div class="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 class="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {{ state.user?.agencyName ?? 'Panel' }}
            </h1>
            <p class="text-sm text-slate-500">
              Plan {{ statusLabel(state.user?.plan) }}
              <span v-if="state.user?.plan !== 'free'" class="ml-1 text-emerald-600">· activo</span>
            </p>
          </div>
        </div>
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.drawer-enter-active, .drawer-leave-active { transition: opacity .2s ease; }
.drawer-enter-active > aside, .drawer-leave-active > aside { transition: transform .2s ease; }
.drawer-enter-from, .drawer-leave-to { opacity: 0; }
.drawer-enter-from > aside, .drawer-leave-to > aside { transform: translateX(-100%); }
</style>
