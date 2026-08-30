<script setup lang="ts">
useHead({ title: 'Crear cuenta — ReceptIA' })

const { state, load } = useAuth()
const route = useRoute()
const form = reactive({ name: '', agencyName: '', email: '', phone: '', password: '' })
const errorMsg = ref('')
const loading = ref(false)

async function submit() {
  errorMsg.value = ''
  loading.value = true
  try {
    await $fetch('/api/auth/register', { method: 'POST', body: form })
    await load()
    await navigateTo('/app')
  } catch (e: any) {
    errorMsg.value = e?.response?._data?.statusMessage ?? 'No se pudo crear la cuenta.'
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
        <h1 class="text-2xl font-bold text-slate-900">Crea tu cuenta gratis</h1>
        <p class="mt-1 text-sm text-slate-500">Tu agente de voz estará listo en 2 minutos.</p>

        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700">Tu nombre</label>
              <input v-model="form.name" required
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder="María López" />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700">Inmobiliaria</label>
              <input v-model="form.agencyName" required
                class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder="Inmobiliaria El Nogal" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Correo electrónico</label>
            <input v-model="form.email" type="email" required autocomplete="email"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              placeholder="tu@inmobiliaria.co" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Teléfono (opcional)</label>
            <input v-model="form.phone" type="tel"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              placeholder="+57 300 000 0000" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">Contraseña</label>
            <input v-model="form.password" type="password" required minlength="8" autocomplete="new-password"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              placeholder="Mínimo 8 caracteres" />
          </div>

          <p v-if="errorMsg" class="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{{ errorMsg }}</p>

          <button type="submit" :disabled="loading"
            class="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
            {{ loading ? 'Creando cuenta…' : 'Crear mi cuenta gratis' }}
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-slate-500">
          ¿Ya tienes cuenta?
          <NuxtLink to="/login" class="font-medium text-emerald-600 hover:text-emerald-700">Inicia sesión</NuxtLink>
        </p>
      </div>
    </div>
  </div>
</template>
