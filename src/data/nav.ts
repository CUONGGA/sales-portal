import type { Component } from 'vue'
import IconHome from '~icons/lucide/home'
import IconUsers from '~icons/lucide/users'
import IconPackage from '~icons/lucide/package'
import IconCart from '~icons/lucide/shopping-cart'
import IconReceipt from '~icons/lucide/receipt'

export type NavItem = {
  label: string
  to: string
  icon: Component
  /** Match child routes (e.g. /customers/new) */
  activePrefix?: string
  /** Hide menu if user cannot read this DocType */
  doctype?: string
}

export type NavSection = {
  label?: string
  items: NavItem[]
}

export const navSections: NavSection[] = [
  {
    items: [
      { label: 'Tổng quan', to: '/', icon: IconHome },
    ],
  },
  {
    label: 'Bán hàng',
    items: [
      {
        label: 'Đơn bán',
        to: '/orders',
        icon: IconCart,
        activePrefix: '/orders',
        doctype: 'Sales Order',
      },
      {
        label: 'Hóa đơn',
        to: '/invoices',
        icon: IconReceipt,
        activePrefix: '/invoices',
        doctype: 'Sales Invoice',
      },
    ],
  },
  {
    label: 'Danh mục',
    items: [
      {
        label: 'Khách hàng',
        to: '/customers',
        icon: IconUsers,
        activePrefix: '/customers',
        doctype: 'Customer',
      },
      {
        label: 'Sản phẩm',
        to: '/items',
        icon: IconPackage,
        activePrefix: '/items',
        doctype: 'Item',
      },
    ],
  },
]
