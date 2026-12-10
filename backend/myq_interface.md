<!--
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：backend 接口文档 —— 记录所有 /api/ 接口的路径、方法、参数与响应
-->
# backend/myq_interface.md

> 用途：每次创建或修改接口后，**追加**以下信息，禁止覆盖已有内容。
> 记录项：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间

---

## 接口清单（按新增顺序追加）

| 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间 |
|---------|----------|-------------------|------------------------|---------|
| （示例）/api/myq_demo/list | GET | `page=1&size=10` | `{"code":0,"msg":"ok","data":{"list":[],"total":0}}` | 2026-12-10 |

> 说明：上表首行为格式示例，新增真实接口时在下方**追加新行**，勿删除示例可一并保留或替换。

### 2026-12-10 文章模块接口（myq_article）

| 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间 |
|---------|----------|-------------------|------------------------|---------|
| `/api/health` | GET | 无 | `{"code":0,"msg":"ok","data":{"status":"running","port":8607}}` | 2026-12-10 |
| `/api/articles` | GET | Query：`keyword`（可选，模糊搜索标题）。示例：`/api/articles?keyword=MySQL` | `{"code":0,"msg":"ok","data":{"list":[{"myq_id":1,"myq_title":"...","myq_content":"...","myq_author":"...","myq_created_at":"..."}],"total":8}}` | 2026-12-10 |
| `/api/articles/:id` | GET | Path：`id`。示例：`/api/articles/1` | `{"code":0,"msg":"ok","data":{"myq_id":1,"myq_title":"...","myq_content":"...","myq_author":"...","myq_created_at":"..."}}` | 2026-12-10 |
| `/api/articles` | POST | Body JSON：`{"myq_title":"标题","myq_content":"内容","myq_author":"作者"}` | `{"code":0,"msg":"新增成功","data":{"myq_id":9}}` | 2026-12-10 |

> 统一响应：`code=0` 成功，非 0 失败；404 文章不存在返回 `{"code":404,"msg":"文章不存在","data":null}`。

---

### 2026-12-10 酷我音乐接口（全量迁移到 MySQL，替换文章示例）

> 数据来源：MySQL 库 `myq_db`，表 `myq_category` / `myq_song` / `myq_user`（字段均 `myq_` 前缀，接口返回时映射为驼峰字段）。
> 统一响应：`{ "code": 0, "msg": "提示信息", "data": {...} }`（兼容字段 `message`，值同 `msg`）；`code=0` 成功，非 0 失败。
> 鉴权接口需在请求头带 `Authorization: Bearer <token>`，未登录返回 `code=401`。

