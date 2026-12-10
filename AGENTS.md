# AGENTS.md

> 本文件是马宇乾（学号 24001010607）项目的顶层开发规范，所有 Agent 会话在执行编码/构建任务前必须先查阅并遵守。
> 语言约定：本文件所有说明、检查条目统一使用简体中文；文件路径、HTML/CSS/JS 标识符保留英文原文，不做翻译。

---

## 一、项目结构与技术栈

### 整体结构
- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，**禁止**使用任何第三方库、框架、CDN 链接
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；`fonts/` 存放 iconfont 图标文件（如果有）
- 后端：`backend/` 目录，Node.js + Express，RESTful + MVC 风格
  - 所有接口以 `/api/` 为前缀
  - 端口固定为 **8607**
- 使用 `express.static` 托管 `frontend/` 静态资源目录
- 后端通过 `cors` 中间件开放全部跨域访问，本配置仅用于课程作业

### 后端依赖安装
- 预先将 npm 源切换为国内镜像：
  ```bash
  npm config set registry https://registry.npmmirror.com
  ```
- 后端依赖安装：`npm i <包名>`
- 后端启动：`cd backend && node server.js`，访问 `http://localhost:8607`

### 后端 MVC 目录约定
- `backend/server.js` —— 入口：注册中间件、挂载路由、启动监听
- `backend/routes/` —— 路由层，定义 `/api/*` 接口
- `backend/controllers/` —— 控制器层，处理请求、返回统一响应
- `backend/models/` —— 模型层，封装 MySQL 表操作
- `backend/config/` —— 配置（数据库连接等）
- `backend/.env` —— 数据库凭据（不入库）
- `backend/myq_interface.md` —— 接口文档（追加写入，禁覆盖）
- `backend/myq_database.md` —— 数据库变更 SQL 记录（追加写入，禁覆盖）

### 数据库
- MySQL（用户名 root、密码见 `backend/.env`）
- 数据库凭据写入 `backend/.env`，变量名：`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`
- **凭据不得出现在代码或 AGENTS.md 中**；`.env` 同时加入 `.gitignore`
- 根据后端要求自行建立和修改数据库表
- 每张表建立后，插入**至少 8 条**有真实业务意义的测试数据

`.env` 示例（值已脱敏，真实值写本地 `.env` 文件）：
```
DB_USER=root
DB_PASSWORD=<你的数据库密码>
DB_HOST=127.0.0.1
DB_NAME=<数据库名>
```

---

## 二、命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `myq_` 开头
- 每个文件头部包含注释块：
  - 姓名：马宇乾 | 学号：24001010607 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

HTML 头部示例：
```html
<!--
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：xxx 页面 —— 实现 xxx 交互/展示
-->
```

JS 函数注释示例：
```js
/* 姓名：马宇乾 | 学号：24001010607 | 时间：2026-12-10 | 大模型：Trae
   功能：myq_renderList —— 拉取列表数据并渲染到 DOM */
```

---

## 三、记录文件（一律追加写入，禁止覆盖已有内容）

1. **`mayuqian_prompt.md`**（项目根目录）
   - 每次向 AI 发出开发指令后，追加记录：`时间 | 提示词全文 | 大模型名称`
   - 提示词含敏感信息（密码、令牌等）必须先脱敏

2. **`backend/myq_interface.md`**
   - 每次创建或修改接口后，追加：
     `接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间`

3. **`backend/myq_database.md`**
   - 每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT）
   - 要求仅凭此文件即可在新机器上完整重建数据库

### 统一 JSON 响应格式
```json
{ "code": 0, "msg": "提示信息", "data": {} }
```
- `code = 0` 表示成功，非 0 表示失败

---

## 四、前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口
- 文件名包含 `detail` 的页面除外（detail 页面不需要在 `index.html` 加入口）

---

## 五、规则落实检查清单（缺失项补充）

> 对照本规范，以下配套物必须在仓库中存在；缺失则补建。本清单随仓库状态更新。

| 配套物 | 路径 | 要求 |
|--------|------|------|
| 前端目录骨架 | `frontend/css/`、`frontend/js/`、`frontend/fonts/`、`frontend/images/` | 子目录齐全，空目录保留 `.gitkeep` |
| 前端入口页 | `frontend/index.html` | 含页面超链接入口区，新建页面在此追加入口（detail 除外） |
| 后端目录 | `backend/` | 含 `server.js` 入口及 MVC 子目录 |
| 数据库凭据 | `backend/.env` | 含 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`，不入库 |
| 后端忽略 | `backend/.gitignore` | 忽略 `.env`、`node_modules/` |
| 接口文档 | `backend/myq_interface.md` | 追加写入，禁覆盖 |
| 数据库文档 | `backend/myq_database.md` | 追加写入，禁覆盖，可独立重建库 |
| 提示词日志 | `mayuqian_prompt.md`（根目录） | 追加写入，敏感信息脱敏 |
| 根忽略项 | 根 `.gitignore` | 追加 `backend/.env` 等忽略项 |

---

## 六、Git 约定
- 禁止强制推送（`--force`），除非用户明确授权重写历史
- 含敏感信息（密码、令牌）的内容不得入库；入库前务必检查
- 文档、说明、检查清单统一使用简体中文；代码标识符保留英文原文
