import { frappeCall, FRAPPE_SITE } from '@/lib/frappe'

type PrintUrls = {
  printview_url: string
  pdf_url: string
}

export async function getPrintUrls(
  doctype: string,
  name: string,
  printFormat?: string,
): Promise<PrintUrls> {
  return frappeCall<PrintUrls>({
    url: '/api/method/sales_mgmt.api.print.get_print_urls',
    method: 'GET',
    params: {
      doctype,
      name,
      print_format: printFormat,
    },
  })
}

export async function openPrintView(doctype: string, name: string, printFormat?: string) {
  const urls = await getPrintUrls(doctype, name, printFormat)
  window.open(urls.printview_url, '_blank', 'noopener,noreferrer')
}

export async function downloadPrintPdf(
  doctype: string,
  name: string,
  printFormat?: string,
  filename?: string,
) {
  const urls = await getPrintUrls(doctype, name, printFormat)
  const headers: Record<string, string> = {
    'X-Frappe-Site-Name': FRAPPE_SITE,
  }
  if (window.csrf_token && window.csrf_token !== '{{ csrf_token }}') {
    headers['X-Frappe-CSRF-Token'] = window.csrf_token
  }

  const response = await fetch(urls.pdf_url, {
    method: 'GET',
    credentials: 'include',
    headers,
  })

  if (!response.ok) {
    throw new Error(`Không tải được PDF (${response.status})`)
  }

  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename || `${name}.pdf`
  link.click()
  URL.revokeObjectURL(url)
}
