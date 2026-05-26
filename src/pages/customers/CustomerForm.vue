<template>
  <AppLayout>
    <div class="mb-4">
      <Button @click="$router.back()">← Quay lại</Button>
    </div>

    <div class="rounded-lg border bg-white p-6 max-w-2xl">
      <h1 class="text-xl font-semibold mb-6">{{ isNew ? 'Thêm khách hàng' : 'Sửa khách hàng' }}</h1>

      <div v-if="loading" class="text-gray-500">Đang tải...</div>
      <form v-else class="space-y-4" @submit.prevent="save">
        <FormControl label="Tên khách hàng *" v-model="form.customer_name" type="text" />
        <FormControl
          label="Loại"
          v-model="form.customer_type"
          type="select"
          :options="[
            { label: 'Công ty', value: 'Company' },
            { label: 'Cá nhân', value: 'Individual' },
          ]"
        />
        <FormControl
          label="Nhóm khách hàng"
          v-model="form.customer_group"
          type="select"
          :options="customerGroupOptions"
        />
        <FormControl label="Số điện thoại" v-model="form.mobile_no" type="text" />
        <FormControl label="Email" v-model="form.email_id" type="text" />
        <FormControl label="Mã số thuế" v-model="form.tax_id" type="text" />
        <FormControl label="Hạn mức công nợ" v-model="form.credit_limit" type="number" />
        <FormControl label="Ngừng hoạt động" v-model="form.disabled" type="checkbox" />

        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

        <div v-if="canSave" class="flex gap-3 pt-2">
          <Button variant="solid" type="submit" :loading="saving">Lưu</Button>
          <Button @click="$router.push('/customers')">Hủy</Button>
        </div>
        <div v-else class="pt-2">
          <Button @click="$router.push('/customers')">Quay lại</Button>
        </div>
      </form>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Button, FormControl, createListResource } from 'frappe-ui'
import { frappeCall } from '@/lib/frappe'
import { notifyError, notifySuccess } from '@/lib/notify'
import AppLayout from '@/components/AppLayout.vue'
import { usePermissions } from '@/composables/usePermissions'

const { can } = usePermissions()
const route = useRoute()
const router = useRouter()

const isNew = computed(() => {
  const id = route.params.id
  return !id || id === 'new'
})

const canSave = computed(() =>
  isNew.value ? can('Customer', 'create') : can('Customer', 'write'),
)
const error = ref('')
const saving = ref(false)
const loading = ref(!isNew.value)

const form = reactive({
  customer_name: '',
  customer_type: 'Company',
  customer_group: '',
  mobile_no: '',
  email_id: '',
  tax_id: '',
  credit_limit: 0,
  disabled: 0,
  naming_series: 'CUS-.YYYY.-.#####',
})

const customerGroups = createListResource({
  doctype: 'Customer Group',
  fields: ['name'],
  pageLength: 100,
  auto: true,
})

const customerGroupOptions = computed(() => [
  { label: '—', value: '' },
  ...(customerGroups.data || []).map((g: { name: string }) => ({
    label: g.name,
    value: g.name,
  })),
])

onMounted(async () => {
  if (isNew.value) {
    loading.value = false
    return
  }
  const id = route.params.id as string
  if (!id || id === 'undefined') {
    router.replace('/customers')
    return
  }
  try {
    const doc = await frappeCall({
      url: `/api/resource/Customer/${encodeURIComponent(id)}`,
    })
    Object.assign(form, {
      customer_name: doc.customer_name,
      customer_type: doc.customer_type || 'Company',
      customer_group: doc.customer_group || '',
      mobile_no: doc.mobile_no || '',
      email_id: doc.email_id || '',
      tax_id: doc.tax_id || '',
      credit_limit: doc.credit_limit || 0,
      disabled: doc.disabled ? 1 : 0,
    })
  } catch (e: any) {
    error.value = e?.message || 'Không tải được dữ liệu'
    notifyError(e, 'Không tải được dữ liệu')
  } finally {
    loading.value = false
  }
})

async function save() {
  error.value = ''
  saving.value = true
  const payload = { ...form, disabled: form.disabled ? 1 : 0 }
  try {
    if (isNew.value) {
      const doc = await frappeCall({
        url: '/api/resource/Customer',
        method: 'POST',
        params: payload,
      })
      notifySuccess('Đã tạo khách hàng')
      router.push(`/customers/${doc.name}`)
    } else {
      await frappeCall({
        url: `/api/resource/Customer/${route.params.id}`,
        method: 'PUT',
        params: payload,
      })
      notifySuccess('Đã cập nhật khách hàng')
      router.push('/customers')
    }
  } catch (e: any) {
    error.value = e?.message || 'Lưu thất bại'
    notifyError(e, 'Lưu thất bại')
  } finally {
    saving.value = false
  }
}
</script>
