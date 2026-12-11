<script setup>
import { ref, onMounted, computed } from 'vue'
import { portfolioApi } from '@/api'

const profile = ref(null)
const skills = ref([])
const experiences = ref([])

const groupedSkills = computed(() => {
  const groups = {}
  for (const skill of skills.value) {
    const category = skill.category || '其他'
    if (!groups[category]) groups[category] = []
    groups[category].push(skill)
  }
  return groups
})

onMounted(async () => {
  try {
    const [p, s, e] = await Promise.all([
      portfolioApi.getProfile(),
      portfolioApi.getSkills(),
      portfolioApi.getExperiences(),
    ])
    profile.value = p
    skills.value = s
    experiences.value = e
  } catch (err) {
    console.error('加载数据失败', err)
  }
})
</script>

<template>
  <div class="container about">
    <div class="page-header">
      <h1>关于我<span class="dot">.</span></h1>
      <p>了解我的背景与技能</p>
    </div>

    <div class="about-grid">
      <!-- 个人简介 -->
      <section class="card">
        <h2>个人简介</h2>
        <p class="bio">{{ profile?.bio || '暂无简介' }}</p>
        <div class="contact-list">
          <div v-if="profile?.email" class="contact-item">
            <span class="label">邮箱</span>
            <a :href="'mailto:' + profile.email">{{ profile.email }}</a>
          </div>
          <div v-if="profile?.phone" class="contact-item">
            <span class="label">电话</span>
            <span>{{ profile.phone }}</span>
          </div>
          <div v-if="profile?.github" class="contact-item">
            <span class="label">GitHub</span>
            <a :href="profile.github" target="_blank" rel="noopener">{{ profile.github }}</a>
          </div>
        </div>
      </section>

      <!-- 基本信息 -->
      <section class="card">
        <h2>基本信息</h2>
        <div class="info-list">
          <div class="info-item">
            <span class="label">姓名</span>
            <span>{{ profile?.name || '-' }}</span>
          </div>
          <div class="info-item">
            <span class="label">求职意向</span>
            <span>{{ profile?.title || '-' }}</span>
          </div>
          <div v-if="profile?.school" class="info-item">
            <span class="label">学校</span>
            <span>{{ profile.school }}</span>
          </div>
          <div v-if="profile?.education" class="info-item">
            <span class="label">教育情况</span>
            <span>{{ profile.education }}</span>
          </div>
        </div>
      </section>
    </div>

    <!-- 项目/实习经历时间线 -->
    <section class="card experiences-section">
      <h2>项目 / 实习经历</h2>
      <div v-if="experiences.length" class="timeline">
        <div v-for="exp in experiences" :key="exp.id" class="timeline-item">
          <div class="timeline-marker">
            <span class="marker-dot"></span>
            <span class="marker-line"></span>
          </div>
          <div class="timeline-content">
            <div class="exp-head">
              <h3>{{ exp.title }}</h3>
              <span class="exp-type">{{ exp.type || '项目经历' }}</span>
            </div>
            <div class="exp-meta">
              <span v-if="exp.organization" class="meta-item">{{ exp.organization }}</span>
              <span v-if="exp.role" class="meta-item">{{ exp.role }}</span>
              <span class="meta-item period">{{ exp.startDate || '' }} — {{ exp.endDate || '' }}</span>
            </div>
            <p v-if="exp.description" class="exp-desc">{{ exp.description }}</p>
          </div>
        </div>
      </div>
      <p v-else class="empty">暂无经历数据</p>
    </section>

    <!-- 技能分类 -->
    <section class="card skills-section">
      <h2>技能专长</h2>
      <div v-for="(items, category) in groupedSkills" :key="category" class="skill-group">
        <h3>{{ category }}</h3>
        <div class="skills">
          <span v-for="skill in items" :key="skill.id" class="skill-tag">{{ skill.name }}</span>
        </div>
      </div>
      <p v-if="!skills.length" class="empty">暂无技能数据</p>
    </section>
  </div>
</template>

<style scoped>
.about { padding: 56px 24px 80px; }
.page-header { margin-bottom: 40px; }
.page-header h1 { font-size: 40px; margin: 0 0 8px; letter-spacing: -1px; }
.page-header .dot { color: var(--accent); }
.page-header p { color: var(--muted); margin: 0; }

.about-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 24px; margin-bottom: 24px; }
.card { background: #fff; border: 1px solid var(--border); border-radius: 10px; padding: 28px; }
.card h2 { font-size: 20px; margin: 0 0 20px; }
.bio { color: var(--muted); line-height: 1.9; margin: 0 0 24px; white-space: pre-line; }
.contact-list, .info-list { display: flex; flex-direction: column; gap: 14px; }
.contact-item, .info-item { display: flex; align-items: center; gap: 16px; font-size: 14px; }
.label { color: var(--muted); min-width: 64px; }
.contact-item a { color: var(--accent); word-break: break-all; }

/* 时间线 */
.experiences-section { margin-bottom: 24px; }
.timeline { display: flex; flex-direction: column; }
.timeline-item { display: flex; gap: 20px; }
.timeline-marker { position: relative; width: 14px; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; }
.marker-dot {
  width: 12px; height: 12px; border-radius: 50%;
  background: var(--accent); border: 3px solid #dbeafe; flex-shrink: 0; margin-top: 6px;
}
.marker-line { flex: 1; width: 2px; background: var(--border); margin-top: 4px; }
.timeline-item:last-child .marker-line { display: none; }
.timeline-content { flex: 1; padding-bottom: 28px; }
.exp-head { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
.exp-head h3 { margin: 0; font-size: 17px; }
.exp-type {
  font-size: 11px; padding: 3px 9px; border-radius: 12px;
  background: #eff6ff; color: var(--accent);
}
.exp-meta { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-bottom: 10px; }
.meta-item { font-size: 13px; color: var(--muted); }
.meta-item.period { color: var(--accent); }
.exp-desc { margin: 0; color: var(--muted); font-size: 14px; line-height: 1.8; white-space: pre-line; }

.skills-section { margin-top: 0; }
.skill-group { margin-bottom: 24px; }
.skill-group:last-child { margin-bottom: 0; }
.skill-group h3 { font-size: 15px; color: var(--muted); margin: 0 0 12px; font-weight: 500; }
.skills { display: flex; flex-wrap: wrap; gap: 10px; }
.skill-tag { padding: 8px 16px; background: #eff6ff; color: var(--accent); border-radius: 6px; font-size: 14px; }
.empty { color: var(--muted); }

@media (max-width: 768px) { .about-grid { grid-template-columns: 1fr; } }
</style>
