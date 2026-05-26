import { ref, watch } from 'vue'
import { buildOrFilters } from '@/lib/search'

type ListResource = {
  update: (opts: { filters?: Record<string, unknown>; orFilters?: [string, string, string][] }) => void
  reload: () => void
}

export function useListSearch(
  resource: ListResource,
  baseFilters: Record<string, unknown> | (() => Record<string, unknown>),
  searchFields: string[],
  debounceMs = 300,
) {
  const searchQuery = ref('')

  function applySearch() {
    const filters = typeof baseFilters === 'function' ? baseFilters() : { ...baseFilters }
    const orFilters = buildOrFilters(searchFields, searchQuery.value)
    resource.update({ filters, orFilters })
    resource.reload()
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  watch(searchQuery, () => {
    clearTimeout(timer)
    timer = setTimeout(applySearch, debounceMs)
  })

  return { searchQuery, applySearch }
}
