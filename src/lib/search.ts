/** Build Frappe or_filters for text search across multiple fields */
export function buildOrFilters(fields: string[], query: string): [string, string, string][] {
  const q = query.trim()
  if (!q) return []
  const like = `%${q}%`
  return fields.map((field) => [field, 'like', like])
}
