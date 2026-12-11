# 个人作品集网站 · 前端

一个用于求职展示的个人作品集网站，包含公开的前台展示页和需要登录的后台内容管理页。前台资料、作品、技能、经历均由后端接口提供，可在后台直接维护。

## 技术栈

- Vue 3.5
- Vite 8
- Vue Router 5
- Pinia 4
- Element Plus 2.14
- 原生 Fetch 封装的 API 层

## 页面

**前台（公开）**

| 路由 | 页面 | 内容 |
| --- | --- | --- |
| `/` | 首页 | 个人简介、头像、作品预览 |
| `/about` | 关于我 | 个人经历、教育背景、技能 |
| `/projects` | 项目作品 | 作品列表、成果与作用、多图轮播 |

**后台（需登录）**

| 路由 | 页面 |
| --- | --- |
| `/admin` | 仪表盘 |
| `/admin/projects` | 作品管理（含成果、作用、多图上传） |
| `/admin/experiences` | 项目 / 实习经历管理 |
| `/admin/skills` | 技能管理 |
| `/admin/profile` | 个人信息、头像、登录账号名 |
| `/admin/password` | 修改密码 |
| `/login` | 管理登录 |

后台路由通过路由守卫检查 `localStorage` 中的 Token，未登录自动跳转登录页。

## 本地运行

需要 Node.js 22.18+ 或 24.12+。

```bash
npm install
npm run dev
```

浏览器访问 `http://localhost:5173`。

前端默认请求 `http://localhost:18081`，使用前请启动对应的后端仓库。接口地址统一定义在 `src/api/index.js` 的 `BASE_URL`，部署时改这一处即可。

生产构建：

```bash
npm run build
```

产物在 `dist/`，已被 `.gitignore` 忽略，不会提交到仓库。

## 目录结构

```
src/
├── api/          # 前台 / 后台接口封装、Token 注入、文件上传
├── layout/       # 前台与后台的整体布局
├── router/       # 路由与登录守卫
├── stores/       # Pinia 状态
├── utils/        # 图片压缩工具
└── views/
    ├── portfolio/  # 前台页面
    ├── admin/      # 后台管理页面
    └── login/      # 登录页
```

## 实现说明

- 图片上传前在浏览器端用 Canvas 等比压缩，长边超过 1600px 时缩小，JPEG 质量约 82%，避免原图体积过大。
- 作品图片逐张上传并即时清空上传列表，避免多图上传时的状态残留。
- 后台接口在请求头携带 `Bearer Token`，收到 401 时清除本地 Token 并跳转登录页。
- 前台图片地址拼接与接口地址集中在少数几个文件，部署到公网时改为同源路径即可。

<!--
## 界面截图

将截图放到 docs/ 目录后，取消下面的注释即可展示：

![首页](docs/home.png)
![作品页](docs/projects.png)
![后台作品管理](docs/admin-projects.png)
-->
