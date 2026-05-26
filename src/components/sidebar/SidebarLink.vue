<template>
  <router-link
    :to="to"
    class="sidebar-link group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors"
    :class="isActive ? 'sidebar-link--active' : 'text-gray-700 hover:bg-gray-200/70'"
  >
    <component
      :is="icon"
      class="h-4 w-4 shrink-0"
      :class="isActive ? 'text-gray-900' : 'text-gray-500 group-hover:text-gray-700'"
    />
    <span :class="isActive ? 'font-medium text-gray-900' : ''">{{ label }}</span>
  </router-link>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { Component } from 'vue'

const props = defineProps<{
  to: string
  label: string
  icon: Component
  activePrefix?: string
}>()

const route = useRoute()

const isActive = computed(() => {
  const prefix = props.activePrefix || props.to
  if (prefix === '/') return route.path === '/'
  return route.path === prefix || route.path.startsWith(prefix + '/')
})
</script>

<style scoped>
.sidebar-link--active {
  background-color: #e2e8f0;
  color: #111827;
}
</style>
