<script setup lang="ts">
const { state, ensure } = useAuth()
onMounted(() => { ensure(false) })
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <nav class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <NuxtLink to="/" class="flex items-center gap-2">
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>
          </span>
          <span class="text-lg font-bold tracking-tight text-slate-900">Recept<span class="text-emerald-600">IA</span></span>
        </NuxtLink>

        <div class="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <a href="/#funciones" class="hover:text-slate-900">Funciones</a>
          <a href="/#como-funciona" class="hover:text-slate-900">Cómo funciona</a>
          <NuxtLink to="/pricing" class="hover:text-slate-900">Precios</NuxtLink>
        </div>

        <div class="flex items-center gap-3">
          <template v-if="state.user">
            <NuxtLink to="/app" class="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
              Mi panel
            </NuxtLink>
          </template>
          <template v-else>
            <NuxtLink to="/login" class="text-sm font-medium text-slate-600 hover:text-slate-900">Iniciar sesión</NuxtLink>
            <NuxtLink to="/registro" class="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
              Empezar gratis
            </NuxtLink>
          </template>
        </div>
      </nav>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-slate-200 bg-slate-50">
      <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div class="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div class="flex items-center gap-2">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>
            </span>
            <span class="font-bold text-slate-900">Recept<span class="text-emerald-600">IA</span></span>
          </div>
          <p class="text-sm text-slate-500">Hecho en Colombia 🇨🇴 · Impulsado por Cloudflare Workers, D1 y Workers AI · Pagos con Wompi</p>
        </div>
      </div>
    </footer>
  </div>
</template>
