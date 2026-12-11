<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '@/api'
import { compressImage } from '@/utils/image'

const projects = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const editing = ref(false)
const form = ref({ title: '', summary: '', techStack: '', achievement: '', contribution: '', coverImage: '', sortOrder: 0 })

// 图片管理
const imageDialogVisible = ref(false)
const currentProject = ref(null)
const images = ref([])
const uploadingImage = ref(false)
const uploadFileList = ref([]) // el-upload 内部列表，上传后立即清空以便连续选图

async function load() {
  loading.value = true
  try {
    projects.value = await adminApi.listProjects()
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = false
  form.value = { title: '', summary: '', techStack: '', achievement: '', contribution: '', coverImage: '', sortOrder: 0 }
  dialogVisible.value = true
}

function openEdit(project) {
  editing.value = true
  form.value = { ...project }
  dialogVisible.value = true
}

async function save() {
  try {
    if (editing.value) {
      await adminApi.updateProject(form.value.id, form.value)
    } else {
      await adminApi.createProject(form.value)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    load()
  } catch (e) {
    ElMessage.error(e.message)
  }
}

async function remove(id) {
  try {
    await ElMessageBox.confirm('确定删除这个作品吗？相关图片也会一起删除。', '提示', { type: 'warning' })
    await adminApi.deleteProject(id)
    ElMessage.success('删除成功')
    load()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error(e.message)
  }
}

// ---------- 图片管理 ----------
async function openImages(project) {
  currentProject.value = project
  await loadImages(project.id)
  imageDialogVisible.value = true
}

async function loadImages(projectId) {
  try {
    images.value = await adminApi.listProjectImages(projectId)
  } catch (e) {
    ElMessage.error(e.message)
  }
}

// 手动上传：逐个压缩并上传，避免 el-upload 自动模式在多图时的隐患
async function onImageChange(uploadFile) {
  const raw = uploadFile.raw || uploadFile
  uploadingImage.value = true
  try {
    ElMessage.info('正在压缩并上传...')
    const compressed = await compressImage(raw)
    await adminApi.uploadProjectImage(currentProject.value.id, compressed)
    ElMessage.success('图片上传成功')
    await loadImages(currentProject.value.id)
    await load() // 刷新列表里的图片数
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    uploadingImage.value = false
    uploadFileList.value = [] // 清空，保证可以连续多次选择上传
  }
}

async function removeImage(imageId) {
  try {
    await ElMessageBox.confirm('确定删除这张图片吗？', '提示', { type: 'warning' })
    await adminApi.deleteProjectImage(imageId)
    ElMessage.success('已删除')
    await loadImages(currentProject.value.id)
    await load()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error(e.message)
  }
}

onMounted(load)
</script>

<template>
  <div>
    <div class="page-header">
      <h2>作品管理</h2>
      <el-button type="primary" @click="openCreate">+ 新增作品</el-button>
    </div>

    <el-table :data="projects" v-loading="loading" border style="width: 100%">
      <el-table-column prop="sortOrder" label="排序" width="70" />
      <el-table-column prop="title" label="作品名称" min-width="150" />
      <el-table-column prop="summary" label="简介" min-width="240" show-overflow-tooltip />
      <el-table-column prop="techStack" label="技术栈" min-width="160" show-overflow-tooltip />
      <el-table-column label="图片" width="90" align="center">
        <template #default="{ row }">
          <span class="img-count">{{ (row.images || []).length }} 张</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="230" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openImages(row)">图片</el-button>
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="remove(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 作品编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="editing ? '编辑作品' : '新增作品'" width="560px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="作品名称">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="简介">
          <el-input v-model="form.summary" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="技术栈">
          <el-input v-model="form.techStack" placeholder="如：Spring Boot, Vue 3" />
        </el-form-item>
        <el-form-item label="成果">
          <el-input v-model="form.achievement" type="textarea" :rows="3" placeholder="项目取得的成果，如：上线后日活提升 30%" />
        </el-form-item>
        <el-form-item label="我的作用">
          <el-input v-model="form.contribution" type="textarea" :rows="3" placeholder="你在其中承担的职责与发挥的作用" />
        </el-form-item>
        <el-form-item label="封面图 URL">
          <el-input v-model="form.coverImage" placeholder="可选，也可在图片管理中上传" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sortOrder" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>

    <!-- 图片管理对话框 -->
    <el-dialog v-model="imageDialogVisible" :title="`图片管理 - ${currentProject?.title || ''}`" width="760px">
      <div class="image-toolbar">
        <el-upload
          v-model:file-list="uploadFileList"
          :show-file-list="false"
          :auto-upload="false"
          :on-change="onImageChange"
          accept="image/*"
          multiple
        >
          <el-button type="primary" :loading="uploadingImage">+ 上传图片</el-button>
        </el-upload>
        <span class="hint">支持多选，上传时自动压缩（长边≤1600px），前台按上传顺序展示</span>
      </div>

      <div v-if="images.length" class="image-grid">
        <div v-for="img in images" :key="img.id" class="image-item">
          <img :src="img.imageUrl.startsWith('http') ? img.imageUrl : 'http://localhost:18081' + img.imageUrl" alt="作品图片" />
          <el-button size="small" type="danger" class="del-btn" @click="removeImage(img.id)">删除</el-button>
        </div>
      </div>
      <el-empty v-else description="暂无图片，点击上方按钮上传" />
    </el-dialog>
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.page-header h2 { margin: 0; font-size: 22px; }
.img-count { color: var(--accent); font-size: 13px; }
.image-toolbar { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.hint { color: var(--muted); font-size: 12px; }
.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 14px;
}
.image-item {
  position: relative;
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: var(--bg-soft);
}
.image-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
.del-btn {
  position: absolute;
  top: 6px;
  right: 6px;
  opacity: 0.9;
}
</style>
