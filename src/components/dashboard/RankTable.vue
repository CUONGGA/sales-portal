<template>
  <section class="rounded-lg border bg-white overflow-hidden">
    <h2 class="px-4 py-3 font-medium border-b bg-gray-50">{{ title }}</h2>
    <table class="min-w-full text-sm">
      <tbody>
        <tr v-for="(row, i) in rows" :key="i" class="border-b last:border-0">
          <td class="px-4 py-3">
            <p class="font-medium">{{ row.name }}</p>
            <p v-if="row.sub" class="text-xs text-gray-500">{{ row.sub }}</p>
          </td>
          <td class="px-4 py-3 text-right font-medium whitespace-nowrap">{{ row.value }}</td>
        </tr>
        <tr v-if="!rows.length">
          <td colspan="2" class="px-4 py-8 text-center text-gray-500">{{ empty }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  empty: string
  rows: { name: string; sub?: string; value: string }[]
}>()
</script>
