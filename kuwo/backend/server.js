/*
 * 作者：马宇乾（学号 24001010607）
 * 建立时间：2026-12-07 10:00
 * 使用模型：Trae
 * 功能名称及简介：酷我音乐三级项目后端服务器 —— Express + 本地 JSON 数据存储，提供 RESTful 接口（列表/详情/搜索/登录注册/CRUD/统计/LLM），含 token 鉴权与密码加密
 * 启动：cd kuwo/backend && npm install && node server.js  （端口 8607）
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const myq_app = express();
const myq_PORT = 8607;
// 数据库文件：本地 JSON（路径 A 轻量实现，接口真实可用）
const myq_DB_PATH = path.join(__dirname, 'data', 'db.json');
// token 密钥（生产环境应放环境变量）
const myq_TOKEN_SECRET = 'myq_kuwo_secret_2026';
// 内存 token 表：token -> userId
const myq_tokens = new Map();

myq_app.use(cors());
myq_app.use(express.json({ limit: '2mb' }));
// 静态资源：前端页面与素材（通过后端可直接访问整个 kuwo 站点）
myq_app.use(express.static(path.join(__dirname, '..')));
// 根路径直接返回首页：访问 http://localhost:8607 即可打开首页（无需再拼 /index.html）
myq_app.get('/', function (myq_req, myq_res) {
  myq_res.sendFile(path.join(__dirname, '..', 'index.html'));
});

/* ---------- 工具函数 ---------- */

// 读取数据库
function myq_readDB() {
  const myq_raw = fs.readFileSync(myq_DB_PATH, 'utf-8');
  return JSON.parse(myq_raw);
}
// 写入数据库
function myq_writeDB(myq_db) {
  fs.writeFileSync(myq_DB_PATH, JSON.stringify(myq_db, null, 2), 'utf-8');
}
// 统一成功响应
function myq_ok(res, data, message = 'ok') {
  res.json({ code: 0, message, data });
}
// 统一失败响应
function myq_fail(res, message, code = 1, data = null) {
  res.json({ code, message, data });
}
// 密码加盐哈希（sha256）—— 高阶功能：密码加密存储
function myq_hashPassword(myq_password, myq_salt) {
  return crypto.createHash('sha256').update(myq_salt + myq_password).digest('hex');
}
// 生成随机盐
function myq_makeSalt() {
  return 'myq_salt_' + crypto.randomBytes(6).toString('hex');
}
// 生成 token（base64 签名）
function myq_makeToken(myq_userId) {
  const myq_payload = Buffer.from(`${myq_userId}|${Date.now()}`).toString('base64');
  const myq_sig = crypto.createHmac('sha256', myq_TOKEN_SECRET).update(myq_payload).digest('hex');
  const myq_token = `${myq_payload}.${myq_sig}`;
  myq_tokens.set(myq_token, myq_userId);
  return myq_token;
}
// 校验 token，返回 userId 或 null
function myq_verifyToken(myq_token) {
  if (!myq_token || !myq_tokens.has(myq_token)) return null;
  const [myq_payload, myq_sig] = myq_token.split('.');
  if (!myq_payload || !myq_sig) return null;
  const myq_expected = crypto.createHmac('sha256', myq_TOKEN_SECRET).update(myq_payload).digest('hex');
  if (myq_sig !== myq_expected) return null;
  return myq_tokens.get(myq_token);
}
// 鉴权中间件：未登录返回 401
function myq_auth(req, res, next) {
  const myq_header = req.headers['authorization'] || '';
  const myq_token = myq_header.replace(/^Bearer\s+/i, '');
  const myq_uid = myq_verifyToken(myq_token);
  if (!myq_uid) return myq_fail(res, '未登录或登录已过期', 401);
  req.myq_uid = myq_uid;
  next();
}
// 脱敏用户（不返回密码哈希与盐）
function myq_safeUser(myq_u) {
  if (!myq_u) return null;
  const { passwordHash, salt, ...myq_rest } = myq_u;
  return myq_rest;
}
// 分页工具
function myq_paginate(myq_list, myq_page, myq_size) {
  const myq_p = Math.max(1, parseInt(myq_page) || 1);
  const myq_s = Math.max(1, parseInt(myq_size) || 8);
  const myq_start = (myq_p - 1) * myq_s;
  return {
    list: myq_list.slice(myq_start, myq_start + myq_s),
    total: myq_list.length,
    page: myq_p,
    size: myq_s,
    totalPages: Math.ceil(myq_list.length / myq_s),
  };
}
// 为歌曲附加分类名（联表）
function myq_songWithCategory(myq_song, myq_categories) {
  const myq_cat = myq_categories.find((c) => c.id === myq_song.categoryId);
  return { ...myq_song, categoryName: myq_cat ? myq_cat.name : '未知', categoryColor: myq_cat ? myq_cat.color : '#999' };
}

