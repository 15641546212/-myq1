/*
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-14 | 大模型：Trae
  功能：myq_demo —— GitHub Pages 演示模式（纯前端）。线上没有 Node 后端与 MySQL，
        这里用浏览器 localStorage + 静态种子数据模拟 /api 接口，使线上页面与本地完全一致：
        登录/注册、歌曲列表与详情、搜索、后台增删改查、仪表盘统计、AI 心情推荐均可用。
        本地 8607 环境仍走真实后端，不受影响。
  启用条件：域名为 github.io，或访问地址带 ?demo=1（便于本地自测）。
*/
(function () {
  var myq_is_pages = location.hostname.indexOf('github.io') >= 0;
  var myq_want_demo = location.search.indexOf('demo=1') >= 0;
  if (!myq_is_pages && !myq_want_demo && localStorage.getItem('myq_demo_mode') !== '1') return;
  localStorage.setItem('myq_demo_mode', '1');

  var myq_DB_KEY = 'myq_demo_db_v1';
  var myq_DB = null;
  var myq_SEED_URL = location.pathname.indexOf('/frontend/') >= 0 ? 'data/demo.json' : 'frontend/data/demo.json';
  var myq_loading = null;

  function myq_ok(data, msg) { return { code: 0, msg: msg || 'ok', message: msg || 'ok', data: data }; }
  function myq_fail(msg) { return { code: 1, msg: msg, message: msg, data: null }; }
  function myq_save() { localStorage.setItem(myq_DB_KEY, JSON.stringify(myq_DB)); }
  function myq_token_user() {
    var tk = localStorage.getItem('myq_token') || '';
    var m = tk.match(/^demo_-?\d+$/);
    if (!m) return null;
    var uid = parseInt(tk.replace('demo_', ''));
    return myq_DB.users.filter(function (u) { return u.id === uid; })[0] || null;
  }
  function myq_page(list, page, size) {
    page = parseInt(page) || 1; size = parseInt(size) || 10;
    var total = list.length, totalPages = Math.max(1, Math.ceil(total / size));
    return { list: list.slice((page - 1) * size, page * size), total: total, page: page, size: size, totalPages: totalPages };
  }
  function myq_next_id(arr) { return arr.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1; }

  function myq_load_db() {
    if (myq_DB) return Promise.resolve(myq_DB);
    if (myq_loading) return myq_loading;
    var cached = localStorage.getItem(myq_DB_KEY);
    if (cached) { try { myq_DB = JSON.parse(cached); return Promise.resolve(myq_DB); } catch (e) { } }
    myq_loading = fetch(myq_SEED_URL).then(function (r) { return r.json(); }).then(function (d) {
      myq_DB = d; myq_save(); myq_loading = null; return myq_DB;
    });
    return myq_loading;
  }

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      var tip = document.createElement('div');
      tip.textContent = '演示模式：数据保存在浏览器本地';
      tip.style.cssText = 'position:fixed;left:50%;bottom:74px;transform:translateX(-50%);background:rgba(0,0,0,.6);color:#fff;font-size:11px;padding:4px 10px;border-radius:10px;z-index:9999';
      document.body.appendChild(tip);
      setTimeout(function () { tip.style.display = 'none'; }, 3500);
    }, 600);
  });

  /* ---------------- 演示路由 ---------------- */
  function myq_route(url, opts) {
    var method = (opts.method || 'GET').toUpperCase();
    var q = {}; var path = url.split('?')[0];
    (url.split('?')[1] || '').split('&').forEach(function (kv) {
      if (!kv) return; var a = kv.split('='); q[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || '');
    });
    var body = {};
    if (opts.body) { try { body = JSON.parse(opts.body); } catch (e) { } }
    var needAuth = /^\/api\/(user\/profile|user\/logout|admin|llm)/.test(path);
    var me = myq_token_user();
    if (needAuth && !me) return Promise.resolve(myq_fail('未登录或登录已过期'));
    var res = function (x) { return Promise.resolve(x); };

    if (path === '/api/health') return res(myq_ok({ status: 'running', port: 8607, service: 'kuwo-music-demo' }));
    if (path === '/api/categories') return res(myq_ok(myq_DB.categories));

    if (path === '/api/songs/list') {
      var list = myq_DB.songs.slice();
      if (q.categoryId) list = list.filter(function (s) { return s.categoryId === parseInt(q.categoryId); });
      return res(myq_ok(myq_page(list, q.page, q.size)));
    }
    if (path === '/api/songs/detail') {
      var s = myq_DB.songs.filter(function (x) { return x.id === parseInt(q.id); })[0];
      if (!s) return res(myq_fail('歌曲不存在'));
      var rel = myq_DB.songs.filter(function (x) { return x.categoryId === s.categoryId && x.id !== s.id; }).slice(0, 4);
      return res(myq_ok(Object.assign({}, s, { related: rel })));
    }
    if (path === '/api/songs/search') {
      var kw = (q.kw || '').trim();
      var r = myq_DB.songs.filter(function (x) {
        return (x.title + x.artist + (x.album || '')).indexOf(kw) >= 0;
      });
      var pg = myq_page(r, q.page, q.size); pg.kw = kw;
      return res(myq_ok(pg));
    }

    if (path === '/api/user/login') {
      var u = myq_DB.users.filter(function (x) { return x.username === body.username; })[0];
      if (!u) return res(myq_fail('用户不存在'));
      if (u.password !== body.password) return res(myq_fail('密码错误'));
      var safe = { id: u.id, username: u.username, nickname: u.nickname, email: u.email, role: u.role, createdAt: u.createdAt };
      return res(myq_ok({ token: 'demo_' + u.id, user: safe }, '登录成功'));
    }
    if (path === '/api/user/register') {
      if (!body.username || !body.password) return res(myq_fail('用户名和密码不能为空'));
      if (body.password.length < 6) return res(myq_fail('密码至少 6 位'));
      if (myq_DB.users.some(function (x) { return x.username === body.username; })) return res(myq_fail('用户名已存在'));
      var nu = { id: myq_next_id(myq_DB.users), username: body.username, password: body.password,
        nickname: body.nickname || body.username, email: body.email || '', role: 'user', createdAt: new Date().toISOString().slice(0, 10) };
      myq_DB.users.push(nu); myq_save();
      return res(myq_ok({ user: nu }, '注册成功'));
    }
    if (path === '/api/user/profile') {
      return res(myq_ok({ id: me.id, username: me.username, nickname: me.nickname, email: me.email, role: me.role, createdAt: me.createdAt }));
    }
    if (path === '/api/user/logout') return res(myq_ok(null, '已退出登录'));

    if (path === '/api/admin/stat/overview') {
      var byCat = myq_DB.categories.map(function (c) {
        return { name: c.name, color: c.color, value: myq_DB.songs.filter(function (s) { return s.categoryId === c.id; }).length };
      });
      var days = [];
      for (var i = 6; i >= 0; i--) {
        var d = new Date(Date.now() - i * 86400000);
        var key = d.toISOString().slice(0, 10);
        days.push({ date: (d.getMonth() + 1) + '-' + d.getDate(),
          count: myq_DB.songs.filter(function (s) { return String(s.releaseDate || '').slice(0, 10) === key; }).length });
      }
      return res(myq_ok({
        totalSongs: myq_DB.songs.length, totalUsers: myq_DB.users.length, totalCategories: myq_DB.categories.length,
        totalPlays: myq_DB.songs.reduce(function (n, s) { return n + (Number(s.plays) || 0); }, 0),
        songsByCategory: byCat, last7Days: days,
      }));
    }

    if (path === '/api/admin/songs') {
      if (method === 'POST') {
        var ns = {
          id: myq_next_id(myq_DB.songs), title: body.title, artist: body.artist || '', album: body.album || '',
          categoryId: parseInt(body.categoryId) || (myq_DB.categories[0] || {}).id,
          cover: body.cover || 'cover_1.jpg', duration: body.duration || '03:30',
          plays: parseInt(body.plays) || 0, likes: 0, releaseDate: new Date().toISOString().slice(0, 10), lyrics: body.lyrics || '',
        };
        var c = myq_DB.categories.filter(function (x) { return x.id === ns.categoryId; })[0];
        ns.categoryName = c ? c.name : ''; ns.categoryColor = c ? c.color : '#ff6a00';
        myq_DB.songs.unshift(ns); myq_save();
        return res(myq_ok({ id: ns.id }, '新增成功'));
      }
      var arr = myq_DB.songs.slice();
      if (q.kw) arr = arr.filter(function (x) { return (x.title + x.artist).indexOf(q.kw) >= 0; });
      return res(myq_ok(myq_page(arr, q.page, q.size)));
    }
    var mSong = path.match(/^\/api\/admin\/songs\/(\d+)$/);
    if (mSong) {
      var sid = parseInt(mSong[1]);
      var idx = myq_DB.songs.findIndex(function (x) { return x.id === sid; });
      if (method === 'PUT') {
        if (idx < 0) return res(myq_fail('歌曲不存在'));
        var upd = myq_DB.songs[idx];
        ['title', 'artist', 'album', 'cover', 'duration', 'lyrics'].forEach(function (k) { if (body[k] !== undefined) upd[k] = body[k]; });
        if (body.plays !== undefined) upd.plays = parseInt(body.plays) || 0;
        if (body.categoryId !== undefined) {
          upd.categoryId = parseInt(body.categoryId);
          var cc = myq_DB.categories.filter(function (x) { return x.id === upd.categoryId; })[0];
          upd.categoryName = cc ? cc.name : ''; upd.categoryColor = cc ? cc.color : '#ff6a00';
        }
        myq_save(); return res(myq_ok(null, '保存成功'));
      }
      if (method === 'DELETE') {
        if (idx >= 0) myq_DB.songs.splice(idx, 1);
        myq_save(); return res(myq_ok(null, '删除成功'));
      }
    }

    if (path === '/api/admin/categories') {
      if (method === 'POST') {
        var nc = { id: myq_next_id(myq_DB.categories), name: body.name, icon: body.icon || '🎵', color: body.color || '#ff6a00' };
        myq_DB.categories.push(nc); myq_save();
        return res(myq_ok({ id: nc.id }, '新增成功'));
      }
      return res(myq_ok(myq_DB.categories));
    }
    var mCat = path.match(/^\/api\/admin\/categories\/(\d+)$/);
    if (mCat) {
      var cid = parseInt(mCat[1]);
      var ci = myq_DB.categories.findIndex(function (x) { return x.id === cid; });
      if (method === 'PUT' && ci >= 0) {
        ['name', 'icon', 'color'].forEach(function (k) { if (body[k] !== undefined) myq_DB.categories[ci][k] = body[k]; });
        myq_DB.songs.forEach(function (s) {
          if (s.categoryId === cid) { s.categoryName = myq_DB.categories[ci].name; s.categoryColor = myq_DB.categories[ci].color; }
        });
        myq_save(); return res(myq_ok(null, '保存成功'));
      }
      if (method === 'DELETE') {
        if (ci >= 0) myq_DB.categories.splice(ci, 1);
        myq_save(); return res(myq_ok(null, '删除成功'));
      }
    }

    if (path === '/api/admin/users') {
      if (method === 'POST') {
        var nu2 = { id: myq_next_id(myq_DB.users), username: body.username, password: body.password || '123456',
          nickname: body.nickname || body.username, email: body.email || '', role: body.role || 'user', createdAt: new Date().toISOString().slice(0, 10) };
        myq_DB.users.push(nu2); myq_save();
        return res(myq_ok({ id: nu2.id }, '新增成功'));
      }
      return res(myq_ok(myq_page(myq_DB.users, q.page, q.size)));
    }
    var mUser = path.match(/^\/api\/admin\/users\/(\d+)$/);
    if (mUser) {
      var uid = parseInt(mUser[1]);
      var ui = myq_DB.users.findIndex(function (x) { return x.id === uid; });
      if (method === 'PUT' && ui >= 0) {
        ['username', 'nickname', 'email', 'role', 'password'].forEach(function (k) { if (body[k] !== undefined) myq_DB.users[ui][k] = body[k]; });
        myq_save(); return res(myq_ok(null, '保存成功'));
      }
      if (method === 'DELETE') {
        if (ui >= 0) myq_DB.users.splice(ui, 1);
        myq_save(); return res(myq_ok(null, '删除成功'));
      }
    }

    if (path === '/api/llm/recommend') {
      var mood = body.mood || '开心';
      var pool = myq_DB.songs.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 3);
      return res(myq_ok({
        mood: mood,
        recommendations: pool.map(function (s) {
          return { title: s.title, artist: s.artist, cover: s.cover, reason: '「' + mood + '」时推荐听听《' + s.title + '》' };
        }),
      }, '推荐成功（演示模式）'));
    }
    return res(myq_fail('演示模式暂不支持该接口：' + path));
  }

  /* 线上演示默认使用学生个人账号：若浏览器还残留管理员登录态，自动切换为「马宇乾」 */
  function myq_switch_to_personal() {
    if (localStorage.getItem('myq_token') !== 'demo_1') return;
    var me = myq_DB.users.filter(function (u) { return u.username === 'qw12333333'; })[0];
    if (!me) return;
    localStorage.setItem('myq_token', 'demo_' + me.id);
    localStorage.setItem('myq_user', JSON.stringify({
      id: me.id, username: me.username, nickname: me.nickname, email: me.email, role: me.role, createdAt: me.createdAt,
    }));
    location.reload();
  }

  /* 覆盖公共请求：演示模式下不发真实请求 */
  window.myq_fetch = function (url, opts) {
    opts = opts || {};
    return myq_load_db().then(function () {
      if (localStorage.getItem('myq_token') === 'demo_1') myq_switch_to_personal();
      return myq_route(url, opts);
    });
  };
})();
