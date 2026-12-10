/*
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：routes/myq_kuwo —— 酷我音乐路由：把全部接口挂到 /api 前缀下，
        路径与前端 fetch 调用完全一致；公开接口与鉴权接口分离，
        async 方法统一捕获异常避免进程崩溃。
*/
const express = require('express');
const myq_router = express.Router();
const myq_c = require('../controllers/myq_kuwoController');
const { myq_auth, myq_ok, myq_fail } = require('../utils/myq_utils');

// 包装 async 控制器：捕获异常统一返回失败响应
function myq_wrap(myq_fn) {
  return (myq_req, myq_res) => {
    Promise.resolve(myq_fn(myq_req, myq_res)).catch((myq_err) => {
      console.error('[myq] 接口异常:', myq_err.message);
      myq_fail(myq_res, '服务器内部错误', 500);
    });
  };
}

/* ---------- 健康检查 ---------- */
myq_router.get('/health', (myq_req, myq_res) => myq_ok(myq_res, { status: 'running', port: 8607, service: 'kuwo-music' }));

/* ---------- 公开接口 ---------- */
myq_router.get('/categories', myq_wrap(myq_c.listCategories));
myq_router.get('/songs/list', myq_wrap(myq_c.listSongs));
myq_router.get('/songs/detail', myq_wrap(myq_c.songDetail));
myq_router.get('/songs/search', myq_wrap(myq_c.searchSongs));
myq_router.post('/user/login', myq_wrap(myq_c.login));
myq_router.post('/user/register', myq_wrap(myq_c.register));

/* ---------- 鉴权接口 ---------- */
myq_router.get('/user/profile', myq_auth, myq_wrap(myq_c.profile));
myq_router.post('/user/logout', myq_auth, myq_wrap(myq_c.logout));

/* ---------- 仪表盘统计（图表用，与原 kuwo 一致保持公开） ---------- */
myq_router.get('/admin/stat/overview', myq_wrap(myq_c.statOverview));

/* ---------- 后台 CRUD：歌曲（需登录） ---------- */
myq_router.get('/admin/songs', myq_auth, myq_wrap(myq_c.adminListSongs));
myq_router.post('/admin/songs', myq_auth, myq_wrap(myq_c.adminCreateSong));
myq_router.put('/admin/songs/:id', myq_auth, myq_wrap(myq_c.adminUpdateSong));
myq_router.delete('/admin/songs/:id', myq_auth, myq_wrap(myq_c.adminDeleteSong));

/* ---------- 后台 CRUD：分类（需登录） ---------- */
myq_router.get('/admin/categories', myq_auth, myq_wrap(myq_c.adminListCategories));
myq_router.post('/admin/categories', myq_auth, myq_wrap(myq_c.adminCreateCategory));
myq_router.put('/admin/categories/:id', myq_auth, myq_wrap(myq_c.adminUpdateCategory));
myq_router.delete('/admin/categories/:id', myq_auth, myq_wrap(myq_c.adminDeleteCategory));

/* ---------- 后台 CRUD：用户（需登录） ---------- */
myq_router.get('/admin/users', myq_auth, myq_wrap(myq_c.adminListUsers));
myq_router.post('/admin/users', myq_auth, myq_wrap(myq_c.adminCreateUser));
myq_router.put('/admin/users/:id', myq_auth, myq_wrap(myq_c.adminUpdateUser));
myq_router.delete('/admin/users/:id', myq_auth, myq_wrap(myq_c.adminDeleteUser));

/* ---------- LLM 推荐（需登录） ---------- */
myq_router.post('/llm/recommend', myq_auth, myq_wrap(myq_c.llmRecommend));

module.exports = myq_router;
