/**
 * API 请求封装
 */
const BASE_URL = 'http://localhost:18081'

function getToken() {
  return localStorage.getItem('dpm_token')
}

async function request(url, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(BASE_URL + url, {
    ...options,
    headers,
  })
  const data = await response.json()

  if (response.status === 401) {
    localStorage.removeItem('dpm_token')
    if (window.location.pathname.startsWith('/admin')) {
      window.location.href = '/login'
    }
    throw new Error(data.message || '登录已过期')
  }
  if (data.code !== 200) {
    throw new Error(data.message || '请求失败')
  }
  return data.data
}

// 文件上传专用（FormData，不能手动设 Content-Type）
async function uploadRequest(url, formData) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(BASE_URL + url, { method: 'POST', headers, body: formData })
  const data = await response.json()

  if (response.status === 401) {
    localStorage.removeItem('dpm_token')
    if (window.location.pathname.startsWith('/admin')) window.location.href = '/login'
    throw new Error(data.message || '登录已过期')
  }
  if (data.code !== 200) throw new Error(data.message || '上传失败')
  return data.data
}

// ---------- 前台公开接口 ----------
export const portfolioApi = {
  getProfile: () => request('/api/portfolio/profile'),
  getProjects: () => request('/api/portfolio/projects'),
  getSkills: () => request('/api/portfolio/skills'),
  getExperiences: () => request('/api/portfolio/experiences'),
  getAll: () => request('/api/portfolio/all'),
}

// ---------- 认证接口 ----------
export const authApi = {
  login: (username, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
}

// ---------- 后台管理接口 ----------
export const adminApi = {
  getStats: () => request('/api/admin/stats'),
  getProfile: () => request('/api/admin/profile'),
  saveProfile: (data) =>
    request('/api/admin/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  listProjects: () => request('/api/admin/projects'),
  createProject: (data) =>
    request('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateProject: (id, data) =>
    request(`/api/admin/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteProject: (id) => request(`/api/admin/projects/${id}`, { method: 'DELETE' }),
  listSkills: () => request('/api/admin/skills'),
  createSkill: (data) =>
    request('/api/admin/skills', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateSkill: (id, data) =>
    request(`/api/admin/skills/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteSkill: (id) => request(`/api/admin/skills/${id}`, { method: 'DELETE' }),
  changePassword: (oldPassword, newPassword) =>
    request('/api/admin/password/change', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
    }),

  // 修改登录账号名
  changeUsername: (newUsername, password) =>
    request('/api/admin/account/username', {
      method: 'PUT',
      body: JSON.stringify({ newUsername, password }),
    }),

  // 通用图片上传
  uploadImage: (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return uploadRequest('/api/admin/upload', fd)
  },

  // 经历管理
  listExperiences: () => request('/api/admin/experiences'),
  createExperience: (data) =>
    request('/api/admin/experiences', { method: 'POST', body: JSON.stringify(data) }),
  updateExperience: (id, data) =>
    request(`/api/admin/experiences/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteExperience: (id) => request(`/api/admin/experiences/${id}`, { method: 'DELETE' }),

  // 作品图片
  listProjectImages: (projectId) => request(`/api/admin/projects/${projectId}/images`),
  uploadProjectImage: (projectId, file) => {
    const fd = new FormData()
    fd.append('file', file)
    return uploadRequest(`/api/admin/projects/${projectId}/images`, fd)
  },
  deleteProjectImage: (imageId) => request(`/api/admin/projects/images/${imageId}`, { method: 'DELETE' }),
}
