<template>
  <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="relative w-full sm:max-w-md">
      <IconSearch class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        :value="modelValue"
        type="search"
        class="h-9 w-full rounded-md border border-gray-300 bg-white pl-9 pr-8 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-400"
        :placeholder="placeholder"
        @input="onInput"
      />
      <button
        v-if="modelValue"
        type="button"
        class="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-600"
        aria-label="Xóa tìm kiếm"
        @click="clear"
      >
        <IconX class="h-4 w-4" />
      </button>
    </div>
    <div v-if="$slots.action" class="flex shrink-0 justify-end">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
import IconSearch from '~icons/lucide/search'
import IconX from '~icons/lucide/x'

defineProps<{
  modelValue: string
  placeholder?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}

function clear() {
  emit('update:modelValue', '')
}
</script>
