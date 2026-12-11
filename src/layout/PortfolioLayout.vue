<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { portfolioApi } from '@/api'

const router = useRouter()
const route = useRoute()
const profile = ref(null)
const menuOpen = ref(false)

onMounted(async () => {
  try {
    profile.value = await portfolioApi.getProfile()
  } catch (e) {
    console.error('加载个人信息失败', e)
  }
})

const navItems = [
  { path: '/', label: '首页' },
  { path: '/about', label: '关于我' },
  { path: '/projects', label: '项目作品' },
]

function go(path) {
  menuOpen.value = false
  router.push(path)
}

// 返回上一页；若没有上一页记录（如直接打开/刷新）则回首页
function goBack() {
  menuOpen.value = false
  if (window.history.state && window.history.state.back) {
    router.back()
  } else {
    router.push('/')
  }
}
</script>

<template>
  <div class="portfolio-layout">
    <!-- 顶部导航 -->
    <header class="header">
      <div class="container header-inner">
        <div class="brand" @click="go('/')">
          {{ profile?.name || 'My Portfolio' }}<span class="dot">.</span>
        </div>
        <nav class="nav" :class="{ open: menuOpen }">
          <a
            v-for="item in navItems"
            :key="item.path"
            :class="{ active: route.path === item.path }"
            @click="go(item.path)"
          >
            {{ item.label }}
          </a>
        </nav>
        <a class="admin-link" @click="go('/login')">管理</a>
        <button class="menu-toggle" @click="menuOpen = !menuOpen">
          {{ menuOpen ? '✕' : '☰' }}
        </button>
      </div>
    </header>

    <!-- 页面内容 -->
    <main class="content">
      <!-- 非首页显示返回按钮 -->
      <div v-if="route.path !== '/'" class="container back-bar">
        <a class="back-btn" @click="goBack">← 返回</a>
      </div>
      <router-view />
    </main>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <p>© {{ new Date().getFullYear() }} {{ profile?.name || 'Portfolio' }} · 用技术创造价值</p>
        <p class="footer-links">
          <a v-if="profile?.email" :href="'mailto:' + profile.email">邮箱</a>
          <a v-if="profile?.github" :href="profile.github" target="_blank" rel="noopener">GitHub</a>
          <a href="/login" @click.prevent="go('/login')">管理入口</a>
        </p>
      </div>
    </footer>
  </div>
</template>

<style>
:root {
  --accent: #2563eb;
  --dark: #1f2937;
  --muted: #6b7280;
  --bg: #ffffff;
  --bg-soft: #f9fafb;
  --border: #e5e7eb;
}

.admin-link {
  margin-left: 8px;
  padding: 7px 16px;
  font-size: 14px;
  color: var(--muted);
  border: 1px solid var(--border);
  border-radius: 6px;
  transition: all 0.2s;
}
.admin-link:hover {
  color: var(--accent);
  border-color: var(--accent);
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  margin: 0;
  padding: 0;
  min-height: 100%;
}

body {
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: var(--dark);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
}

a {
  color: inherit;
  text-decoration: none;
  cursor: pointer;
}

.container {
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 24px;
}

.portfolio-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 68px;
}

.brand {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.brand .dot {
  color: var(--accent);
}

.nav {
  display: flex;
  gap: 32px;
}

.nav a {
  font-size: 15px;
  color: var(--muted);
  transition: color 0.2s;
}

.nav a:hover,
.nav a.active {
  color: var(--accent);
}

.menu-toggle {
  display: none;
  background: none;
  border: none;
  font-size: 22px;
  cursor: pointer;
}

.content {
  flex: 1;
}

.back-bar {
  padding-top: 20px;
}

.back-btn {
  display: inline-block;
  font-size: 14px;
  color: var(--muted);
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  transition: all 0.2s;
}

.back-btn:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.footer {
  border-top: 1px solid var(--border);
  background: var(--bg-soft);
  padding: 32px 0;
  text-align: center;
  color: var(--muted);
  font-size: 14px;
}

.footer p {
  margin: 6px 0;
}

.footer-links {
  display: flex;
  gap: 20px;
  justify-content: center;
}

.footer-links a:hover {
  color: var(--accent);
}

@media (max-width: 768px) {
  .menu-toggle {
    display: block;
  }
  .nav {
    display: none;
    position: absolute;
    top: 68px;
    left: 0;
    right: 0;
    background: #fff;
    flex-direction: column;
    gap: 0;
    padding: 8px 24px;
    border-bottom: 1px solid var(--border);
  }
  .nav.open {
    display: flex;
  }
  .nav a {
    padding: 12px 0;
  }
}
</style>
