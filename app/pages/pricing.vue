<script setup lang="ts">
useHead({ title: 'Precios — ReceptIA' })

const { data: plans, error } = await useFetch<{ plans: any[] }>('/api/billing/plans')
</script>

<template>
  <div class="bg-slate-50 py-20">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Planes simples, en pesos colombianos</h1>
        <p class="mt-4 text-lg text-slate-600">Paga con tarjeta vía Wompi, en COP. Sin permanencia, cancela cuando quieras.</p>
      </div>

      <div v-if="error" class="mt-10 text-center text-slate-500">No se pudieron cargar los planes.</div>

      <div class="mt-14 grid gap-6 lg:grid-cols-3">
        <div v-for="plan in plans?.plans ?? []" :key="plan.id"
          class="relative flex flex-col rounded-2xl border bg-white p-8 shadow-sm"
          :class="plan.highlight ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-slate-200'">
          <div v-if="plan.highlight" class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-semibold text-white">
            Más popular
          </div>
          <h2 class="text-lg font-semibold text-slate-900">{{ plan.name }}</h2>
          <p class="mt-1 text-sm text-slate-500">{{ plan.tagline }}</p>
          <div class="mt-6 flex items-baseline gap-1">
            <span class="text-4xl font-extrabold tracking-tight text-slate-900">{{ new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(plan.priceCop) }}</span>
            <span class="text-sm text-slate-500">/mes</span>
          </div>
          <ul class="mt-8 flex-1 space-y-3 text-sm text-slate-600">
            <li v-for="f in plan.features" :key="f" class="flex items-start gap-2">
              <svg class="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
              {{ f }}
            </li>
          </ul>
          <NuxtLink :to="`/registro?plan=${plan.id}`"
            class="mt-8 inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold transition"
            :class="plan.highlight ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'border border-slate-300 text-slate-700 hover:bg-slate-50'">
            Empezar con {{ plan.name }}
          </NuxtLink>
        </div>
      </div>

      <p class="mt-10 text-center text-sm text-slate-500">
        ¿Necesitas algo a la medida? Escríbenos: <a href="mailto:hola@receptia.co" class="font-medium text-emerald-600">hola@receptia.co</a>
      </p>
    </div>
  </div>
</template>
