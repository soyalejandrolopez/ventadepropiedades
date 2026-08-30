<script setup lang="ts">
defineProps<{ label: string; value: number | string; icon?: string; accent?: boolean }>()
</script>

<template>
  <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" :class="{ 'ring-2 ring-emerald-500/30 border-emerald-300': accent }">
    <div class="flex items-center justify-between">
      <p class="text-sm font-medium text-slate-500">{{ label }}</p>
      <span class="text-lg">{{ icon }}</span>
    </div>
    <p class="mt-1 text-2xl font-bold tracking-tight text-slate-900">{{ value }}</p>
  </div>
</template>
