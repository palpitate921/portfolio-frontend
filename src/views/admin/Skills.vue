<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '@/api'

const skills = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const editing = ref(false)
const form = ref({ name: '', category: '', sortOrder: 0 })

async function load() {
  loading.value = true
  try {
    skills.value = await adminApi.listSkills()
  } catch (e) {
    ElMessage.error(e.message)
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editing.value = false
  form.value = { name: '', category: '', sortOrder: 0 }
  dialogVisible.value = true
}

function openEdit(skill) {
  editing.value = true
  form.value = { ...skill }
  dialogVisible.value = true
}

async function save() {
  try {
    if (editing.value) {
      await adminApi.updateSkill(form.value.id, form.value)
    } else {
      await adminApi.createSkill(form.value)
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
    await ElMessageBox.confirm('确定删除这个技能吗？', '提示', { type: 'warning' })
    await adminApi.deleteSkill(id)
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
      <h2>技能管理</h2>
      <el-button type="primary" @click="openCreate">+ 新增技能</el-button>
    </div>

    <el-table :data="skills" v-loading="loading" border style="width: 100%">
      <el-table-column prop="sortOrder" label="排序" width="80" />
      <el-table-column prop="name" label="技能名称" min-width="160" />
      <el-table-column prop="category" label="分类" min-width="160" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="remove(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="editing ? '编辑技能' : '新增技能'" width="480px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="技能名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="form.category" placeholder="如：后端开发" />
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

.page-header h2 {
  margin: 0;
  font-size: 22px;
}
</style>
