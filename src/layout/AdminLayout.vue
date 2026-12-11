<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const collapsed = ref(false)
const username = ref(localStorage.getItem('dpm_username') || '管理员')

const menuItems = [
  { path: '/admin', title: '仪表盘', exact: true },
  { path: '/admin/projects', title: '作品管理' },
  { path: '/admin/experiences', title: '项目/实习经历' },
  { path: '/admin/skills', title: '技能管理' },
  { path: '/admin/profile', title: '个人信息' },
  { path: '/admin/password', title: '修改密码' },
]

function go(path) {
  router.push(path)
}

function logout() {
  localStorage.removeItem('dpm_token')
  localStorage.removeItem('dpm_username')
  router.push('/login')
}
</script>

<template>
  <div class="admin-layout">
    <aside class="sidebar" :class="{ collapsed }">
      <div class="logo">
        <span v-if="!collapsed">作品集管理</span>
        <span v-else>管</span>
      </div>
      <nav>
        <a
          v-for="item in menuItems"
          :key="item.path"
          :class="{
            active: item.exact ? route.path === item.path : route.path.startsWith(item.path),
          }"
          @click="go(item.path)"
        >
          <span>{{ item.title }}</span>
        </a>
      </nav>
      <div class="sidebar-bottom">
        <a @click="go('/')">← 返回前台</a>
        <a @click="logout">退出登录</a>
      </div>
    </aside>

    <div class="main-area">
      <header class="topbar">
        <button class="toggle" @click="collapsed = !collapsed">
          {{ collapsed ? '展开' : '收起' }}
        </button>
        <span class="title">{{ route.meta.title || '管理后台' }}</span>
        <span class="user">{{ username }}</span>
      </header>
      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  background: var(--bg-soft);
}

.sidebar {
  width: 220px;
  background: #1f2937;
  color: #d1d5db;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
  flex-shrink: 0;
}

.sidebar.collapsed {
  width: 64px;
}

.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: #fff;
  border-bottom: 1px solid #374151;
  white-space: nowrap;
  overflow: hidden;
}

nav {
  flex: 1;
  padding: 12px 0;
}

nav a {
  display: block;
  padding: 13px 24px;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  transition:
    background 0.2s,
    color 0.2s;
}

nav a:hover {
  background: #374151;
  color: #fff;
}

nav a.active {
  background: var(--accent);
  color: #fff;
}

.sidebar-bottom {
  padding: 12px 0;
  border-top: 1px solid #374151;
}

.sidebar-bottom a {
  display: block;
  padding: 10px 24px;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
}

.sidebar-bottom a:hover {
  color: #fff;
}

.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar {
  height: 64px;
  background: #fff;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 0 24px;
}

.toggle {
  background: none;
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  color: var(--muted);
}

.title {
  flex: 1;
  font-weight: 500;
}

.user {
  color: var(--muted);
  font-size: 14px;
}

.content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}
</style>
