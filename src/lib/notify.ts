import { toast } from 'frappe-ui'

function extractMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message
  if (typeof err === 'string' && err) return err
  const msg = (err as { message?: string })?.message
  return msg || fallback
}

export function notifySuccess(message: string) {
  toast.success(message, { duration: 4 })
}

export function notifyError(err: unknown, fallback = 'Có lỗi xảy ra') {
  toast.error(extractMessage(err, fallback), { duration: 5 })
}

export function notifyInfo(message: string) {
  toast.info(message, { duration: 4 })
}

export function notifyWarning(message: string) {
  toast.warning(message, { duration: 4 })
}
