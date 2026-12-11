<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '@/api'

const experiences = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const editing = ref(false)
const form = ref(emptyForm())

function emptyForm() {
  return { type: '项目经历', title: '', role: '', organization: '', startDate: '', endDate: '', description: '', sortOrder: 0 }
}

async function load() {
  loading.value = true
  try {
    experiences.value = await adminApi.listExperiences()
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = false
  form.value = emptyForm()
  dialogVisible.value = true
}

function openEdit(item) {
  editing.value = true
  form.value = { ...item }
  dialogVisible.value = true
}

async function save() {
  if (!form.value.title?.trim()) {
    ElMessage.warning('请填写名称')
    return
  }
  try {
    if (editing.value) {
      await adminApi.updateExperience(form.value.id, form.value)
    } else {
      await adminApi.createExperience(form.value)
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
    await ElMessageBox.confirm('确定删除这条经历吗？', '提示', { type: 'warning' })
    await adminApi.deleteExperience(id)
    ElMessage.success('删除成功')
    load()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error(e.message)
  }
}

onMounted(load)
</script>

<template>
  <div>
    <div class="page-header">
      <h2>项目/实习经历</h2>
      <el-button type="primary" @click="openCreate">+ 新增经历</el-button>
    </div>

    <el-table :data="experiences" v-loading="loading" border style="width: 100%">
      <el-table-column prop="sortOrder" label="排序" width="70" />
      <el-table-column prop="type" label="类型" width="110">
        <template #default="{ row }">
          <el-tag size="small" :type="row.type === '实习经历' ? 'warning' : row.type === '工作经历' ? 'info' : 'primary'">
            {{ row.type }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="title" label="名称" min-width="150" />
      <el-table-column prop="organization" label="组织/公司" min-width="140" />
      <el-table-column label="时间" width="160">
        <template #default="{ row }">{{ row.startDate }} ~ {{ row.endDate }}</template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="remove(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="editing ? '编辑经历' : '新增经历'" width="620px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="类型">
          <el-select v-model="form.type" placeholder="请选择">
            <el-option label="项目经历" value="项目经历" />
            <el-option label="实习经历" value="实习经历" />
            <el-option label="工作经历" value="工作经历" />
            <el-option label="教育经历" value="教育经历" />
          </el-select>
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="form.title" placeholder="如：后端开发实习生 / 个人作品集网站" />
        </el-form-item>
        <el-form-item label="角色/职位">
          <el-input v-model="form.role" placeholder="如：后端开发工程师" />
        </el-form-item>
        <el-form-item label="组织/公司">
          <el-input v-model="form.organization" placeholder="公司名或'个人项目'" />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-input v-model="form.startDate" placeholder="如：2024.07" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-input v-model="form.endDate" placeholder="如：2024.12 或 至今" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="做了什么、用了什么技术、取得什么成果" />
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
</style>
