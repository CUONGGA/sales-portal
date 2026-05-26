<template>
  <div class="flex h-screen overflow-hidden bg-gray-50">
    <AppSidebar />

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="flex h-12 shrink-0 items-center border-b border-gray-200 bg-white px-5"
      >
        <h1 class="text-[15px] font-semibold text-gray-900">{{ pageTitle }}</h1>
      </header>

      <main class="desk-scrollbar flex-1 overflow-y-auto p-5 md:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from '@/components/sidebar/AppSidebar.vue'

const route = useRoute()
const pageTitle = computed(() => (route.meta.title as string) || 'Tổng quan')
</script>
