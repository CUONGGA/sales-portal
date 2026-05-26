<template>
  <AppLayout>
    <div class="mb-4">
      <Button @click="$router.push('/orders')">← Danh sách đơn</Button>
    </div>

    <div class="rounded-lg border bg-white p-6 max-w-3xl space-y-6">
      <h1 class="text-xl font-semibold">Tạo đơn bán hàng</h1>

      <FormControl
        label="Khách hàng *"
        v-model="customer"
        type="select"
        :options="customerOptions"
      />

      <FormControl label="Ngày giao" v-model="deliveryDate" type="date" />

      <LineItemsEditor v-model="lines" />

      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

      <div class="flex gap-3">
        <Button variant="solid" :loading="saving" @click="save(false)">Lưu nháp</Button>
        <Button :loading="saving" @click="save(true)">Lưu &amp; duyệt</Button>
      </div>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Button, FormControl, createListResource } from 'frappe-ui'
import { frappeCall } from '@/lib/frappe'
import { notifyError, notifySuccess, notifyWarning } from '@/lib/notify'
import AppLayout from '@/components/AppLayout.vue'
import LineItemsEditor, { type LineItem } from '@/components/LineItemsEditor.vue'

const router = useRouter()
const customer = ref('')
const deliveryDate = ref('')
const lines = ref<LineItem[]>([{ item_code: '', qty: 1, rate: 0 }])
const error = ref('')
const saving = ref(false)

const customers = createListResource({
  doctype: 'Customer',
  fields: ['name', 'customer_name'],
  filters: { disabled: 0 },
  pageLength: 200,
  auto: true,
})

const customerOptions = computed(() => [
  { label: '— Chọn khách hàng —', value: '' },
  ...(customers.data || []).map((c: { name: string; customer_name: string }) => ({
    label: c.customer_name,
    value: c.name,
  })),
])

async function save(submit: boolean) {
  error.value = ''
  if (!customer.value) {
    error.value = 'Chọn khách hàng'
    notifyWarning('Chọn khách hàng')
    return
  }
  const validLines = lines.value.filter((l) => l.item_code)
  if (!validLines.length) {
    error.value = 'Thêm ít nhất một sản phẩm'
    notifyWarning('Thêm ít nhất một sản phẩm')
    return
  }

  saving.value = true
  try {
    const result = await frappeCall<{ name: string }>({
      url: '/api/method/sales_mgmt.api.order.create_order_from_cart',
      method: 'POST',
      params: {
        customer: customer.value,
        items: JSON.stringify(validLines),
        delivery_date: deliveryDate.value || undefined,
      },
    })

    if (submit) {
      await frappeCall({
        url: '/api/method/sales_mgmt.api.order.submit_document',
        method: 'POST',
        params: { doctype: 'Sales Order', name: result.name },
      })
      notifySuccess('Đã tạo và duyệt đơn bán')
    } else {
      notifySuccess('Đã lưu đơn bán (nháp)')
    }
    router.push(`/orders/${result.name}`)
  } catch (e: unknown) {
    const err = e as Error & { messages?: string[] }
    error.value = err?.messages?.[0] || err?.message || 'Lưu thất bại'
    notifyError(err, 'Lưu thất bại')
  } finally {
    saving.value = false
  }
}
</script>
