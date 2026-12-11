<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const isCollapse = ref(false)

// 侧边栏菜单配置：后续模块按规划逐步启用
const menuItems = [
  { index: '/dashboard', title: '首页', icon: 'House' },
  { index: '/projects', title: '项目管理', icon: 'Folder' },
  { index: '/progress', title: '项目进度', icon: 'TrendCharts' },
  { index: '/tasks', title: '板块与任务', icon: 'List' },
  { index: '/versions', title: '版本管理', icon: 'Clock' },
  { index: '/files', title: '文件管理', icon: 'Document' },
]

function handleMenuSelect(index) {
  router.push(index)
}
</script>

<template>
  <el-container class="layout">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '220px'" class="sidebar">
      <div class="logo">
        <span v-if="!isCollapse">DPM 项目管理系统</span>
        <span v-else>DPM</span>
      </div>
      <el-menu
        :default-active="route.path"
        :collapse="isCollapse"
        :collapse-transition="false"
        background-color="#001529"
        text-color="#bfcbd9"
        active-text-color="#409eff"
        @select="handleMenuSelect"
      >
        <el-menu-item v-for="item in menuItems" :key="item.index" :index="item.index">
          <span>{{ item.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- 右侧主体 -->
    <el-container>
      <!-- 顶栏 -->
      <el-header class="header">
        <div class="header-left">
          <el-button text @click="isCollapse = !isCollapse">
            {{ isCollapse ? '展开' : '收起' }}
          </el-button>
          <span class="breadcrumb">当前页面：{{ route.meta.title || '首页' }}</span>
        </div>
        <div class="header-right">
          <span>管理员</span>
        </div>
      </el-header>

      <!-- 内容区：子路由在此渲染 -->
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.layout {
  height: 100vh;
  margin: 0;
}

.sidebar {
  background-color: #001529;
  transition: width 0.3s;
  overflow-x: hidden;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 16px;
  font-weight: bold;
  white-space: nowrap;
  border-bottom: 1px solid #1f2d3d;
}

.el-menu {
  border-right: none;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.breadcrumb {
  color: #606266;
  font-size: 14px;
}

.main {
  background-color: #f0f2f5;
  padding: 20px;
}
</style>
