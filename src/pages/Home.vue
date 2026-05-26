<template>
  <AppLayout>
    <div class="mb-6 flex items-center justify-between">
      <p v-if="summary?.period" class="text-sm text-gray-500">Tháng {{ summary.period.label }}</p>
      <span v-else />
      <Button :loading="loading" @click="load">Làm mới</Button>
    </div>

    <p v-if="error" class="mb-4 text-sm text-red-600">{{ error }}</p>

    <div v-if="loading && !summary" class="text-gray-500">Đang tải số liệu...</div>

    <template v-else-if="summary">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard label="Doanh thu tháng" :value="formatMoney(summary.revenue_month)" />
        <StatCard label="Công nợ còn lại" :value="formatMoney(summary.outstanding_total)" accent />
        <StatCard label="Đơn đã duyệt" :value="String(summary.orders_count)" />
        <StatCard label="Hóa đơn tháng" :value="String(summary.invoices_count)" />
      </div>

      <div class="rounded-lg border bg-white p-6 mb-6">
        <div class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="font-medium">Doanh thu 30 ngày gần nhất</h2>
          <p v-if="summary.chart_period" class="text-sm text-gray-500">
            {{ summary.chart_period.label }}
            · Tổng: <span class="font-medium text-gray-800">{{ formatMoney(summary.revenue_30_days) }}</span>
          </p>
        </div>
        <div v-if="!hasChartRevenue" class="text-sm text-gray-500">
          Chưa có hóa đơn đã duyệt trong 30 ngày qua.
        </div>
        <RevenueChart v-else :days="summary.revenue_by_day" />
      </div>

      <div class="grid gap-6 lg:grid-cols-2 mb-6">
        <RankTable
          title="Top khách hàng"
          empty="Chưa có dữ liệu"
          :rows="
            summary.top_customers.map((r) => ({
              name: r.customer_name || r.customer,
              sub: r.invoice_count + ' hóa đơn',
              value: formatMoney(r.revenue),
            }))
          "
        />
        <RankTable
          title="Top sản phẩm"
          empty="Chưa có dữ liệu"
          :rows="
            summary.top_items.map((r) => ({
              name: r.item_name || r.item_code,
              sub: 'SL: ' + r.qty,
              value: formatMoney(r.amount),
            }))
          "
        />
      </div>

    </template>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Button } from 'frappe-ui'
import AppLayout from '@/components/AppLayout.vue'
import { frappeCall } from '@/lib/frappe'
import { notifyError } from '@/lib/notify'
import { formatMoney } from '@/lib/format'
import StatCard from '@/components/dashboard/StatCard.vue'
import RankTable from '@/components/dashboard/RankTable.vue'
import RevenueChart from '@/components/dashboard/RevenueChart.vue'

type DashboardSummary = {
  period: { start: string; end: string; label: string }
  chart_period?: { start: string; end: string; label: string }
  revenue_month: number
  revenue_30_days?: number
  outstanding_total: number
  orders_count: number
  invoices_count: number
  customers_count: number
  top_customers: {
    customer: string
    customer_name: string
    invoice_count: number
    revenue: number
  }[]
  top_items: { item_code: string; item_name: string; qty: number; amount: number }[]
  revenue_by_day: { date: string; revenue: number }[]
}

const summary = ref<DashboardSummary | null>(null)
const loading = ref(false)
const error = ref('')

const hasChartRevenue = computed(() =>
  (summary.value?.revenue_by_day ?? []).some((d) => d.revenue > 0),
)

async function load() {
  loading.value = true
  error.value = ''
  try {
    summary.value = await frappeCall<DashboardSummary>({
      url: '/api/method/sales_mgmt.api.report.get_dashboard_summary',
      method: 'GET',
    })
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Không tải được dashboard'
    notifyError(e, 'Không tải được dashboard')
  } finally {
    loading.value = false
  }
}

const route = useRoute()

watch(
  () => route.name,
  (name) => {
    if (name === 'Home') load()
  },
  { immediate: true },
)
</script>
