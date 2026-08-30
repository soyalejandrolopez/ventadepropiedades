<script setup lang="ts">
import { statusColor, statusLabel } from '~/utils/format'
const props = defineProps<{ status?: string | null; label?: string }>()
const cls = computed(() => statusColor(props.status))
const text = computed(() => props.label ?? statusLabel(props.status))
</script>

<template>
  <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" :class="cls">{{ text }}</span>
</template>
