<template>
  <AppLayout>
    <ListSearchBar v-model="searchQuery" placeholder="Tìm mã đơn, khách hàng, trạng thái...">
      <template v-if="can('Sales Order', 'create')" #action>
        <Button variant="solid" @click="$router.push('/orders/new')">Tạo đơn</Button>
      </template>
    </ListSearchBar>
    <div class="rounded-lg border bg-white overflow-hidden">
      <div v-if="orders.loading" class="p-8 text-center text-gray-500">Đang tải...</div>
      <table v-else class="min-w-full text-sm">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="px-4 py-3 text-left">Mã đơn</th>
            <th class="px-4 py-3 text-left">Khách hàng</th>
            <th class="px-4 py-3 text-left">Ngày</th>
            <th class="px-4 py-3 text-left">Trạng thái</th>
            <th class="px-4 py-3 text-right">Tổng tiền</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in orders.data"
            :key="row.name"
            class="border-b hover:bg-gray-50 cursor-pointer"
            @click="$router.push(`/orders/${row.name}`)"
          >
            <td class="px-4 py-3">{{ row.name }}</td>
            <td class="px-4 py-3">{{ row.customer }}</td>
            <td class="px-4 py-3">{{ row.transaction_date }}</td>
            <td class="px-4 py-3">{{ row.status }}</td>
            <td class="px-4 py-3 text-right">{{ formatMoney(row.grand_total) }}</td>
          </tr>
          <tr v-if="!orders.data?.length">
            <td colspan="5" class="px-4 py-8 text-center text-gray-500">
              {{ searchQuery.trim() ? 'Không tìm thấy đơn hàng phù hợp' : 'Chưa có đơn hàng' }}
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

const orders = createListResource({
  doctype: 'Sales Order',
  fields: ['name', 'customer', 'transaction_date', 'status', 'grand_total', 'docstatus'],
  orderBy: 'modified desc',
  pageLength: 50,
  auto: true,
})

const { searchQuery } = useListSearch(orders, {}, ['name', 'customer', 'status'])
</script>
