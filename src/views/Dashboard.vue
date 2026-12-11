<script setup>
import { ElMessage } from 'element-plus'

function testBackend() {
  fetch('http://localhost:18081/api/health')
    .then((res) => res.json())
    .then((data) => {
      ElMessage.success(`后端连接成功：${data.message}`)
    })
    .catch(() => {
      ElMessage.error('后端连接失败，请检查服务是否启动')
    })
}
</script>

<template>
  <div>
    <el-card>
      <template #header>
        <div class="card-header">
          <span>系统首页</span>
        </div>
      </template>
      <p>DPM 项目进度管理系统 — 前端布局与导航已就绪。</p>
      <p>业务模块将在后续步骤中逐步开发。</p>
      <el-button type="primary" @click="testBackend">测试后端连接</el-button>
    </el-card>
  </div>
</template>

<style scoped>
.card-header {
  font-weight: bold;
}
p {
  color: #606266;
  line-height: 1.8;
}
</style>
