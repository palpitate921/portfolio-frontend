<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { adminApi } from '@/api'
import { compressImage } from '@/utils/image'

const form = ref({
  name: '', title: '', bio: '', avatar: '', email: '', phone: '', github: '', school: '', education: '',
})
const loading = ref(false)
const uploadingAvatar = ref(false)

// 账号改名
const accountForm = ref({ newUsername: '', password: '' })
const changingUsername = ref(false)

async function load() {
  loading.value = true
  try {
    form.value = await adminApi.getProfile()
    accountForm.value.newUsername = localStorage.getItem('dpm_username') || ''
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

async function save() {
  try {
    await adminApi.saveProfile(form.value)
    ElMessage.success('保存成功，前台已同步更新')
    load()
  } catch (e) {
    ElMessage.error(e.message)
  }
}

// 头像上传
async function onAvatarChange(uploadFile) {
  uploadingAvatar.value = true
  try {
    const raw = uploadFile.raw || uploadFile
    const compressed = await compressImage(raw)
    const result = await adminApi.uploadImage(compressed)
    form.value.avatar = result.fullUrl
    await adminApi.saveProfile(form.value)
    ElMessage.success('头像已更新')
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    uploadingAvatar.value = false
  }
}

// 修改登录账号
async function changeUsername() {
  if (!accountForm.value.newUsername.trim()) {
    ElMessage.warning('请输入新账号名')
    return
  }
  if (!accountForm.value.password) {
    ElMessage.warning('请输入原密码确认')
    return
  }
  changingUsername.value = true
  try {
    const result = await adminApi.changeUsername(
      accountForm.value.newUsername.trim(),
      accountForm.value.password
    )
    localStorage.setItem('dpm_username', result.username)
    accountForm.value.password = ''
    ElMessage.success('账号名已修改，请用新账号登录')
    // 账号改动后让 Token 失效，跳转登录页
    localStorage.removeItem('dpm_token')
    setTimeout(() => { window.location.href = '/login' }, 800)
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    changingUsername.value = false
  }
}

onMounted(load)
</script>

<template>
  <div>
    <div class="page-header">
      <h2>个人信息</h2>
      <el-button type="primary" @click="save" :loading="loading">保存</el-button>
    </div>
    <div class="card">
      <el-form :model="form" label-width="100px">
        <el-form-item label="头像">
          <div class="avatar-row">
            <el-avatar :size="72" :src="form.avatar || undefined">
              {{ form.name?.charAt(0) || '?' }}
            </el-avatar>
            <el-upload
              :show-file-list="false"
              :auto-upload="false"
              :on-change="onAvatarChange"
              accept="image/*"
            >
              <el-button :loading="uploadingAvatar">点击上传头像</el-button>
            </el-upload>
            <span class="hint">支持 jpg/png，≤10MB，上传后自动保存</span>
          </div>
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="求职意向">
          <el-input v-model="form.title" placeholder="如：Java 全栈开发工程师" />
        </el-form-item>
        <el-form-item label="个人简介">
          <el-input v-model="form.bio" type="textarea" :rows="5" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item label="电话">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="GitHub">
          <el-input v-model="form.github" />
        </el-form-item>
        <el-form-item label="学校">
          <el-input v-model="form.school" placeholder="如：浙江理工大学" />
        </el-form-item>
        <el-form-item label="教育情况">
          <el-input v-model="form.education" type="textarea" :rows="2" placeholder="如：工业设计专业本科，辅修计算机科学与技术" />
        </el-form-item>
      </el-form>
    </div>

    <!-- 登录账号设置 -->
    <div class="card account-card">
      <h3>登录账号设置</h3>
      <el-form :model="accountForm" label-width="100px">
        <el-form-item label="新账号名">
          <el-input v-model="accountForm.newUsername" placeholder="输入新的登录账号名" />
        </el-form-item>
        <el-form-item label="原密码">
          <el-input v-model="accountForm.password" type="password" show-password placeholder="输入当前密码以确认修改" />
        </el-form-item>
        <el-form-item>
          <el-button type="warning" :loading="changingUsername" @click="changeUsername">修改账号名</el-button>
          <span class="hint">修改后需要用新账号重新登录</span>
        </el-form-item>
      </el-form>
    </div>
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
.card {
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 24px;
  max-width: 720px;
  margin-bottom: 20px;
}
.account-card h3 { margin: 0 0 20px; font-size: 17px; }
.avatar-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.hint { color: var(--muted); font-size: 12px; }
</style>
