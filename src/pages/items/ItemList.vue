<template>
  <AppLayout>
    <ListSearchBar v-model="searchQuery" placeholder="Tìm mã, tên, nhóm sản phẩm...">
      <template v-if="can('Item', 'create')" #action>
        <Button variant="solid" @click="$router.push('/items/new')">Thêm sản phẩm</Button>
      </template>
    </ListSearchBar>
    <div class="rounded-lg border bg-white overflow-hidden">
      <div v-if="items.loading" class="p-8 text-center text-gray-500">Đang tải...</div>
      <table v-else class="min-w-full text-sm">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="px-4 py-3 text-left font-medium text-gray-600 w-14">Ảnh</th>
            <th class="px-4 py-3 text-left font-medium text-gray-600">Mã</th>
            <th class="px-4 py-3 text-left font-medium text-gray-600">Tên</th>
            <th class="px-4 py-3 text-left font-medium text-gray-600">Nhóm</th>
            <th class="px-4 py-3 text-right font-medium text-gray-600">Giá bán</th>
            <th class="px-4 py-3 text-left font-medium text-gray-600">ĐVT</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in items.data"
            :key="row.name"
            class="border-b hover:bg-gray-50"
            :class="can('Item', 'write') ? 'cursor-pointer' : ''"
            @click="can('Item', 'write') && $router.push(`/items/${row.name}`)"
          >
            <td class="px-4 py-3">
              <div
                class="flex h-10 w-10 items-center justify-center overflow-hidden rounded border bg-gray-50"
              >
                <img
                  v-if="row.image"
                  :src="row.image"
                  :alt="row.item_name"
                  class="h-full w-full object-cover"
                />
                <span v-else class="text-[10px] text-gray-400">—</span>
              </div>
            </td>
            <td class="px-4 py-3 text-gray-500">{{ row.item_code }}</td>
            <td class="px-4 py-3 font-medium">{{ row.item_name }}</td>
            <td class="px-4 py-3">{{ row.item_group || '—' }}</td>
            <td class="px-4 py-3 text-right">{{ formatMoney(row.standard_rate) }}</td>
            <td class="px-4 py-3">{{ row.stock_uom }}</td>
          </tr>
          <tr v-if="!items.data?.length">
            <td colspan="6" class="px-4 py-8 text-center text-gray-500">
              {{ searchQuery.trim() ? 'Không tìm thấy sản phẩm phù hợp' : 'Chưa có sản phẩm' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { createListResource, Button } from 'frappe-ui'
import AppLayout from '@/components/AppLayout.vue'
import ListSearchBar from '@/components/ListSearchBar.vue'
import { useListSearch } from '@/composables/useListSearch'
import { usePermissions } from '@/composables/usePermissions'
import { formatMoney } from '@/lib/format'

const { can } = usePermissions()

const items = createListResource({
  doctype: 'Item',
  fields: ['name', 'item_code', 'item_name', 'item_group', 'standard_rate', 'stock_uom', 'disabled', 'image'],
  filters: { disabled: 0 },
  orderBy: 'modified desc',
  pageLength: 50,
  auto: true,
})

const { searchQuery } = useListSearch(
  items,
  { disabled: 0 },
  ['name', 'item_code', 'item_name', 'item_group'],
)
</script>
