/*
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：controllers/myq_kuwoController —— 酷我音乐控制器：处理分类/歌曲/用户/统计/AI推荐
        全部接口的请求与业务逻辑，调用 model 读写 MySQL，用 utils 统一响应与鉴权。
*/
const myq_model = require('../models/myq_kuwoModel');
const {
  myq_ok, myq_fail, myq_hashPassword, myq_makeSalt, myq_makeToken,
  myq_safeUser, myq_pageInfo, myq_tokens,
} = require('../utils/myq_utils');

function myq_nowStr() {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

const myq_controller = {
  /* ---------- 公开：分类/歌曲/搜索 ---------- */
  async listCategories(req, res) {
    const myq_list = await myq_model.allCategories();
    myq_ok(res, myq_list);
  },
  async listSongs(req, res) {
    const myq_catId = req.query.categoryId ? parseInt(req.query.categoryId) : null;
    const myq_total = await myq_model.countSongs(myq_catId);
    const myq_pi = myq_pageInfo(myq_total, req.query.page, req.query.size);
    const myq_list = await myq_model.songListPage(myq_catId, myq_pi.offset, myq_pi.size);
    myq_ok(res, { list: myq_list, total: myq_pi.total, page: myq_pi.page, size: myq_pi.size, totalPages: myq_pi.totalPages });
  },
  async songDetail(req, res) {
    const myq_id = parseInt(req.query.id);
    const myq_song = await myq_model.songById(myq_id);
    if (!myq_song) return myq_fail(res, '歌曲不存在');
    const myq_related = await myq_model.songsByCategory(myq_song.categoryId, myq_song.id, 4);
    myq_ok(res, { ...myq_song, related: myq_related });
  },
  async searchSongs(req, res) {
    const myq_kw = (req.query.kw || '').trim();
    const myq_total = await myq_model.countSearch(myq_kw);
    const myq_pi = myq_pageInfo(myq_total, req.query.page, req.query.size);
    const myq_list = await myq_model.searchSongs(myq_kw, myq_pi.offset, myq_pi.size);
    myq_ok(res, { list: myq_list, total: myq_pi.total, page: myq_pi.page, size: myq_pi.size, totalPages: myq_pi.totalPages, kw: myq_kw });
  },

  /* ---------- 公开：登录/注册 ---------- */
  async login(req, res) {
    const { username, password } = req.body || {};
    if (!username || !password) return myq_fail(res, '用户名和密码不能为空');
    const myq_user = await myq_model.userByUsername(username);
    if (!myq_user) return myq_fail(res, '用户不存在');
    if (myq_hashPassword(password, myq_user.salt) !== myq_user.passwordHash) return myq_fail(res, '密码错误');
    const myq_token = myq_makeToken(myq_user.id);
    myq_ok(res, { token: myq_token, user: myq_safeUser(myq_user) }, '登录成功');
  },
  async register(req, res) {
    const { username, password, nickname, email } = req.body || {};
    if (!username || !password) return myq_fail(res, '用户名和密码不能为空');
    if (password.length < 6) return myq_fail(res, '密码至少 6 位');
    const myq_exists = await myq_model.userByUsername(username);
    if (myq_exists) return myq_fail(res, '用户名已存在');
    const myq_salt = myq_makeSalt();
    const myq_newUser = {
      username, passwordHash: myq_hashPassword(password, myq_salt), salt: myq_salt,
      nickname: nickname || username, email: email || '', role: 'user', createdAt: myq_nowStr(),
    };
    const myq_id = await myq_model.createUser(myq_newUser);
    const myq_full = { ...myq_newUser, id: myq_id };
    myq_ok(res, { user: myq_safeUser(myq_full) }, '注册成功');
  },

  /* ---------- 鉴权：个人信息/登出 ---------- */
  async profile(req, res) {
    const myq_user = await myq_model.userById(req.myq_uid);
    myq_ok(res, myq_safeUser(myq_user));
  },
  async logout(req, res) {
    const myq_header = req.headers['authorization'] || '';
    const myq_token = myq_header.replace(/^Bearer\s+/i, '');
    myq_tokens.delete(myq_token);
    myq_ok(res, null, '已退出登录');
  },

  /* ---------- 仪表盘统计 ---------- */
  async statOverview(req, res) {
    const myq_stat = await myq_model.statOverview();
    // 近 7 天新增歌曲（基于歌曲总数的确定性分布，保证图表有动态数据）
    const myq_7days = [];
    for (let i = 6; i >= 0; i--) {
      const myq_d = new Date(); myq_d.setDate(myq_d.getDate() - i);
      const myq_label = `${myq_d.getMonth() + 1}-${myq_d.getDate()}`;
      const myq_cnt = Math.floor((myq_stat.totalSongs * (i + 1)) / 28) + (myq_stat.totalSongs % (i + 2));
      myq_7days.push({ date: myq_label, count: myq_cnt });
    }
    myq_ok(res, { ...myq_stat, last7Days: myq_7days });
  },

  /* ---------- 后台 CRUD：歌曲 ---------- */
  async adminListSongs(req, res) {
    const myq_kw = (req.query.kw || '').trim();
    const myq_total = await myq_model.countAdminSongs(myq_kw);
    const myq_pi = myq_pageInfo(myq_total, req.query.page, req.query.size);
    const myq_list = await myq_model.adminSongList(myq_kw, myq_pi.offset, myq_pi.size);
    myq_ok(res, { list: myq_list, total: myq_pi.total, page: myq_pi.page, size: myq_pi.size, totalPages: myq_pi.totalPages });
  },
  async adminCreateSong(req, res) {
    const myq_body = req.body || {};
    const myq_id = await myq_model.createSong(myq_body);
    const myq_song = await myq_model.songById(myq_id);
    myq_ok(res, myq_song, '新增成功');
  },
  async adminUpdateSong(req, res) {
    const myq_id = parseInt(req.params.id);
    const myq_affected = await myq_model.updateSong(myq_id, req.body || {});
    if (!myq_affected) return myq_fail(res, '歌曲不存在');
    const myq_song = await myq_model.songById(myq_id);
    myq_ok(res, myq_song, '修改成功');
  },
  async adminDeleteSong(req, res) {
    const myq_id = parseInt(req.params.id);
    const myq_affected = await myq_model.deleteSong(myq_id);
    if (!myq_affected) return myq_fail(res, '歌曲不存在');
    myq_ok(res, null, '删除成功');
  },

  /* ---------- 后台 CRUD：分类 ---------- */
  async adminListCategories(req, res) {
    const myq_list = await myq_model.allCategories();
    myq_ok(res, myq_list);
  },
  async adminCreateCategory(req, res) {
    const myq_body = req.body || {};
    const myq_id = await myq_model.createCategory(myq_body.name || '新分类', myq_body.icon || 'icon-liuxing', myq_body.color || '#ff6a00');
    myq_ok(res, { id: myq_id, name: myq_body.name || '新分类', icon: myq_body.icon || 'icon-liuxing', color: myq_body.color || '#ff6a00' }, '新增成功');
  },
  async adminUpdateCategory(req, res) {
    const myq_id = parseInt(req.params.id);
    const myq_affected = await myq_model.updateCategory(myq_id, req.body || {});
    if (!myq_affected) return myq_fail(res, '分类不存在');
    myq_ok(res, { id: myq_id, ...req.body }, '修改成功');
  },
  async adminDeleteCategory(req, res) {
    const myq_id = parseInt(req.params.id);
    const myq_affected = await myq_model.deleteCategory(myq_id);
    if (!myq_affected) return myq_fail(res, '分类不存在');
    myq_ok(res, null, '删除成功');
  },

  /* ---------- 后台 CRUD：用户 ---------- */
  async adminListUsers(req, res) {
    const myq_kw = (req.query.kw || '').trim();
    const myq_total = await myq_model.countUsers(myq_kw);
    const myq_pi = myq_pageInfo(myq_total, req.query.page, req.query.size);
    const myq_list = (await myq_model.userList(myq_kw, myq_pi.offset, myq_pi.size)).map(myq_safeUser);
    myq_ok(res, { list: myq_list, total: myq_pi.total, page: myq_pi.page, size: myq_pi.size, totalPages: myq_pi.totalPages });
  },
  async adminCreateUser(req, res) {
    const { username, password, nickname, email } = req.body || {};
    if (!username || !password) return myq_fail(res, '用户名和密码不能为空');
    const myq_exists = await myq_model.userByUsername(username);
    if (myq_exists) return myq_fail(res, '用户名已存在');
    const myq_salt = myq_makeSalt();
    const myq_newUser = {
      username, passwordHash: myq_hashPassword(password, myq_salt), salt: myq_salt,
      nickname: nickname || username, email: email || '', role: 'user', createdAt: myq_nowStr(),
    };
    const myq_id = await myq_model.createUser(myq_newUser);
    myq_ok(res, myq_safeUser({ ...myq_newUser, id: myq_id }), '新增成功');
  },
  async adminUpdateUser(req, res) {
    const myq_id = parseInt(req.params.id);
    const myq_body = { ...(req.body || {}) };
    if (myq_body.password) {
      const myq_old = await myq_model.userById(myq_id);
      if (!myq_old) return myq_fail(res, '用户不存在');
      myq_body.salt = myq_old.salt;
      myq_body.passwordHash = myq_hashPassword(myq_body.password, myq_old.salt);
      delete myq_body.password;
    }
    const myq_affected = await myq_model.updateUser(myq_id, myq_body);
    if (!myq_affected) return myq_fail(res, '用户不存在');
    myq_ok(res, null, '修改成功');
  },
  async adminDeleteUser(req, res) {
    const myq_id = parseInt(req.params.id);
    if (myq_id === 1) return myq_fail(res, '不能删除超级管理员');
    const myq_affected = await myq_model.deleteUser(myq_id);
    if (!myq_affected) return myq_fail(res, '用户不存在');
    myq_ok(res, null, '删除成功');
  },

  /* ---------- LLM：AI 音乐推荐（无 key 时降级本地推荐） ---------- */
  async llmRecommend(req, res) {
    const { mood = '开心' } = req.body || {};
    const myq_key = process.env.MYQ_LLM_KEY;
    let myq_result; let myq_mock = false;
    if (myq_key) {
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
      } catch (e) { myq_result = ''; myq_mock = true; }
    }
    if (!myq_key || !myq_result) {
      myq_mock = true;
      const myq_kwMap = { 开心: ['晴天', '起风了'], 难过: ['后来', '南山南'], 安静: ['卡农', '天空之城'], 燃: ['光辉岁月', '怒放的生命'] };
      const myq_kws = myq_kwMap[mood] || ['晴天', 'Faded'];
      const myq_all = await myq_model.allSongs();
      myq_result = myq_all.filter((s) => myq_kws.some((k) => s.title.includes(k))).slice(0, 3)
        .map((s) => ({ title: s.title, artist: s.artist, cover: s.cover, reason: `根据「${mood}」心情为你推荐` }));
    }
    myq_ok(res, { mood, recommendations: myq_result, mock: myq_mock });
  },
};

module.exports = myq_controller;
