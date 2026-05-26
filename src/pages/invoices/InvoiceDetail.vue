<template>
  <AppLayout>
    <div class="mb-4">
      <Button @click="$router.push('/invoices')">← Danh sách HĐ</Button>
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
          <span :class="isFullyPaid ? 'font-medium text-green-700' : ''">
            {{ invoiceStatusLabel(doc.status) }}
          </span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-500">Tổng tiền</span>
          <span>{{ formatMoney(doc.grand_total) }}</span>
        </div>
        <div class="flex justify-between font-semibold" :class="isFullyPaid ? 'text-green-700' : 'text-orange-700'">
          <span>Còn nợ</span>
          <span>{{ formatMoney(doc.outstanding_amount) }}</span>
        </div>
      </div>

      <div
        v-if="isFullyPaid"
        class="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
      >
        Hóa đơn đã thanh toán đủ. Không thể ghi nhận thêm thanh toán.
      </div>

      <p v-if="message" class="text-sm text-green-700">{{ message }}</p>
      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

      <div class="flex flex-wrap gap-3">
        <Button
          v-if="canSubmit"
          variant="solid"
          :loading="busy"
          @click="submitInvoice"
        >
          Duyệt hóa đơn
        </Button>
        <Button
          v-if="doc.docstatus === 1 && can('Sales Invoice', 'read')"
          :loading="printBusy"
          @click="handlePrint"
        >
          Xem bản in
        </Button>
        <Button
          v-if="doc.docstatus === 1 && can('Sales Invoice', 'read')"
          variant="outline"
          :loading="printBusy"
          @click="handleDownloadPdf"
        >
          Tải PDF
        </Button>
      </div>

      <div
        v-if="canRecordPayment"
        class="rounded-lg border bg-white p-6 space-y-4"
      >
        <h2 class="font-medium">Ghi nhận thanh toán</h2>
        <FormControl label="Số tiền thu" v-model="paidAmount" type="number" />
        <Button variant="solid" :loading="busy" @click="recordPayment">Xác nhận thu</Button>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Button, FormControl } from 'frappe-ui'
import { frappeCall } from '@/lib/frappe'
import { notifyError, notifySuccess, notifyWarning } from '@/lib/notify'
import AppLayout from '@/components/AppLayout.vue'
import { usePermissions } from '@/composables/usePermissions'
import { formatMoney, invoiceStatusLabel } from '@/lib/format'
import { downloadPrintPdf, openPrintView } from '@/lib/print'

const { can } = usePermissions()

const route = useRoute()
const doc = ref<any>(null)
const loading = ref(true)
const busy = ref(false)
const printBusy = ref(false)
const error = ref('')
const message = ref('')
const paidAmount = ref(0)

const outstandingAmount = computed(() => Number(doc.value?.outstanding_amount || 0))

const isFullyPaid = computed(() => {
  if (!doc.value) return false
  return doc.value.status === 'Paid' || outstandingAmount.value <= 0.01
})

const canSubmit = computed(
  () => doc.value?.docstatus === 0 && can('Sales Invoice', 'submit'),
)

const canRecordPayment = computed(
  () =>
    doc.value?.docstatus === 1 &&
    !isFullyPaid.value &&
    can('Payment Entry', 'create'),
)

async function load() {
  loading.value = true
  try {
    doc.value = await frappeCall({
      url: `/api/resource/Sales Invoice/${route.params.id}`,
    })
    paidAmount.value = Math.max(outstandingAmount.value, 0)
  } catch (e: any) {
    error.value = e?.message || 'Không tải được hóa đơn'
    notifyError(e, 'Không tải được hóa đơn')
  } finally {
    loading.value = false
  }
}

onMounted(load)

async function submitInvoice() {
  busy.value = true
  error.value = ''
  try {
    await frappeCall({
      url: '/api/method/sales_mgmt.api.order.submit_document',
      method: 'POST',
      params: { doctype: 'Sales Invoice', name: doc.value.name },
    })
    message.value = 'Đã duyệt hóa đơn'
    notifySuccess('Đã duyệt hóa đơn')
    await load()
  } catch (e: any) {
    error.value = e?.message || 'Duyệt thất bại'
    notifyError(e, 'Duyệt thất bại')
  } finally {
    busy.value = false
  }
}

async function handlePrint() {
  if (!doc.value?.name) return
  printBusy.value = true
  error.value = ''
  try {
    await openPrintView('Sales Invoice', doc.value.name)
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Không mở được bản in'
    notifyError(e, 'Không mở được bản in')
  } finally {
    printBusy.value = false
  }
}

async function handleDownloadPdf() {
  if (!doc.value?.name) return
  printBusy.value = true
  error.value = ''
  try {
    await downloadPrintPdf('Sales Invoice', doc.value.name, undefined, `${doc.value.name}.pdf`)
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Không tải được PDF'
    notifyError(e, 'Không tải được PDF')
  } finally {
    printBusy.value = false
  }
}

async function recordPayment() {
  if (isFullyPaid.value) {
    notifyWarning('Hóa đơn đã thanh toán đủ')
    return
  }
  busy.value = true
  error.value = ''
  message.value = ''
  try {
    await frappeCall({
      url: '/api/method/sales_mgmt.api.payment.record_payment',
      method: 'POST',
      params: {
        customer: doc.value.customer,
        sales_invoice: doc.value.name,
        paid_amount: paidAmount.value,
      },
    })
    message.value = 'Đã ghi nhận thanh toán'
    notifySuccess('Đã ghi nhận thanh toán')
    await load()
  } catch (e: any) {
    error.value = e?.message || 'Thanh toán thất bại'
    notifyError(e, 'Thanh toán thất bại')
  } finally {
    busy.value = false
  }
}
</script>
