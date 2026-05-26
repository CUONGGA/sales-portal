import { createRouter, createWebHistory } from 'vue-router'
import { session } from '@/data/session'
import { can, clearPermissions, loadPermissions, type PermType } from '@/data/permissions'
import { refreshCsrfToken } from '@/lib/frappe'

type RoutePerm = { doctype: string; right: PermType }

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/Login.vue'),
    meta: { public: true },
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('@/pages/Home.vue'),
    meta: { title: 'Tổng quan' },
  },
  {
    path: '/customers',
    name: 'CustomerList',
    component: () => import('@/pages/customers/CustomerList.vue'),
    meta: { title: 'Khách hàng' },
  },
  {
    path: '/customers/new',
    name: 'CustomerNew',
    component: () => import('@/pages/customers/CustomerForm.vue'),
    meta: { title: 'Thêm khách hàng', perm: { doctype: 'Customer', right: 'create' } },
  },
  {
    path: '/customers/:id',
    name: 'CustomerEdit',
    component: () => import('@/pages/customers/CustomerForm.vue'),
    meta: { title: 'Khách hàng', perm: { doctype: 'Customer', right: 'write' } },
  },
  {
    path: '/items',
    name: 'ItemList',
    component: () => import('@/pages/items/ItemList.vue'),
    meta: { title: 'Sản phẩm' },
  },
  {
    path: '/items/new',
    name: 'ItemNew',
    component: () => import('@/pages/items/ItemForm.vue'),
    meta: { title: 'Thêm sản phẩm', perm: { doctype: 'Item', right: 'create' } },
  },
  {
    path: '/items/:id',
    name: 'ItemEdit',
    component: () => import('@/pages/items/ItemForm.vue'),
    meta: { title: 'Sản phẩm', perm: { doctype: 'Item', right: 'write' } },
  },
  {
    path: '/orders',
    name: 'OrderList',
    component: () => import('@/pages/orders/OrderList.vue'),
    meta: { title: 'Đơn bán' },
  },
  {
    path: '/orders/new',
    name: 'OrderNew',
    component: () => import('@/pages/orders/OrderForm.vue'),
    meta: { title: 'Tạo đơn bán', perm: { doctype: 'Sales Order', right: 'create' } },
  },
  {
    path: '/orders/:id',
    name: 'OrderDetail',
    component: () => import('@/pages/orders/OrderDetail.vue'),
    meta: { title: 'Chi tiết đơn' },
  },
  {
    path: '/invoices',
    name: 'InvoiceList',
    component: () => import('@/pages/invoices/InvoiceList.vue'),
    meta: { title: 'Hóa đơn' },
  },
  {
    path: '/invoices/:id',
    name: 'InvoiceDetail',
    component: () => import('@/pages/invoices/InvoiceDetail.vue'),
    meta: { title: 'Chi tiết hóa đơn' },
  },
]

const historyBase =
  import.meta.env.PROD && typeof __FRONTEND_ROUTE__ !== 'undefined' ? __FRONTEND_ROUTE__ : '/'

const router = createRouter({
  history: createWebHistory(historyBase),
  routes,
})

router.beforeEach(async (to) => {
  if (to.meta.public) return true
  if (!session.isLoggedIn) return { name: 'Login', query: { redirect: to.fullPath } }
  await refreshCsrfToken()
  await loadPermissions()

  const perm = to.meta.perm as RoutePerm | undefined
  if (perm && !can(perm.doctype, perm.right)) {
    return { name: 'Home' }
  }
  return true
})

export default router
