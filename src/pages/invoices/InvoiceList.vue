<template>
  <AppLayout>
    <ListSearchBar v-model="searchQuery" placeholder="Tìm mã hóa đơn, khách hàng, trạng thái..." />

    <div class="rounded-lg border bg-white overflow-hidden">
      <div v-if="invoices.loading" class="p-8 text-center text-gray-500">Đang tải...</div>
      <table v-else class="min-w-full text-sm">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="px-4 py-3 text-left">Mã HĐ</th>
            <th class="px-4 py-3 text-left">Khách hàng</th>
            <th class="px-4 py-3 text-left">Trạng thái</th>
            <th class="px-4 py-3 text-right">Tổng</th>
            <th class="px-4 py-3 text-right">Còn nợ</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in invoices.data"
            :key="row.name"
            class="border-b hover:bg-gray-50 cursor-pointer"
            @click="$router.push(`/invoices/${row.name}`)"
          >
            <td class="px-4 py-3">{{ row.name }}</td>
            <td class="px-4 py-3">{{ row.customer }}</td>
            <td class="px-4 py-3">{{ invoiceStatusLabel(row.status) }}</td>
            <td class="px-4 py-3 text-right">{{ formatMoney(row.grand_total) }}</td>
            <td class="px-4 py-3 text-right">{{ formatMoney(row.outstanding_amount) }}</td>
          </tr>
          <tr v-if="!invoices.data?.length">
            <td colspan="5" class="px-4 py-8 text-center text-gray-500">
              {{ searchQuery.trim() ? 'Không tìm thấy hóa đơn phù hợp' : 'Chưa có hóa đơn' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { createListResource } from 'frappe-ui'
import AppLayout from '@/components/AppLayout.vue'
import ListSearchBar from '@/components/ListSearchBar.vue'
import { useListSearch } from '@/composables/useListSearch'
import { formatMoney, invoiceStatusLabel } from '@/lib/format'

const invoices = createListResource({
  doctype: 'Sales Invoice',
  fields: ['name', 'customer', 'status', 'grand_total', 'outstanding_amount', 'docstatus'],
  orderBy: 'modified desc',
  pageLength: 50,
  auto: true,
})

const { searchQuery } = useListSearch(invoices, {}, ['name', 'customer', 'status'])

// Reload when returning from invoice detail so status reflects latest payment.
onMounted(() => {
  invoices.reload()
})
</script>
