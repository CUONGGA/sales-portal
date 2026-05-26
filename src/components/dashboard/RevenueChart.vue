<template>
  <div>
    <p v-if="insight" class="mb-3 text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-md px-3 py-2">
      {{ insight }}
    </p>

    <div
      ref="wrapRef"
      class="relative h-44 select-none"
      @mousemove="onMove"
      @mouseleave="hoverIndex = null"
    >
      <svg
        class="h-full w-full text-gray-900"
        viewBox="0 0 300 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.12" />
            <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="118" x2="300" y2="118" stroke="#e5e7eb" stroke-width="1" vector-effect="non-scaling-stroke" />
        <polygon v-if="areaPoints" :points="areaPoints" fill="url(#revenue-fill)" />
        <polyline
          v-if="linePoints"
          :points="linePoints"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          vector-effect="non-scaling-stroke"
        />
        <circle
          v-for="p in peakDots"
          :key="p.date"
          :cx="p.x"
          :cy="p.y"
          r="3"
          fill="currentColor"
          vector-effect="non-scaling-stroke"
        />
        <line
          v-if="hoverIndex !== null"
          :x1="hoverX"
          y1="0"
          :x2="hoverX"
          y2="118"
          stroke="#9ca3af"
          stroke-dasharray="3 3"
          vector-effect="non-scaling-stroke"
        />
      </svg>

      <div
        v-if="hoverIndex !== null && hoverBar"
        class="pointer-events-none absolute z-10 -translate-x-1/2 rounded-md border bg-white px-2 py-1 text-xs shadow-md"
        :style="{ left: tooltipLeft + 'px', top: '4px' }"
      >
        <div class="font-medium text-gray-900">{{ hoverBar.fullLabel }}</div>
        <div class="text-gray-600">{{ formatMoney(hoverBar.revenue) }}</div>
      </div>

      <div class="mt-1 flex">
        <span
          v-for="(bar, index) in bars"
          :key="'lbl-' + bar.date"
          class="min-w-0 flex-1 text-center text-[9px] text-gray-400"
        >
          {{ bar.showLabel ? bar.label : '' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatMoney } from '@/lib/format'

const props = defineProps<{
  days: { date: string; revenue: number }[]
}>()

const CHART_W = 300
const CHART_H = 118
const PAD_TOP = 8

const wrapRef = ref<HTMLElement | null>(null)
const hoverIndex = ref<number | null>(null)
const tooltipLeft = ref(0)

const bars = computed(() => {
  const days = props.days
  if (!days.length) return []
  return days.map((d, index) => {
    const dt = new Date(d.date + 'T12:00:00')
    return {
      date: d.date,
      revenue: d.revenue,
      label: `${dt.getDate()}/${dt.getMonth() + 1}`,
      fullLabel: dt.toLocaleDateString('vi-VN'),
      showLabel: index % 5 === 0 || index === days.length - 1,
    }
  })
})

const maxRevenue = computed(() => Math.max(...props.days.map((d) => d.revenue), 1))

const coords = computed(() => {
  const n = props.days.length
  if (n < 2) return []
  return props.days.map((d, i) => {
    const x = n === 1 ? CHART_W / 2 : (i / (n - 1)) * CHART_W
    const y = PAD_TOP + (1 - d.revenue / maxRevenue.value) * (CHART_H - PAD_TOP)
    return { x, y, date: d.date, revenue: d.revenue }
  })
})

const linePoints = computed(() => coords.value.map((p) => `${p.x},${p.y}`).join(' '))

const areaPoints = computed(() => {
  if (!coords.value.length) return ''
  const pts = coords.value.map((p) => `${p.x},${p.y}`).join(' ')
  const last = coords.value[coords.value.length - 1]
  const first = coords.value[0]
  return `${first.x},${CHART_H} ${pts} ${last.x},${CHART_H}`
})

const peakDots = computed(() => coords.value.filter((p) => p.revenue > 0))

const activeDayCount = computed(() => props.days.filter((d) => d.revenue > 0).length)

const insight = computed(() => {
  if (activeDayCount.value === 0) return ''
  if (activeDayCount.value > 3) return ''
  const active = bars.value.filter((b) => b.revenue > 0)
  const total = props.days.reduce((s, d) => s + d.revenue, 0)
  if (activeDayCount.value === 1) {
    const day = active[0]
    return `Toàn bộ doanh thu ${formatMoney(total)} trong kỳ đến từ ngày ${day.fullLabel}. Tạo hóa đơn ở các ngày khác để thấy xu hướng rõ hơn.`
  }
  return `Doanh thu tập trung ${activeDayCount.value} ngày (${active.map((d) => d.label).join(', ')}).`
})

const hoverBar = computed(() => {
  if (hoverIndex.value === null) return null
  return bars.value[hoverIndex.value] ?? null
})

const hoverX = computed(() => {
  if (hoverIndex.value === null) return 0
  return coords.value[hoverIndex.value]?.x ?? 0
})

function onMove(e: MouseEvent) {
  const el = wrapRef.value
  const n = props.days.length
  if (!el || n < 1) return
  const rect = el.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
  hoverIndex.value = Math.min(n - 1, Math.round(ratio * (n - 1)))
  tooltipLeft.value = ratio * rect.width
}
</script>
