<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <div class="w-full max-w-sm space-y-6 rounded-lg border bg-white p-8 shadow-sm">
      <div>
        <h1 class="text-xl font-semibold text-gray-900">Sales Management</h1>
        <p class="mt-1 text-sm text-gray-500">Đăng nhập để tiếp tục</p>
      </div>

      <form class="space-y-4" @submit.prevent="submit">
        <FormControl label="Email" v-model="email" type="text" autocomplete="username" />
        <FormControl
          label="Mật khẩu"
          v-model="password"
          type="password"
          autocomplete="current-password"
        />
        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
        <Button class="w-full" variant="solid" :loading="loading" type="submit">
          Đăng nhập
        </Button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Button, FormControl } from 'frappe-ui'
import { session } from '@/data/session'
import { loadPermissions } from '@/data/permissions'
import { refreshCsrfToken } from '@/lib/frappe'
import { notifyError } from '@/lib/notify'

const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await session.login.submit({
      usr: email.value,
      pwd: password.value,
    })
    await refreshCsrfToken()
    await loadPermissions()
    const redirect = (route.query.redirect as string) || '/'
    router.replace(redirect)
  } catch (e: any) {
    error.value = e?.message || 'Đăng nhập thất bại'
    notifyError(e, 'Đăng nhập thất bại')
  } finally {
    loading.value = false
  }
}
</script>
