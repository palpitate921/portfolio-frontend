<script setup>
import { ref, onMounted } from 'vue'
import { adminApi } from '@/api'

const stats = ref({ projects: 0, skills: 0 })

onMounted(async () => {
  try {
    stats.value = await adminApi.getStats()
  } catch (e) {
    console.error('加载统计失败', e)
  }
})
</script>

<template>
  <div>
    <h2 class="page-title">仪表盘</h2>
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-label">项目作品</div>
        <div class="stat-value">{{ stats.projects }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">技能条目</div>
        <div class="stat-value">{{ stats.skills }}</div>
      </div>
    </div>
    <div class="card">
      <h3>欢迎使用作品集管理后台</h3>
      <p>在这里你可以管理前台展示的个人信息、项目作品和技能。</p>
    </div>
  </div>
</template>

<style scoped>
.page-title {
  margin: 0 0 24px;
  font-size: 22px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 24px;
}

.stat-label {
  color: var(--muted);
  font-size: 14px;
  margin-bottom: 12px;
}

.stat-value {
  font-size: 36px;
  font-weight: 700;
  color: var(--accent);
}

.card {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 24px;
}

.card h3 {
  margin: 0 0 12px;
}

.card p {
  color: var(--muted);
  margin: 0;
}
</style>
