<template>
  <AppLayout>
    <div class="mb-4">
      <Button @click="$router.back()">← Quay lại</Button>
    </div>

    <div class="rounded-lg border bg-white p-6 max-w-2xl">
      <h1 class="text-xl font-semibold mb-6">{{ isNew ? 'Thêm sản phẩm' : 'Sửa sản phẩm' }}</h1>

      <div v-if="loading" class="text-gray-500">Đang tải...</div>
      <form v-else class="space-y-4" @submit.prevent="save">
        <!-- Product image -->
        <div>
          <label class="mb-2 block text-sm font-medium text-gray-700">Ảnh sản phẩm</label>
          <div class="flex items-start gap-4">
            <div
              class="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50"
            >
              <img
                v-if="imagePreviewUrl"
                :src="imagePreviewUrl"
                alt="Ảnh sản phẩm"
                class="h-full w-full object-cover"
              />
              <span v-else class="px-2 text-center text-xs text-gray-400">Chưa có ảnh</span>
            </div>
            <div class="flex flex-col gap-2">
              <input
                ref="fileInput"
                type="file"
                accept="image/*"
                class="hidden"
                @change="onImageSelect"
              />
              <Button type="button" @click="fileInput?.click()">Chọn ảnh</Button>
              <Button
                v-if="imagePreviewUrl"
                type="button"
                @click="clearImage"
              >
                Xóa ảnh
              </Button>
              <p class="text-xs text-gray-500">JPG, PNG, WebP. Tối đa ~5MB.</p>
            </div>
          </div>
        </div>

        <FormControl label="Mã sản phẩm *" v-model="form.item_code" type="text" :disabled="!isNew" />
        <FormControl label="Tên sản phẩm *" v-model="form.item_name" type="text" />
        <FormControl
          label="Nhóm"
          v-model="form.item_group"
          type="select"
          :options="itemGroupOptions"
        />
        <FormControl label="Đơn vị tính *" v-model="form.stock_uom" type="select" :options="uomOptions" />
        <FormControl label="Giá bán" v-model="form.standard_rate" type="number" />
        <div class="flex flex-wrap items-center pt-1">
          <div class="mr-8">
            <FormControl label="Quản lý tồn kho" v-model="form.is_stock_item" type="checkbox" />
          </div>
          <div>
            <FormControl label="Ngừng kinh doanh" v-model="form.disabled" type="checkbox" />
          </div>
        </div>

        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

        <div v-if="canSave || canDelete" class="flex gap-3 pt-2">
          <Button variant="solid" type="button" :loading="saving" @click="save">Lưu</Button>
          <Button
            v-if="canDelete"
            type="button"
            :loading="deleting"
            @click="deleteItem"
          >
            Xóa sản phẩm
          </Button>
          <Button @click="$router.push('/items')">Hủy</Button>
        </div>
        <div v-else class="pt-2">
          <Button @click="$router.push('/items')">Quay lại</Button>
        </div>
      </form>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Button, FormControl, createListResource } from 'frappe-ui'
import { frappeCall, refreshCsrfToken, uploadFile } from '@/lib/frappe'
import { notifyError, notifySuccess } from '@/lib/notify'
import AppLayout from '@/components/AppLayout.vue'
import { usePermissions } from '@/composables/usePermissions'

const { can } = usePermissions()
const route = useRoute()
const router = useRouter()
const fileInput = ref<HTMLInputElement | null>(null)

const isNew = computed(() => {
  const id = route.params.id
  return !id || id === 'new'
})

const canSave = computed(() => (isNew.value ? can('Item', 'create') : can('Item', 'write')))
const canDelete = computed(() => !isNew.value && can('Item', 'delete'))

const error = ref('')
const saving = ref(false)
const deleting = ref(false)
const loading = ref(!isNew.value)
const pendingFile = ref<File | null>(null)
const localPreviewUrl = ref<string | null>(null)
const imageRemoved = ref(false)

const form = reactive({
  item_code: '',
  item_name: '',
  item_group: '',
  stock_uom: 'Nos',
  standard_rate: 0,
  is_stock_item: 0,
  disabled: 0,
  image: '',
})

const imagePreviewUrl = computed(() => {
  if (localPreviewUrl.value) return localPreviewUrl.value
  if (form.image && !imageRemoved.value) return form.image
  return ''
})

const itemGroups = createListResource({
  doctype: 'Item Group',
  fields: ['name'],
  pageLength: 100,
  auto: true,
})

const uoms = createListResource({
  doctype: 'UOM',
  fields: ['name'],
  filters: { enabled: 1 },
  pageLength: 100,
  auto: true,
})

const itemGroupOptions = computed(() => [
  { label: '—', value: '' },
  ...(itemGroups.data || []).map((g: { name: string }) => ({ label: g.name, value: g.name })),
])