| 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间 |
|---------|----------|-------------------|------------------------|---------|
| `/api/health` | GET | 无 | `{"code":0,"msg":"ok","data":{"status":"running","port":8607,"service":"kuwo-music"}}` | 2026-12-10 |
| `/api/categories` | GET | 无 | `{"code":0,"msg":"ok","data":[{"id":1,"name":"流行","icon":"icon-liuxing","color":"#ff6a00"}]}` | 2026-12-10 |
| `/api/songs/list` | GET | Query：`page`、`size`、`categoryId`（可选）。示例：`/api/songs/list?page=1&size=10&categoryId=1` | `{"code":0,"msg":"ok","data":{"list":[{"id":1,"title":"晴天","artist":"周杰伦","categoryId":1,"cover":"cover_1.jpg","duration":"04:29","album":"叶惠美","plays":9823000,"likes":45200,"releaseDate":"2003-07-31","categoryName":"流行","categoryColor":"#ff6a00"}],"total":24,"page":1,"size":10,"totalPages":3}}` | 2026-12-10 |
| `/api/songs/detail` | GET | Query：`id`。示例：`/api/songs/detail?id=1` | `{"code":0,"msg":"ok","data":{"id":1,"title":"晴天",...,"related":[{...}]}}` | 2026-12-10 |
| `/api/songs/search` | GET | Query：`kw`、`page`、`size`。示例：`/api/songs/search?kw=晴天` | `{"code":0,"msg":"ok","data":{"list":[...],"total":1,"kw":"晴天",...}}` | 2026-12-10 |
| `/api/user/login` | POST | Body JSON：`{"username":"admin","password":"admin123"}` | `{"code":0,"msg":"登录成功","data":{"token":"xxx","user":{"id":1,"username":"admin","nickname":"管理员","role":"admin"}}}` | 2026-12-10 |
| `/api/user/register` | POST | Body JSON：`{"username":"u1","password":"123456","nickname":"昵称","email":"u1@kuwo.com"}` | `{"code":0,"msg":"注册成功","data":{"user":{"id":9,"username":"u1","nickname":"昵称","role":"user"}}}` | 2026-12-10 |
| `/api/user/profile` | GET | Header：`Authorization: Bearer <token>` | `{"code":0,"msg":"ok","data":{"id":1,"username":"admin","nickname":"管理员","role":"admin"}}` | 2026-12-10 |
| `/api/user/logout` | POST | Header：`Authorization: Bearer <token>` | `{"code":0,"msg":"已退出登录","data":null}` | 2026-12-10 |
| `/api/admin/stat/overview` | GET | 无 | `{"code":0,"msg":"ok","data":{"totalSongs":24,"totalUsers":8,"totalCategories":8,"totalPlays":...,"songsByCategory":[{"name":"流行","value":3,"color":"#ff6a00"}],"last7Days":[{"date":"12-4","count":5}]}}` | 2026-12-10 |
| `/api/admin/songs` | GET | 鉴权；Query：`kw`、`page`、`size` | `{"code":0,"msg":"ok","data":{"list":[...],"total":24,...}}` | 2026-12-10 |
| `/api/admin/songs` | POST | 鉴权；Body JSON：`{"title":"新歌","artist":"歌手","categoryId":1,"cover":"cover_1.jpg","duration":"03:00","album":"专辑","releaseDate":"2026-12-10","lyrics":"歌词"}` | `{"code":0,"msg":"新增成功","data":{"id":25,...}}` | 2026-12-10 |
| `/api/admin/songs/:id` | PUT | 鉴权；Path `id`；Body JSON 同上（部分字段） | `{"code":0,"msg":"修改成功","data":{"id":1,...}}` | 2026-12-10 |
| `/api/admin/songs/:id` | DELETE | 鉴权；Path `id` | `{"code":0,"msg":"删除成功","data":null}` | 2026-12-10 |
| `/api/admin/categories` | GET | 鉴权 | `{"code":0,"msg":"ok","data":[{...}]}` | 2026-12-10 |
| `/api/admin/categories` | POST | 鉴权；Body：`{"name":"新分类","icon":"icon-x","color":"#ff6a00"}` | `{"code":0,"msg":"新增成功","data":{"id":9,...}}` | 2026-12-10 |
| `/api/admin/categories/:id` | PUT | 鉴权；Path `id` | `{"code":0,"msg":"修改成功","data":{...}}` | 2026-12-10 |
| `/api/admin/categories/:id` | DELETE | 鉴权；Path `id` | `{"code":0,"msg":"删除成功","data":null}` | 2026-12-10 |
| `/api/admin/users` | GET | 鉴权；Query：`kw`、`page`、`size` | `{"code":0,"msg":"ok","data":{"list":[...],"total":8,...}}` | 2026-12-10 |
| `/api/admin/users` | POST | 鉴权；Body：`{"username":"u2","password":"123456","nickname":"...","email":"..."}` | `{"code":0,"msg":"新增成功","data":{...}}` | 2026-12-10 |
| `/api/admin/users/:id` | PUT | 鉴权；Path `id`；Body（可选 `password`） | `{"code":0,"msg":"修改成功","data":null}` | 2026-12-10 |
| `/api/admin/users/:id` | DELETE | 鉴权；Path `id`（id=1 超级管理员不可删） | `{"code":0,"msg":"删除成功","data":null}` | 2026-12-10 |
| `/api/llm/recommend` | POST | 鉴权；Body：`{"mood":"开心"}`；无 LLM key 时降级本地推荐 | `{"code":0,"msg":"ok","data":{"mood":"开心","recommendations":[{...}],"mock":true}}` | 2026-12-10 |

> 测试账号：`admin / admin123`（管理员）、`myqtest / test123`、`zhangsan~sunba / 123456`。
