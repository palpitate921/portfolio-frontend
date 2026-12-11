<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { portfolioApi } from '@/api'

const router = useRouter()
const data = ref({ profile: null, projects: [], skills: [] })

onMounted(async () => {
  try {
    data.value = await portfolioApi.getAll()
  } catch (e) {
    console.error('加载首页数据失败', e)
  }
})

function imgUrl(url) {
  if (!url) return ''
  return url.startsWith('http') ? url : 'http://localhost:18081' + url
}

// 作品封面：优先用上传的第一张图
function coverOf(project) {
  if (project.images && project.images.length) return imgUrl(project.images[0].imageUrl)
  if (project.coverImage) return imgUrl(project.coverImage)
  return ''
}
</script>

<template>
  <div>
    <!-- Hero 区 -->
    <section class="hero">
      <div class="container hero-inner">
        <div class="hero-text">
          <p class="greeting">你好，我是</p>
          <h1>{{ data.profile?.name || '张三' }}<span class="dot">.</span></h1>
          <h2>{{ data.profile?.title || 'Java 全栈开发工程师' }}</h2>
          <p class="bio">
            {{ data.profile?.bio || '热爱技术，期待用代码创造有价值的作品。' }}
          </p>
          <div class="hero-actions">
            <button class="btn-primary" @click="router.push('/projects')">查看作品</button>
            <button class="btn-secondary" @click="router.push('/about')">了解更多</button>
          </div>
        </div>
        <div class="hero-avatar">
          <img
            v-if="data.profile?.avatar"
            :src="imgUrl(data.profile.avatar)"
            :alt="data.profile.name"
          />
          <div v-else class="avatar-placeholder">
            {{ data.profile?.name?.charAt(0) || 'Z' }}
          </div>
        </div>
      </div>
    </section>

    <!-- 技能预览 -->
    <section class="section">
      <div class="container">
        <h3 class="section-title">技能专长</h3>
        <div class="skill-cloud">
          <span v-for="skill in data.skills" :key="skill.id" class="skill-tag">
            {{ skill.name }}
          </span>
        </div>
      </div>
    </section>

    <!-- 精选作品 -->
    <section class="section section-soft">
      <div class="container">
        <div class="section-header">
          <h3 class="section-title">精选作品</h3>
          <a class="more" @click="router.push('/projects')">查看全部 →</a>
        </div>
        <div class="project-grid">
          <div
            v-for="project in data.projects.slice(0, 3)"
            :key="project.id"
            class="project-card"
          >
            <div v-if="coverOf(project)" class="card-cover">
              <img :src="coverOf(project)" :alt="project.title" />
            </div>
            <div v-else class="card-cover placeholder">
              <span>{{ project.title.charAt(0) }}</span>
            </div>
            <div class="card-body">
              <h4>{{ project.title }}</h4>
              <p>{{ project.summary }}</p>
              <div class="tech-stack">
                <span v-for="tech in (project.techStack || '').split(',').filter(Boolean)" :key="tech">
                  {{ tech.trim() }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  padding: 80px 0 72px;
}

.hero-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 48px;
}

.hero-text {
  flex: 1;
}

.greeting {
  color: var(--muted);
  font-size: 16px;
  margin: 0 0 8px;
}

h1 {
  font-size: 52px;
  margin: 0;
  letter-spacing: -2px;
}

h1 .dot {
  color: var(--accent);
}

h2 {
  font-size: 24px;
  font-weight: 500;
  color: var(--muted);
  margin: 12px 0 24px;
}

.bio {
  font-size: 16px;
  line-height: 1.8;
  color: var(--muted);
  max-width: 560px;
  margin: 0 0 32px;
}

.hero-actions {
  display: flex;
  gap: 16px;
}

.btn-primary,
.btn-secondary {
  padding: 12px 28px;
  border-radius: 6px;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: var(--accent);
  color: #fff;
  border: 1px solid var(--accent);
}

.btn-primary:hover {
  background: #1d4ed8;
}

.btn-secondary {
  background: transparent;
  color: var(--dark);
  border: 1px solid var(--border);
}

.btn-secondary:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.hero-avatar {
  flex-shrink: 0;
}

.hero-avatar img,
.avatar-placeholder {
  width: 220px;
  height: 220px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
  color: var(--accent);
  font-size: 72px;
  font-weight: 700;
}

.section {
  padding: 56px 0;
}

.section-soft {
  background: var(--bg-soft);
}

.section-title {
  font-size: 26px;
  margin: 0 0 28px;
  letter-spacing: -0.5px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.more {
  color: var(--accent);
  font-size: 14px;
}

.skill-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.skill-tag {
  padding: 8px 16px;
  background: var(--bg-soft);
  border: 1px solid var(--border);
  border-radius: 20px;
  font-size: 14px;
  color: var(--dark);
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.project-card {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
}

.project-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
}

.card-cover {
  height: 150px;
  overflow: hidden;
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-cover.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  color: var(--accent);
  font-size: 56px;
  font-weight: 700;
}

.card-body {
  padding: 20px;
}

.card-body h4 {
  margin: 0 0 10px;
  font-size: 18px;
}

.card-body p {
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
  margin: 0 0 16px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.tech-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tech-stack span {
  font-size: 12px;
  color: var(--accent);
  background: #eff6ff;
  padding: 4px 10px;
  border-radius: 4px;
}

@media (max-width: 768px) {
  .hero {
    padding: 48px 0;
  }
  .hero-inner {
    flex-direction: column;
    text-align: center;
  }
  h1 {
    font-size: 40px;
  }
  .bio {
    margin-left: auto;
    margin-right: auto;
  }
  .hero-actions {
    justify-content: center;
  }
}
</style>
