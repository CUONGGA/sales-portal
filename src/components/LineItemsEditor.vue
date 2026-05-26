<template>
  <div class="space-y-3">
    <div class="flex justify-between items-center">
      <h3 class="text-sm font-medium text-gray-700">Chi tiết sản phẩm</h3>
      <Button size="sm" @click="addLine">+ Thêm dòng</Button>
    </div>
    <div class="overflow-x-auto rounded-md border border-gray-200 bg-white">
      <table class="min-w-full text-sm">
        <thead class="border-b bg-gray-100/80 text-gray-700">
          <tr>
            <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide">Sản phẩm</th>
            <th class="w-24 px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide">SL</th>
            <th class="w-36 px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide">Đơn giá</th>
            <th class="w-36 px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide">Thành tiền</th>
            <th class="w-10"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(line, i) in modelValue" :key="i" class="border-b last:border-b-0">
            <td class="px-3 py-2">
              <select
                v-model="line.item_code"
                class="h-8 w-full rounded border border-gray-300 bg-white px-2 text-sm focus:border-gray-500 focus:outline-none"
                @change="onItemChange(line)"
              >
                <option value="">— Chọn —</option>
                <option v-for="it in items" :key="it.name" :value="it.item_code">
                  {{ it.item_code }} — {{ it.item_name }}
                </option>
              </select>
            </td>
            <td class="px-3 py-2">
              <input
                v-model.number="line.qty"
                type="number"
                min="1"
                class="h-8 w-full rounded border border-gray-300 px-2 text-right text-sm focus:border-gray-500 focus:outline-none"
              />
            </td>
            <td class="px-3 py-2">
              <input
                v-model.number="line.rate"
                type="number"
                min="0"
                class="h-8 w-full rounded border border-gray-300 px-2 text-right text-sm focus:border-gray-500 focus:outline-none"
              />
            </td>
            <td class="px-3 py-2 text-right text-sm font-medium text-gray-700">
              {{ formatMoney(line.qty * line.rate) }}
            </td>
            <td class="px-3 py-2 text-center">
              <button
                type="button"
                class="inline-flex h-7 w-7 items-center justify-center rounded text-red-500 hover:bg-red-50"
                @click="removeLine(i)"
              >
                ✕
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="text-right text-sm font-semibold text-gray-800">
      Tổng: {{ formatMoney(grandTotal) }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Button } from 'frappe-ui'
import { frappeCall } from '@/lib/frappe'
import { formatMoney } from '@/lib/format'

export type LineItem = { item_code: string; qty: number; rate: number }

const props = defineProps<{ modelValue: LineItem[] }>()
const emit = defineEmits<{ 'update:modelValue': [LineItem[]] }>()

const items = ref<{ name: string; item_code: string; item_name: string; standard_rate: number }[]>([])

const grandTotal = computed(() =>
  props.modelValue.reduce((sum, row) => sum + (row.qty || 0) * (row.rate || 0), 0)
)

onMounted(async () => {
  items.value = await frappeCall({
    url: '/api/resource/Item',
    params: {
      fields: JSON.stringify(['name', 'item_code', 'item_name', 'standard_rate']),
      filters: JSON.stringify([['disabled', '=', 0]]),
      limit_page_length: 200,
    },
  })
})

function addLine() {
  emit('update:modelValue', [...props.modelValue, { item_code: '', qty: 1, rate: 0 }])
}

function removeLine(index: number) {
  const next = [...props.modelValue]
  next.splice(index, 1)
  emit('update:modelValue', next)
}

function onItemChange(line: LineItem) {
  const item = items.value.find((it) => it.item_code === line.item_code)
  if (item?.standard_rate) line.rate = item.standard_rate
}
</script>
