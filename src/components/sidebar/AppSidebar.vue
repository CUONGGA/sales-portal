<template>
  <aside
    class="flex h-full w-[var(--sidebar-width)] shrink-0 flex-col border-r border-gray-200 bg-[#f4f5f6]"
  >
    <!-- App brand (no router-link active highlight on title) -->
    <div class="shrink-0 border-b border-gray-200/80 px-2 py-2">
      <router-link
        to="/"
        class="sidebar-brand flex items-center gap-2.5 rounded-md px-2 py-1.5 no-underline transition-colors hover:bg-gray-200/60"
        active-class=""
        exact-active-class=""
      >
        <div
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-sm font-bold text-white"
        >
          S
        </div>
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold leading-tight text-gray-900">Sales Portal</p>
          <p class="truncate text-[11px] text-gray-500">Quản lý bán hàng</p>
        </div>
      </router-link>
    </div>

    <!-- Navigation -->
    <nav class="desk-scrollbar flex-1 overflow-y-auto px-2 py-3">
      <div
        v-for="(section, idx) in navSections"
        :key="idx"
        v-show="visibleItems(section.items).length"
        class="mb-4 last:mb-0"
      >
        <p
          v-if="section.label"
          class="mb-1 px-2.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500"
        >
          {{ section.label }}
        </p>
        <ul class="space-y-0.5">
          <li v-for="item in visibleItems(section.items)" :key="item.to">
            <SidebarLink
              :to="item.to"
              :label="item.label"
              :icon="item.icon"
              :active-prefix="item.activePrefix"
            />
          </li>
        </ul>
      </div>
    </nav>

    <!-- User -->
    <div class="shrink-0 border-t border-gray-200/80 p-2">
      <div class="flex items-center gap-2 rounded-md px-2 py-2">
        <div
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-300 text-xs font-medium text-gray-700"
        >
          {{ userInitial }}
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium text-gray-900">{{ displayUser }}</p>
          <p class="truncate text-xs text-gray-500">Sales Portal</p>
        </div>
      </div>
      <button
        type="button"
        class="mt-1 flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-gray-600 hover:bg-gray-200/70"
        @click="logout"
      >
        <IconLogOut class="h-4 w-4" />
        Đăng xuất
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import IconLogOut from '~icons/lucide/log-out'
import { navSections, type NavItem } from '@/data/nav'
import { canReadNav } from '@/data/permissions'
import { session } from '@/data/session'
import { notifyInfo } from '@/lib/notify'
import SidebarLink from '@/components/sidebar/SidebarLink.vue'

function visibleItems(items: NavItem[]) {
  return items.filter((item) => canReadNav(item.doctype))
}

const displayUser = computed(() => session.user || 'User')

const userInitial = computed(() => {
  const u = displayUser.value
  return (u[0] || 'U').toUpperCase()
})

async function logout() {
  await session.logout.submit()
  notifyInfo('Đã đăng xuất')
}
</script>

<style scoped>
.sidebar-brand {
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}
</style>
