<template>
  <router-link
    :to="to"
    class="rounded-lg border bg-white p-6 hover:border-gray-400 transition-colors block"
  >
    <h2 class="font-medium text-gray-900">{{ title }}</h2>
    <p class="mt-1 text-sm text-gray-500">{{ desc }}</p>
  </router-link>
</template>

<script setup lang="ts">
defineProps<{
  to: string
  title: string
  desc: string
}>()
</script>