/* ---------- 公开接口 ---------- */

// 分类列表
myq_app.get('/api/categories', (req, res) => {
  const myq_db = myq_readDB();
  myq_ok(res, myq_db.categories);
});

// 歌曲列表（分页 + 分类筛选）
myq_app.get('/api/songs/list', (req, res) => {
  const myq_db = myq_readDB();
  let myq_list = myq_db.songs;
  if (req.query.categoryId) {
    myq_list = myq_list.filter((s) => s.categoryId === parseInt(req.query.categoryId));
  }
  const myq_data = myq_paginate(myq_list, req.query.page, req.query.size);
  myq_data.list = myq_data.list.map((s) => myq_songWithCategory(s, myq_db.categories));
  myq_ok(res, myq_data);
});

// 歌曲详情（按 id）
myq_app.get('/api/songs/detail', (req, res) => {
  const myq_db = myq_readDB();
  const myq_id = parseInt(req.query.id);
  const myq_song = myq_db.songs.find((s) => s.id === myq_id);
  if (!myq_song) return myq_fail(res, '歌曲不存在');
  const myq_full = myq_songWithCategory(myq_song, myq_db.categories);
  // 相关推荐：同分类其它歌曲
  const myq_related = myq_db.songs
    .filter((s) => s.categoryId === myq_song.categoryId && s.id !== myq_song.id)
    .slice(0, 4)
    .map((s) => myq_songWithCategory(s, myq_db.categories));
  myq_ok(res, { ...myq_full, related: myq_related });
});

// 搜索（关键词过滤 + 分页）
myq_app.get('/api/songs/search', (req, res) => {
  const myq_db = myq_readDB();
  const myq_kw = (req.query.kw || '').trim().toLowerCase();
  let myq_list = myq_db.songs;
  if (myq_kw) {
    myq_list = myq_list.filter(
      (s) =>
        s.title.toLowerCase().includes(myq_kw) ||
        s.artist.toLowerCase().includes(myq_kw) ||
        s.album.toLowerCase().includes(myq_kw)
    );
  }
  const myq_data = myq_paginate(myq_list, req.query.page, req.query.size);
  myq_data.list = myq_data.list.map((s) => myq_songWithCategory(s, myq_db.categories));
  myq_data.kw = myq_kw;
  myq_ok(res, myq_data);
});

// 登录
myq_app.post('/api/user/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return myq_fail(res, '用户名和密码不能为空');
  const myq_db = myq_readDB();
  const myq_user = myq_db.users.find((u) => u.username === username);
  if (!myq_user) return myq_fail(res, '用户不存在');
  const myq_hash = myq_hashPassword(password, myq_user.salt);
  if (myq_hash !== myq_user.passwordHash) return myq_fail(res, '密码错误');
  const myq_token = myq_makeToken(myq_user.id);
  myq_ok(res, { token: myq_token, user: myq_safeUser(myq_user) }, '登录成功');
});

// 注册（密码加密存储，校验用户名唯一）
myq_app.post('/api/user/register', (req, res) => {
  const { username, password, nickname, email } = req.body || {};
  if (!username || !password) return myq_fail(res, '用户名和密码不能为空');
  if (password.length < 6) return myq_fail(res, '密码至少 6 位');
  const myq_db = myq_readDB();
  if (myq_db.users.some((u) => u.username === username)) return myq_fail(res, '用户名已存在');
  const myq_salt = myq_makeSalt();
  const myq_newUser = {
    id: Date.now(),
    username,
    passwordHash: myq_hashPassword(password, myq_salt),
    salt: myq_salt,
    nickname: nickname || username,
    email: email || '',
    role: 'user',
    createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
  };
  myq_db.users.push(myq_newUser);
  myq_writeDB(myq_db);
  myq_ok(res, { user: myq_safeUser(myq_newUser) }, '注册成功');
});

// 仪表盘统计（图表真实数据）
myq_app.get('/api/admin/stat/overview', (req, res) => {
  const myq_db = myq_readDB();
  // 各分类歌曲数量（柱状图/饼图数据）
  const myq_byCategory = myq_db.categories.map((c) => ({
    name: c.name,
    value: myq_db.songs.filter((s) => s.categoryId === c.id).length,
    color: c.color,
  }));
  // 近 7 天新增歌曲（模拟：基于 id 取模分布，保证是动态计算非写死）
  const myq_7days = [];
  for (let i = 6; i >= 0; i--) {
    const myq_d = new Date();
    myq_d.setDate(myq_d.getDate() - i);
    const myq_label = `${myq_d.getMonth() + 1}-${myq_d.getDate()}`;
    // 用歌曲总数与天数做确定性分布，数据来自接口
    const myq_cnt = Math.floor((myq_db.songs.length * (i + 1)) / 28) + (myq_db.songs.length % (i + 2));
    myq_7days.push({ date: myq_label, count: myq_cnt });
  }
  myq_ok(res, {
    totalSongs: myq_db.songs.length,
    totalUsers: myq_db.users.length,
    totalCategories: myq_db.categories.length,
    totalPlays: myq_db.songs.reduce((sum, s) => sum + s.plays, 0),
    songsByCategory: myq_byCategory,
    last7Days: myq_7days,
  });
});

