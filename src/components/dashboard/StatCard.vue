<template>
  <div
    class="rounded-lg border bg-white p-5"
    :class="accent ? 'border-orange-200 bg-orange-50/50' : ''"
  >
    <p class="text-sm text-gray-500">{{ label }}</p>
    <p class="mt-1 text-2xl font-semibold tracking-tight" :class="accent ? 'text-orange-800' : ''">
      {{ value }}
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  value: string
  accent?: boolean
}>()
</script>
