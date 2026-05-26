<template>
  <AppLayout>
    <ListSearchBar v-model="searchQuery" placeholder="Tìm mã, tên, SĐT, nhóm...">
      <template v-if="can('Customer', 'create')" #action>
        <Button variant="solid" @click="$router.push('/customers/new')">Thêm khách hàng</Button>
      </template>
    </ListSearchBar>

    <div class="rounded-lg border bg-white overflow-hidden">
      <div v-if="customers.loading" class="p-8 text-center text-gray-500">Đang tải...</div>
      <table v-else class="min-w-full text-sm">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="px-4 py-3 text-left font-medium text-gray-600">Mã</th>
            <th class="px-4 py-3 text-left font-medium text-gray-600">Tên</th>
            <th class="px-4 py-3 text-left font-medium text-gray-600">Nhóm</th>
            <th class="px-4 py-3 text-left font-medium text-gray-600">SĐT</th>
            <th class="px-4 py-3 text-left font-medium text-gray-600">Loại</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in customers.data"
            :key="row.name"
            class="border-b hover:bg-gray-50 cursor-pointer"
            @click="$router.push(`/customers/${row.name}`)"
          >
            <td class="px-4 py-3 text-gray-500">{{ row.name }}</td>
            <td class="px-4 py-3 font-medium">{{ row.customer_name }}</td>
            <td class="px-4 py-3">{{ row.customer_group || '—' }}</td>
            <td class="px-4 py-3">{{ row.mobile_no || '—' }}</td>
            <td class="px-4 py-3">{{ row.customer_type }}</td>
          </tr>
          <tr v-if="!customers.data?.length">
            <td colspan="5" class="px-4 py-8 text-center text-gray-500">
              {{ searchQuery.trim() ? 'Không tìm thấy khách hàng phù hợp' : 'Chưa có khách hàng' }}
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

const { can } = usePermissions()

const customers = createListResource({
  doctype: 'Customer',
  fields: ['name', 'customer_name', 'customer_group', 'mobile_no', 'customer_type', 'disabled'],
  filters: { disabled: 0 },
  orderBy: 'modified desc',
  pageLength: 50,
  auto: true,
})

const { searchQuery } = useListSearch(
  customers,
  { disabled: 0 },
  ['name', 'customer_name', 'mobile_no', 'customer_group', 'customer_type'],
)
</script>