const uomOptions = computed(() =>
  (uoms.data || []).map((u: { name: string }) => ({ label: u.name, value: u.name }))
)

function revokeLocalPreview() {
  if (localPreviewUrl.value) {
    URL.revokeObjectURL(localPreviewUrl.value)
    localPreviewUrl.value = null
  }
}

function onImageSelect(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    error.value = 'Vui lòng chọn file ảnh (JPG, PNG, WebP...)'
    notifyError(error.value)
    input.value = ''
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    error.value = 'Ảnh không được lớn hơn 5MB'
    notifyError(error.value)
    input.value = ''
    return
  }

  error.value = ''
  pendingFile.value = file
  imageRemoved.value = false
  revokeLocalPreview()
  localPreviewUrl.value = URL.createObjectURL(file)
  input.value = ''
}

function clearImage() {
  pendingFile.value = null
  imageRemoved.value = true
  form.image = ''
  revokeLocalPreview()
}

onMounted(async () => {
  if (isNew.value) {
    loading.value = false
    return
  }
  const id = route.params.id as string
  if (!id || id === 'undefined') {
    router.replace('/items')
    return
  }
  try {
    const doc = await frappeCall({
      url: `/api/resource/Item/${encodeURIComponent(id)}`,
    })
    Object.assign(form, {
      item_code: doc.item_code,
      item_name: doc.item_name,
      item_group: doc.item_group || '',
      stock_uom: doc.stock_uom,
      standard_rate: doc.standard_rate || 0,
      is_stock_item: doc.is_stock_item ? 1 : 0,
      disabled: doc.disabled ? 1 : 0,
      image: doc.image || '',
    })
    imageRemoved.value = false
  } catch (e: any) {
    error.value = e?.message || 'Không tải được dữ liệu'
  } finally {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  revokeLocalPreview()
})

async function save() {
  if (saving.value) return
  error.value = ''
  saving.value = true

  async function persistItem() {
  const payload: Record<string, unknown> = {
    item_code: form.item_code,
    item_name: form.item_name,
    item_group: form.item_group || undefined,
    stock_uom: form.stock_uom,
    standard_rate: form.standard_rate,
    is_stock_item: form.is_stock_item ? 1 : 0,
    disabled: form.disabled ? 1 : 0,
  }

  if (imageRemoved.value && !pendingFile.value) {
    payload.image = ''
  }

    let docName: string

    if (isNew.value) {
      const doc = await frappeCall<{ name: string }>({
        url: '/api/resource/Item',
        method: 'POST',
        params: payload,
      })
      docName = doc.name
    } else {
      docName = route.params.id as string
      await frappeCall({
        url: `/api/resource/Item/${encodeURIComponent(docName)}`,
        method: 'PUT',
        params: payload,
      })
    }

    if (pendingFile.value) {
      const uploaded = await uploadFile(pendingFile.value, {
        doctype: 'Item',
        docname: docName,
        fieldname: 'image',
      })
      // Ensure Item.image is explicitly updated after upload.
      await frappeCall({
        url: `/api/resource/Item/${encodeURIComponent(docName)}`,
        method: 'PUT',
        params: { image: uploaded.file_url },
      })
      form.image = uploaded.file_url
      pendingFile.value = null
      imageRemoved.value = false
      revokeLocalPreview()
      notifySuccess('Đã tải ảnh sản phẩm')
    }

    notifySuccess(isNew.value ? 'Đã tạo sản phẩm' : 'Đã cập nhật sản phẩm')
    router.push(isNew.value ? `/items/${encodeURIComponent(docName)}` : '/items')
  }

  try {
    await persistItem()
  } catch (e: any) {
    // Handle stale/missing CSRF on first submit by refreshing once and retrying.
    const msg = String(e?.message || '')
    const maybeCsrf = msg.toLowerCase().includes('csrf') || msg.toLowerCase().includes('token')
    if (maybeCsrf) {
      try {
        await refreshCsrfToken()
        await persistItem()
        return
      } catch (retryError: any) {
        error.value = retryError?.message || 'Lưu thất bại'
        notifyError(error.value)
        return
      }
    }
    error.value = e?.message || 'Lưu thất bại'
    notifyError(error.value)
  } finally {
    saving.value = false
  }
}

async function deleteItem() {
  if (isNew.value || deleting.value) return
  const confirmed = window.confirm('Bạn có chắc muốn xóa sản phẩm này? Hành động không thể hoàn tác.')
  if (!confirmed) return

  error.value = ''
  deleting.value = true
  try {
    await frappeCall({
      url: `/api/resource/Item/${encodeURIComponent(route.params.id as string)}`,
      method: 'DELETE',
    })
    notifySuccess('Đã xóa sản phẩm')
    router.push('/items')
  } catch (e: any) {
    error.value = e?.message || 'Xóa sản phẩm thất bại'
    notifyError(error.value)
  } finally {
    deleting.value = false
  }
}
</script>
