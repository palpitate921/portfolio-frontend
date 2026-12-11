import { createRouter, createWebHistory } from 'vue-router'
import PortfolioLayout from '@/layout/PortfolioLayout.vue'
import AdminLayout from '@/layout/AdminLayout.vue'
import Login from '@/views/login/Login.vue'

// 前台页面（公开）
const portfolioRoutes = {
  path: '/',
  component: PortfolioLayout,
  children: [
    {
      path: '',
      name: 'Home',
      component: () => import('@/views/portfolio/Home.vue'),
      meta: { title: '首页' },
    },
    {
      path: 'about',
      name: 'About',
      component: () => import('@/views/portfolio/About.vue'),
      meta: { title: '关于我' },
    },
    {
      path: 'projects',
      name: 'Projects',
      component: () => import('@/views/portfolio/Projects.vue'),
      meta: { title: '项目作品' },
    },
  ],
}

// 后台管理（需登录）
const adminRoutes = {
  path: '/admin',
  component: AdminLayout,
  meta: { requiresAuth: true },
  children: [
    {
      path: '',
      name: 'AdminDashboard',
      component: () => import('@/views/admin/Dashboard.vue'),
      meta: { title: '仪表盘' },
    },
    {
      path: 'projects',
      name: 'AdminProjects',
      component: () => import('@/views/admin/Projects.vue'),
      meta: { title: '作品管理' },
    },
    {
      path: 'experiences',
      name: 'AdminExperiences',
      component: () => import('@/views/admin/Experiences.vue'),
      meta: { title: '项目/实习经历' },
    },
    {
      path: 'skills',
      name: 'AdminSkills',
      component: () => import('@/views/admin/Skills.vue'),
      meta: { title: '技能管理' },
    },
    {
      path: 'profile',
      name: 'AdminProfile',
      component: () => import('@/views/admin/Profile.vue'),
      meta: { title: '个人信息' },
    },
    {
      path: 'password',
      name: 'AdminPassword',
      component: () => import('@/views/admin/ChangePassword.vue'),
      meta: { title: '修改密码' },
    },
  ],
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    portfolioRoutes,
    {
      path: '/login',
      name: 'Login',
      component: Login,
      meta: { title: '管理登录' },
    },
    adminRoutes,
  ],
})

// 路由守卫：后台页面需检查 Token
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !localStorage.getItem('dpm_token')) {
    return { path: '/login' }
  }
})

export default router
