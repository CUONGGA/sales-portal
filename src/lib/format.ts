export function formatMoney(value: number | undefined | null) {
  if (value == null) return '—'
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
}

export function docstatusLabel(docstatus: number) {
  if (docstatus === 0) return 'Nháp'
  if (docstatus === 1) return 'Đã duyệt'
  if (docstatus === 2) return 'Đã hủy'
  return String(docstatus)
}

/** Sales Invoice status field (Draft / Submitted / Paid / ...) */
export function invoiceStatusLabel(status: string | undefined | null) {
  const map: Record<string, string> = {
    Draft: 'Nháp',
    Submitted: 'Đã duyệt (chưa thu)',
    Paid: 'Đã thanh toán',
    Overdue: 'Quá hạn',
    Cancelled: 'Đã hủy',
  }
  return status ? map[status] || status : '—'
}
