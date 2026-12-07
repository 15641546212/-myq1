# 接口文档 · 酷我音乐

> 基址：`http://localhost:3005`
> 统一响应格式：`{ "code": 0, "message": "ok", "data": ... }`
> - `code = 0` 成功；`code = 1` 业务失败；`code = 401` 未登录
> - 鉴权接口需在请求头携带：`Authorization: Bearer <token>`

## 一、公开接口

### 1. 分类列表
`GET /api/categories`
- 响应 data：`[{ id, name, icon, color }]`

### 2. 歌曲列表（分页 + 分类筛选）
`GET /api/songs/list?page=1&size=8&categoryId=1`
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码，默认 1 |
| size | int | 否 | 每页条数，默认 8 |
| categoryId | int | 否 | 分类 ID，不传查全部 |
- 响应 data：`{ list, total, page, size, totalPages }`，list 每项含 `categoryName`、`categoryColor`

### 3. 歌曲详情
`GET /api/songs/detail?id=1`
- 响应 data：歌曲完整字段 + `related`（同分类推荐 4 首）

### 4. 搜索
`GET /api/songs/search?kw=晴天&page=1&size=10`
- 匹配字段：title / artist / album

### 5. 登录
`POST /api/user/login`
- 请求体：`{ "username": "admin", "password": "admin123" }`
- 响应 data：`{ "token": "...", "user": {...} }`

### 6. 注册（密码加盐加密存储）
`POST /api/user/register`
- 请求体：`{ "username", "password", "nickname", "email" }`

### 7. 仪表盘统计（图表数据）
`GET /api/admin/stat/overview`
- 响应 data：`{ totalSongs, totalUsers, totalCategories, totalPlays, songsByCategory[], last7Days[] }`

## 二、鉴权接口（需登录）

### 8. 当前用户信息
`GET /api/user/profile`

### 9. 退出登录
`POST /api/user/logout`

### 10. AI 音乐推荐（LLM 调用）
`POST /api/llm/recommend`
- 请求体：`{ "mood": "开心" }`
- 响应 data：`{ "mood", "recommendations": [...], "mock": false }`
- 后端代理调用大模型；未配置 `MYQ_LLM_KEY` 时降级为本地智能推荐

## 三、后台 CRUD（需登录）

### 歌曲
- 列表：`GET /api/admin/songs?page=1&size=8&kw=`
- 新增：`POST /api/admin/songs`，body：`{ title, artist, categoryId, duration, album, releaseDate, lyrics }`
- 修改：`PUT /api/admin/songs/:id`
- 删除：`DELETE /api/admin/songs/:id`

### 分类
- 列表：`GET /api/admin/categories`
- 新增：`POST /api/admin/categories`，body：`{ name, color, icon }`
- 修改：`PUT /api/admin/categories/:id`
- 删除：`DELETE /api/admin/categories/:id`

### 用户
- 列表：`GET /api/admin/users?page=1&size=8&kw=`
- 新增：`POST /api/admin/users`，body：`{ username, password, nickname, email }`
- 修改：`PUT /api/admin/users/:id`（传 password 则重新加密）
- 删除：`DELETE /api/admin/users/:id`（不可删除 id=1 超管）