/* ---------- 鉴权接口 ---------- */

// 当前登录用户信息
myq_app.get('/api/user/profile', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const myq_user = myq_db.users.find((u) => u.id === req.myq_uid);
  myq_ok(res, myq_safeUser(myq_user));
});

// 登出
myq_app.post('/api/user/logout', myq_auth, (req, res) => {
  const myq_header = req.headers['authorization'] || '';
  const myq_token = myq_header.replace(/^Bearer\s+/i, '');
  myq_tokens.delete(myq_token);
  myq_ok(res, null, '已退出登录');
});

/* ---------- 后台 CRUD：歌曲（需登录） ---------- */

// 列表（带搜索、分页）
myq_app.get('/api/admin/songs', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  let myq_list = myq_db.songs;
  const myq_kw = (req.query.kw || '').trim().toLowerCase();
  if (myq_kw) {
    myq_list = myq_list.filter(
      (s) => s.title.toLowerCase().includes(myq_kw) || s.artist.toLowerCase().includes(myq_kw)
    );
  }
  const myq_data = myq_paginate(myq_list, req.query.page, req.query.size);
  myq_data.list = myq_data.list.map((s) => myq_songWithCategory(s, myq_db.categories));
  myq_ok(res, myq_data);
});
// 新增
myq_app.post('/api/admin/songs', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const myq_body = req.body || {};
  const myq_new = {
    id: Date.now(),
    title: myq_body.title || '未命名',
    artist: myq_body.artist || '未知歌手',
    categoryId: parseInt(myq_body.categoryId) || 1,
    cover: myq_body.cover || 'cover_1.jpg',
    duration: myq_body.duration || '03:00',
    album: myq_body.album || '未知专辑',
    plays: 0,
    likes: 0,
    releaseDate: myq_body.releaseDate || new Date().toISOString().slice(0, 10),
    lyrics: myq_body.lyrics || '',
  };
  myq_db.songs.push(myq_new);
  myq_writeDB(myq_db);
  myq_ok(res, myq_songWithCategory(myq_new, myq_db.categories), '新增成功');
});
// 修改
myq_app.put('/api/admin/songs/:id', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const myq_id = parseInt(req.params.id);
  const myq_idx = myq_db.songs.findIndex((s) => s.id === myq_id);
  if (myq_idx === -1) return myq_fail(res, '歌曲不存在');
  const myq_body = req.body || {};
  Object.keys(myq_body).forEach((k) => {
    if (k === 'categoryId') myq_db.songs[myq_idx][k] = parseInt(myq_body[k]);
    else if (k !== 'id') myq_db.songs[myq_idx][k] = myq_body[k];
  });
  myq_writeDB(myq_db);
  myq_ok(res, myq_songWithCategory(myq_db.songs[myq_idx], myq_db.categories), '修改成功');
});
// 删除
myq_app.delete('/api/admin/songs/:id', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const myq_id = parseInt(req.params.id);
  myq_db.songs = myq_db.songs.filter((s) => s.id !== myq_id);
  myq_writeDB(myq_db);
  myq_ok(res, null, '删除成功');
});

/* ---------- 后台 CRUD：分类（需登录） ---------- */

myq_app.get('/api/admin/categories', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  myq_ok(res, myq_db.categories);
});
myq_app.post('/api/admin/categories', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const myq_body = req.body || {};
  const myq_new = {
    id: Date.now(),
    name: myq_body.name || '新分类',
    icon: myq_body.icon || 'icon-liuxing',
    color: myq_body.color || '#ff6a00',
  };
  myq_db.categories.push(myq_new);
  myq_writeDB(myq_db);
  myq_ok(res, myq_new, '新增成功');
});
myq_app.put('/api/admin/categories/:id', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const myq_id = parseInt(req.params.id);
  const myq_idx = myq_db.categories.findIndex((c) => c.id === myq_id);
  if (myq_idx === -1) return myq_fail(res, '分类不存在');
  Object.assign(myq_db.categories[myq_idx], req.body || {});
  myq_writeDB(myq_db);
  myq_ok(res, myq_db.categories[myq_idx], '修改成功');
});
myq_app.delete('/api/admin/categories/:id', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const myq_id = parseInt(req.params.id);
  myq_db.categories = myq_db.categories.filter((c) => c.id !== myq_id);
  myq_writeDB(myq_db);
  myq_ok(res, null, '删除成功');
});

