/** App URL prefix when embedded in Frappe (/portal). Empty in Vite dev (5173). */
export function appBasePath(): string {
  if (import.meta.env.DEV) return ''
  return typeof __FRONTEND_ROUTE__ !== 'undefined' ? __FRONTEND_ROUTE__ : ''
}

export function appUrl(path: string): string {
  const base = appBasePath()
  const p = path.startsWith('/') ? path : `/${path}`
  return `${base}${p}` || '/'
}
