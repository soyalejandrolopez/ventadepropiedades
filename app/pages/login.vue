<script setup lang="ts">
useHead({ title: 'Iniciar sesión — ReceptIA' })

const { state, load } = useAuth()
const route = useRoute()
const email = ref('')
const password = ref('')
const errorMsg = ref('')
const loading = ref(false)

async function submit() {
  errorMsg.value = ''
  loading.value = true
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { email: email.value, password: password.value } })
    await load()
    await navigateTo((route.query.redirect as string) || '/app')
  } catch (e: any) {
    errorMsg.value = e?.response?._data?.statusMessage ?? 'No se pudo iniciar sesión.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (state.value.user) navigateTo('/app')
})
</script>

<template>
  <div class="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-16">
    <div class="w-full max-w-md">
      <div class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 class="text-2xl font-bold text-slate-900">Bienvenido de nuevo</h1>
        <p class="mt-1 text-sm text-slate-500">Ingresa para gestionar tu agente de voz y tu CRM.</p>

        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Correo electrónico</label>
            <input v-model="email" type="email" required autocomplete="email"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              placeholder="tu@inmobiliaria.co" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Contraseña</label>
            <input v-model="password" type="password" required autocomplete="current-password"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              placeholder="••••••••" />
          </div>

          <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>

          <button type="submit" :disabled="loading"
            class="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
            {{ loading ? 'Entrando…' : 'Iniciar sesión' }}
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-slate-500">
          ¿No tienes cuenta?
          <NuxtLink :to="'/registro'" class="font-medium text-emerald-600 hover:text-emerald-700">Crea una gratis</NuxtLink>
        </p>
      </div>
    </div>
  </div>
</template>