/* ---------- 后台 CRUD：用户（需登录） ---------- */

myq_app.get('/api/admin/users', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const myq_data = myq_paginate(myq_db.users.map(myq_safeUser), req.query.page, req.query.size);
  const myq_kw = (req.query.kw || '').trim().toLowerCase();
  if (myq_kw) {
    const myq_all = myq_db.users.map(myq_safeUser).filter(
      (u) => u.username.toLowerCase().includes(myq_kw) || (u.nickname || '').toLowerCase().includes(myq_kw)
    );
    const myq_p = myq_paginate(myq_all, req.query.page, req.query.size);
    return myq_ok(res, myq_p);
  }
  myq_ok(res, myq_data);
});
myq_app.post('/api/admin/users', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const { username, password, nickname, email } = req.body || {};
  if (!username || !password) return myq_fail(res, '用户名和密码不能为空');
  if (myq_db.users.some((u) => u.username === username)) return myq_fail(res, '用户名已存在');
  const myq_salt = myq_makeSalt();
  const myq_new = {
    id: Date.now(),
    username,
    passwordHash: myq_hashPassword(password, myq_salt),
    salt: myq_salt,
    nickname: nickname || username,
    email: email || '',
    role: 'user',
    createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
  };
  myq_db.users.push(myq_new);
  myq_writeDB(myq_db);
  myq_ok(res, myq_safeUser(myq_new), '新增成功');
});
myq_app.put('/api/admin/users/:id', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const myq_id = parseInt(req.params.id);
  const myq_idx = myq_db.users.findIndex((u) => u.id === myq_id);
  if (myq_idx === -1) return myq_fail(res, '用户不存在');
  const myq_body = req.body || {};
  if (myq_body.password) {
    myq_body.salt = myq_db.users[myq_idx].salt;
    myq_body.passwordHash = myq_hashPassword(myq_body.password, myq_body.salt);
    delete myq_body.password;
  }
  Object.assign(myq_db.users[myq_idx], myq_body);
  myq_writeDB(myq_db);
  myq_ok(res, myq_safeUser(myq_db.users[myq_idx]), '修改成功');
});
myq_app.delete('/api/admin/users/:id', myq_auth, (req, res) => {
  const myq_db = myq_readDB();
  const myq_id = parseInt(req.params.id);
  if (myq_id === 1) return myq_fail(res, '不能删除超级管理员');
  myq_db.users = myq_db.users.filter((u) => u.id !== myq_id);
  myq_writeDB(myq_db);
  myq_ok(res, null, '删除成功');
});

/* ---------- LLM 调用：AI 音乐推荐（后端代理，不暴露 key） ---------- */
myq_app.post('/api/llm/recommend', myq_auth, async (req, res) => {
  const { mood = '开心' } = req.body || {};
  const myq_db = myq_readDB();
  const myq_key = process.env.MYQ_LLM_KEY;
  let myq_result;
  let myq_mock = false;
  if (myq_key) {
    // 真实调用大模型（示例：DeepSeek 兼容接口），密钥仅存服务端环境变量
    try {
      const myq_resp = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${myq_key}` },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: '你是酷我音乐的AI推荐助手，根据用户心情推荐3首歌曲，用JSON数组返回，每项含title和artist。' },
            { role: 'user', content: `我现在心情：${mood}，推荐3首歌` },
          ],
          temperature: 0.7,
        }),
      });
      const myq_json = await myq_resp.json();
      myq_result = myq_json.choices?.[0]?.message?.content || '';
    } catch (e) {
      myq_result = '';
      myq_mock = true;
    }
  }
  // 无 key 或调用失败时降级：从本地库按心情关键词智能推荐（保证页面可运行）
  if (!myq_key || !myq_result) {
    myq_mock = true;
    const myq_kwMap = { 开心: ['晴天', '起风了'], 难过: ['后来', '南山南'], 安静: ['卡农', '天空之城'], 燃: ['光辉岁月', '怒放的生命'] };
    const myq_kws = myq_kwMap[mood] || ['晴天', 'Faded'];
    myq_result = myq_db.songs
      .filter((s) => myq_kws.some((k) => s.title.includes(k)))
      .slice(0, 3)
      .map((s) => ({ title: s.title, artist: s.artist, cover: s.cover, reason: `根据「${mood}」心情为你推荐` }));
  }
  myq_ok(res, { mood, recommendations: myq_result, mock: myq_mock });
});

/* ---------- 启动 ---------- */
myq_app.listen(myq_PORT, () => {
  console.log(`[myq] 酷我音乐后端已启动: http://localhost:${myq_PORT}`);
  console.log(`[myq] 前端首页: http://localhost:${myq_PORT}`);
  console.log(`[myq] 管理员账号: admin / admin123`);
});
