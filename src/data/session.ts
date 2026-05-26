import { computed, reactive, ref } from 'vue'
import { useCall } from 'frappe-ui'
import router from '@/router'
import { clearPermissions, loadPermissions } from '@/data/permissions'
import { appUrl } from '@/lib/appPath'
import { refreshCsrfToken } from '@/lib/frappe'

export const sessionUser = ref<string | null>(getSessionUserFromCookie())

export const session = reactive({
  login: useCall({
    url: '/api/method/login',
    method: 'POST',
    immediate: false,
    async onSuccess(data: any) {
      sessionUser.value = getSessionUserFromCookie()
      await refreshCsrfToken()
      await loadPermissions()
      session.login.reset()
      router.replace(data?.default_route || '/')
    },
  }),
  logout: useCall({
    url: '/api/method/logout',
    method: 'POST',
    immediate: false,
    onSuccess() {
      sessionUser.value = getSessionUserFromCookie()
      clearPermissions()
      window.location.href = appUrl('/login')
    },
  }),
  user: sessionUser,
  isLoggedIn: computed(() => sessionUser.value != null),
})

function getSessionUserFromCookie(): string | null {
  const cookies = new URLSearchParams(document.cookie.split('; ').join('&'))
  let user = cookies.get('user_id')
  if (user === 'Guest') {
    user = null
  }
  return user
}