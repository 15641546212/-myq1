# 酷我音乐 · 三级项目

> 作者：马宇乾（24001010607）· 高级网页设计 I 三级项目实战

一个仿酷我音乐 App 的前后端分离网站，覆盖前台展示、登录注册、个人中心、搜索、后台 CRUD 管理、仪表盘图表与 AI 音乐推荐。

## ✨ 功能特性

| 模块 | 说明 |
|------|------|
| 前台页面 | 首页、分类列表、歌曲详情、登录、注册、个人中心、搜索、关于（≥8 页） |
| 数据接口 | 列表/详情/搜索/登录/注册/统计，RESTful 统一响应 `{code,message,data}`（≥5 接口） |
| 登录鉴权 | Token 鉴权、登录态保持、密码加盐加密、图形验证码、401 拦截 |
| 后台管理 | 歌曲/分类/用户 3 实体 CRUD + 搜索 + 分页，ECharts 仪表盘（接口真实数据驱动） |
| JS 效果 | 轮播图、tab 选项卡、滚动监听吸顶、本地存储、表单校验、搜索过滤（≥6 个） |
| 动画 | canvas 粒子背景、transition 卡片悬停、animation 淡入（≥3 处） |
| LLM | AI 音乐推荐，后端代理调用大模型（不暴露 API Key），无 Key 时降级本地推荐 |

## 🚀 快速开始

```bash
# 1. 安装后端依赖
cd kuwo/backend
npm install

# 2. 启动服务器（端口 8607）
node server.js

# 3. 浏览器访问
http://localhost:8607
```

## 🧪 实验环境

| 项 | 说明 |
|----|------|
| 操作系统 | Windows 10/11（或任意支持 Node.js 的系统） |
| 运行时 | Node.js 16+（建议 18+）、npm |
| 后端框架 | Express 4.x，本地 JSON 文件存储（无需安装数据库） |
| 前端 | HTML5 + CSS3 + 原生 JavaScript（ES6+），浏览器直接运行 |
| 启动方式 | 使用相对路径：进入项目根目录后执行 `cd kuwo/backend` → `npm install` → `node server.js`，端口 8607 |
| 访问地址 | `http://localhost:8607`（后端同时托管前端静态文件，根路径直接打开首页，无需拼 /index.html） |

> 说明：本项目所有路径均使用相对路径，不依赖特定盘符（如 C:），将项目复制到任意目录后均可按上述方式直接运行。

## 🔑 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |
| 普通用户 | myqtest | test123 |

## 🛠 技术栈

- **前端**：HTML5 + CSS3（变量/Grid/Flex）+ 原生 JavaScript（ES6+ / fetch）
- **轮播**：Swiper（本地化）
- **图表**：ECharts（本地化）
- **后端**：Node.js + Express，本地 JSON 文件存储
- **鉴权**：HMAC Token + SHA256 加盐密码
- **版本**：Git

## 📁 目录结构

```
kuwo/
├── index.html / list.html / detail.html / login.html / register.html
├── profile.html / search.html / about.html / admin.html
├── css/myq_style.css
├── js/myq_common.js
├── lib/        Swiper + ECharts（本地）
├── fonts/      iconfont（本地）
├── images/     封面图（本地）
├── backend/    server.js + data/db.json + package.json
├── docs/       interface.md（接口文档）、database.md（数据库文档）
└── agents.md
```

## 📄 文档

- [接口文档](docs/interface.md)
- [数据库文档](docs/database.md)
