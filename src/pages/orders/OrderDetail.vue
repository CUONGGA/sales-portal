<template>
  <AppLayout>
    <div class="mb-4 flex items-center gap-3">
      <Button @click="$router.push('/orders')">← Danh sách</Button>
      <span v-if="doc" class="text-sm text-gray-500">{{ doc.name }}</span>
    </div>

    <div v-if="loading" class="text-gray-500">Đang tải...</div>
    <div v-else-if="doc" class="space-y-4 max-w-3xl">
      <div class="rounded-lg border bg-white p-6 space-y-2">
        <div class="flex justify-between">
          <span class="text-gray-500">Khách hàng</span>
          <span class="font-medium">{{ doc.customer }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-500">Trạng thái</span>
          <span>{{ doc.status }} ({{ docstatusLabel(doc.docstatus) }})</span>
        </div>
        <div class="flex justify-between text-lg font-semibold">
          <span>Tổng tiền</span>
          <span>{{ formatMoney(doc.grand_total) }}</span>
        </div>
      </div>

      <div class="rounded-lg border bg-white overflow-hidden">
        <table class="min-w-full text-sm">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-4 py-2 text-left">Sản phẩm</th>
              <th class="px-4 py-2 text-right">SL</th>
              <th class="px-4 py-2 text-right">Đơn giá</th>
              <th class="px-4 py-2 text-right">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in doc.items" :key="row.name" class="border-b">
              <td class="px-4 py-2">{{ row.item_name || row.item_code }}</td>
              <td class="px-4 py-2 text-right">{{ row.qty }}</td>
              <td class="px-4 py-2 text-right">{{ formatMoney(row.rate) }}</td>
              <td class="px-4 py-2 text-right">{{ formatMoney(row.amount) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="message" class="text-sm text-green-700">{{ message }}</p>
      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

      <div class="flex flex-wrap gap-3">
        <Button
          v-if="doc.docstatus === 0 && can('Sales Order', 'submit')"
          variant="solid"
          :loading="busy"
          @click="submitOrder"
        >
          Duyệt đơn
        </Button>
        <Button
          v-if="doc.docstatus === 1 && can('Sales Invoice', 'create')"
          variant="solid"
          :loading="busy"
          @click="createInvoice"
        >
          Tạo hóa đơn
        </Button>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Button } from 'frappe-ui'
import { frappeCall } from '@/lib/frappe'
import { notifyError, notifySuccess } from '@/lib/notify'
import AppLayout from '@/components/AppLayout.vue'
import { usePermissions } from '@/composables/usePermissions'
import { docstatusLabel, formatMoney } from '@/lib/format'

const { can } = usePermissions()

const route = useRoute()
const router = useRouter()
const doc = ref<any>(null)
const loading = ref(true)
const busy = ref(false)
const error = ref('')
const message = ref('')

async function load() {
  loading.value = true
  try {
    doc.value = await frappeCall({
      url: `/api/resource/Sales Order/${route.params.id}`,
    })
  } catch (e: any) {
    error.value = e?.message || 'Không tải được đơn'
    notifyError(e, 'Không tải được đơn')
  } finally {
    loading.value = false
  }
}

onMounted(load)

async function submitOrder() {
  busy.value = true
  error.value = ''
  message.value = ''
  try {
    await frappeCall({
      url: '/api/method/sales_mgmt.api.order.submit_document',
      method: 'POST',
      params: { doctype: 'Sales Order', name: doc.value.name },
    })
    message.value = 'Đã duyệt đơn'
    notifySuccess('Đã duyệt đơn')
    await load()
  } catch (e: any) {
    error.value = e?.message || 'Duyệt thất bại'
    notifyError(e, 'Duyệt thất bại')
  } finally {
    busy.value = false
  }
}

async function createInvoice() {
  busy.value = true
  error.value = ''
  message.value = ''
  try {
    const result = await frappeCall({
      url: '/api/method/sales_mgmt.api.order.make_invoice_from_order',
      method: 'POST',
      params: { sales_order: doc.value.name },
    })
    notifySuccess('Đã tạo và duyệt hóa đơn. Vào chi tiết HĐ để ghi nhận thanh toán nếu cần.')
    router.push(`/invoices/${result.name}`)
  } catch (e: any) {
    error.value = e?.message || 'Tạo hóa đơn thất bại'
    notifyError(e, 'Tạo hóa đơn thất bại')
  } finally {
    busy.value = false
  }
}
</script>
