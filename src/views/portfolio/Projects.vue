<script setup>
import { ref, onMounted } from 'vue'
import { portfolioApi } from '@/api'

const projects = ref([])

function imgUrl(url) {
  if (!url) return ''
  return url.startsWith('http') ? url : 'http://localhost:18081' + url
}

onMounted(async () => {
  try {
    projects.value = await portfolioApi.getProjects()
  } catch (e) {
    console.error('加载作品失败', e)
  }
})
</script>

<template>
  <div class="container projects">
    <div class="page-header">
      <h1>项目作品<span class="dot">.</span></h1>
      <p>这里展示我参与过的项目与作品</p>
    </div>

    <div v-if="projects.length" class="project-grid">
      <article v-for="project in projects" :key="project.id" class="project-card">
        <!-- 优先轮播上传的图片 -->
        <el-carousel
          v-if="project.images && project.images.length"
          :height="'180px'"
          indicator-position="outside"
          class="card-carousel"
        >
          <el-carousel-item v-for="img in project.images" :key="img.id">
            <img :src="imgUrl(img.imageUrl)" :alt="project.title" />
          </el-carousel-item>
        </el-carousel>
        <!-- 其次封面图 URL -->
        <div v-else-if="project.coverImage" class="card-cover">
          <img :src="imgUrl(project.coverImage)" :alt="project.title" />
        </div>
        <!-- 占位 -->
        <div v-else class="card-cover placeholder">
          <span>{{ project.title.charAt(0) }}</span>
        </div>

        <div class="card-body">
          <h2>{{ project.title }}</h2>
          <p class="summary">{{ project.summary || '暂无简介' }}</p>
          <div v-if="project.techStack" class="tech-stack">
            <span v-for="tech in project.techStack.split(',').filter(Boolean)" :key="tech">
              {{ tech.trim() }}
            </span>
          </div>
          <div v-if="project.achievement || project.contribution" class="project-status">
            <div v-if="project.achievement" class="status-row">
              <span class="status-label">成果</span>
              <span class="status-text">{{ project.achievement }}</span>
            </div>
            <div v-if="project.contribution" class="status-row">
              <span class="status-label">我的作用</span>
              <span class="status-text">{{ project.contribution }}</span>
            </div>
          </div>
        </div>
      </article>
    </div>
    <div v-else class="empty">
      <p>暂无作品数据</p>
    </div>
  </div>
</template>

<style scoped>
.projects { padding: 56px 24px 80px; }
.page-header { margin-bottom: 40px; }
.page-header h1 { font-size: 40px; margin: 0 0 8px; letter-spacing: -1px; }
.page-header .dot { color: var(--accent); }
.page-header p { color: var(--muted); margin: 0; }

.project-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 28px; }
.project-card {
  background: #fff; border: 1px solid var(--border); border-radius: 10px;
  overflow: hidden; transition: transform 0.2s, box-shadow 0.2s;
}
.project-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08); }

.card-carousel :deep(.el-carousel__item img) { width: 100%; height: 100%; object-fit: cover; display: block; }
.card-carousel :deep(.el-carousel__container) { height: 180px; }

.card-cover { height: 180px; overflow: hidden; }
.card-cover img { width: 100%; height: 100%; object-fit: cover; }
.card-cover.placeholder {
  display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  color: var(--accent); font-size: 64px; font-weight: 700;
}

.card-body { padding: 24px; }
.card-body h2 { font-size: 20px; margin: 0 0 12px; }
.summary { color: var(--muted); font-size: 14px; line-height: 1.8; margin: 0 0 18px; min-height: 76px; }
.tech-stack { display: flex; flex-wrap: wrap; gap: 8px; }
.tech-stack span { font-size: 12px; color: var(--accent); background: #eff6ff; padding: 5px 10px; border-radius: 4px; }
.project-status {
  margin-top: 18px; padding-top: 16px; border-top: 1px dashed var(--border);
  display: flex; flex-direction: column; gap: 12px;
}
.status-row { display: flex; gap: 10px; font-size: 13px; line-height: 1.7; }
.status-label {
  flex-shrink: 0; align-self: flex-start; font-size: 11px; font-weight: 600;
  color: var(--accent); background: #eff6ff; padding: 3px 8px; border-radius: 4px; white-space: nowrap;
}
.status-text { color: var(--muted); }
.empty { text-align: center; padding: 80px 0; color: var(--muted); }

@media (max-width: 768px) { .project-grid { grid-template-columns: 1fr; } }
</style>
