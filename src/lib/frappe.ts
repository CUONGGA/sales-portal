/**
 * Safe Frappe API client — fixes frappe-ui frappeRequest issues:
 * - crash on `error.exc` when error body is not JSON
 * - `/api/resource/*` returns `{ data }` not `{ message }`
 */

/** Frappe site name — must match folder under sites/ (NOT "localhost") */
export const FRAPPE_SITE = import.meta.env.VITE_FRAPPE_SITE || 'mysite.local'

type CallOptions = {
  url: string
  method?: string
  params?: Record<string, unknown>
}

declare global {
  interface Window {
    csrf_token?: string
  }
}

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Frappe-Site-Name': FRAPPE_SITE,
  }
  if (window.csrf_token && window.csrf_token !== '{{ csrf_token }}') {
    headers['X-Frappe-CSRF-Token'] = window.csrf_token
  }
  return headers
}

function parseServerMessages(payload: Record<string, unknown>): string[] {
  const raw = payload._server_messages
  if (!raw || typeof raw !== 'string') return []

  try {
    return JSON.parse(raw).map((entry: string) => {
      try {
        return JSON.parse(entry).message
      } catch {
        return entry
      }
    })
  } catch {
    return []
  }
}

function parseFrappeError(payload: Record<string, unknown> | undefined, status: number): Error {
  if (!payload) {
    return new Error(`HTTP ${status}`)
  }

  const messages = parseServerMessages(payload)
  if (typeof payload.message === 'string' && !messages.length) {
    messages.push(payload.message)
  }
  if (typeof payload._error_message === 'string') {
    messages.push(payload._error_message)
  }
  if (typeof payload.exception === 'string') {
    messages.push(payload.exception)
  }

  const text = messages.filter(Boolean).join('\n')
  return new Error(text || `HTTP ${status}`)
}

function normalizeSuccess(url: string, data: Record<string, unknown>) {
  if (data.docs || url.includes('/api/method/login')) {
    return data
  }
  if (data.message !== undefined) {
    return data.message
  }
  if (data.data !== undefined) {
    return data.data
  }
  return data
}

function normalizeUrl(url: string): string {
  if (!url.startsWith('/') && !url.startsWith('http')) {
    return '/api/method/' + url
  }
  return url
}

/** Frappe expects JSON strings for filters/fields in query params (GET fallback). */
function serializeQueryValue(value: unknown): string {
  if (value === undefined || value === null) return ''
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

async function ensureCsrfToken() {
  if (window.csrf_token && window.csrf_token !== '{{ csrf_token }}') return
  await refreshCsrfToken()
}

export async function frappeCall<T = unknown>(options: CallOptions): Promise<T> {
  const url = normalizeUrl(options.url)
  const method = options.method || 'GET'

  if (method !== 'GET') {
    await ensureCsrfToken()
  }

  let requestUrl = url
  let body: string | undefined
  if (options.params) {
    if (method === 'GET') {
      const search = new URLSearchParams()
      for (const [key, value] of Object.entries(options.params)) {
        if (value !== undefined && value !== null) {
          search.append(key, serializeQueryValue(value))
        }
      }
      const qs = search.toString()
      if (qs) requestUrl += (url.includes('?') ? '&' : '?') + qs
    } else {
      body = JSON.stringify(options.params)
    }
  }

  const response = await fetch(requestUrl, {
    method,
    headers: getHeaders(),
    body,
    credentials: 'include',
  })

  const text = await response.text()
  let data: Record<string, unknown> = {}

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      throw new Error(
        response.ok
          ? 'Invalid JSON response from server'
          : `Server error (${response.status})`
      )
    }
  }

  if (!response.ok) {
    throw parseFrappeError(data, response.status)
  }

  if (data.exc) {
    throw parseFrappeError(data, response.status)
  }

  return normalizeSuccess(url, data) as T
}

export type UploadFileOptions = {
  doctype?: string
  docname?: string
  fieldname?: string
  folder?: string
  isPrivate?: boolean
}

export type UploadedFile = {
  file_url: string
  file_name?: string
}

export async function uploadFile(file: File, options: UploadFileOptions = {}): Promise<UploadedFile> {
  await ensureCsrfToken()

  const formData = new FormData()
  formData.append('file', file, file.name)
  formData.append('is_private', options.isPrivate ? '1' : '0')
  formData.append('folder', options.folder || 'Home')
  if (options.doctype) formData.append('doctype', options.doctype)
  if (options.docname) formData.append('docname', options.docname)
  if (options.fieldname) formData.append('fieldname', options.fieldname)

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Frappe-Site-Name': FRAPPE_SITE,
  }
  if (window.csrf_token && window.csrf_token !== '{{ csrf_token }}') {
    headers['X-Frappe-CSRF-Token'] = window.csrf_token
  }

  const response = await fetch('/api/method/upload_file', {
    method: 'POST',
    headers,
    body: formData,
    credentials: 'include',
  })

  const text = await response.text()
  let data: Record<string, unknown> = {}
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      throw new Error(`Server error (${response.status})`)
    }
  }

  if (!response.ok || data.exc) {
    throw parseFrappeError(data, response.status)
  }

  const message = (data.message ?? data) as UploadedFile
  if (!message?.file_url) {
    throw new Error('Upload failed: missing file URL')
  }
  return message
}

export async function refreshCsrfToken() {
  try {
    const response = await fetch('/api/method/sales_mgmt.api.health.get_session_info', {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'X-Frappe-Site-Name': FRAPPE_SITE,
      },
      credentials: 'include',
    })
    if (!response.ok) return
    const data = await response.json()
    const token = data?.message?.csrf_token ?? data?.csrf_token
    if (token) {
      window.csrf_token = token
    }
  } catch {
    // guest or not logged in
  }
}
