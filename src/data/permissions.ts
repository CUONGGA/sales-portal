import { computed, ref } from 'vue'
import { frappeCall } from '@/lib/frappe'

export type PermType = 'read' | 'write' | 'create' | 'delete' | 'submit' | 'cancel'

export type PermissionsMap = Record<string, Record<PermType, boolean>>

export type PermissionsState = {
  user: string
  roles: string[]
  permissions: PermissionsMap
  is_sales_admin: boolean
  is_sales_manager: boolean
}

const state = ref<PermissionsState | null>(null)
const loading = ref(false)

export const permissions = computed(() => state.value)
export const permissionsLoading = computed(() => loading.value)

export function can(doctype: string, perm: PermType): boolean {
  const s = state.value
  if (!s) return false
  if (s.is_sales_admin || s.roles.includes('System Manager')) return true
  return Boolean(s.permissions[doctype]?.[perm])
}

export function hasRole(role: string): boolean {
  return state.value?.roles.includes(role) ?? false
}

export function canReadNav(doctype?: string): boolean {
  if (!doctype) return true
  return can(doctype, 'read')
}

export async function loadPermissions(): Promise<PermissionsState | null> {
  loading.value = true
  try {
    const data = await frappeCall<PermissionsState>({
      url: '/api/method/sales_mgmt.api.permission.get_my_permissions',
      method: 'GET',
    })
    state.value = data
    return data
  } catch {
    state.value = null
    return null
  } finally {
    loading.value = false
  }
}

export function clearPermissions() {
  state.value = null
}
