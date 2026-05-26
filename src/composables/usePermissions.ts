import { can, hasRole, permissions, permissionsLoading } from '@/data/permissions'

export function usePermissions() {
  return {
    permissions,
    permissionsLoading,
    can,
    hasRole,
  }
}
