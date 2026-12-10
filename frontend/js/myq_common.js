/* ============================================================
   作者：马宇乾 24001010607
   建立时间：2026-12-07
   酷我音乐三级项目 · 公共脚本
   功能：接口请求封装（自动带 token / 401 拦截）、toast、导航注入、滚动监听吸顶、返回顶部、本地存储工具
   ============================================================ */

// 后端接口基址：留空表示与页面同源（相对路径 /api/...），不把端口写死，切换端口无需改前端
var myq_API_BASE = '';

/* ---------- 统一请求封装：自动带 token，401 跳转登录 ---------- */
function myq_fetch(myq_url, myq_opts) {
  myq_opts = myq_opts || {};
  var myq_headers = myq_opts.headers || {};
  myq_headers['Content-Type'] = 'application/json';
  var myq_token = localStorage.getItem('myq_token');
  if (myq_token) { myq_headers['Authorization'] = 'Bearer ' + myq_token; }
  myq_opts.headers = myq_headers;
  return fetch(myq_API_BASE + myq_url, myq_opts)
    .then(function (myq_r) { return myq_r.json(); })
    .then(function (myq_res) {
      // 401 未登录：清除本地态并跳登录
      if (myq_res.code === 401) {
        localStorage.removeItem('myq_token');
        localStorage.removeItem('myq_user');
        if (!location.pathname.includes('login.html') && !location.pathname.includes('register.html')) {
          myq_toast('请先登录');
          setTimeout(function () { location.href = 'login.html'; }, 800);
        }
      }
      return myq_res;
    });
}

/* ---------- toast 轻提示 ---------- */
var myq_toast_timer = null;
function myq_toast(myq_msg) {
  var myq_el = document.getElementById('myq_toast');
  if (!myq_el) {
    myq_el = document.createElement('div');
    myq_el.id = 'myq_toast';
    myq_el.className = 'myq_toast';
    document.body.appendChild(myq_el);
  }
  myq_el.textContent = myq_msg;
  myq_el.classList.add('myq_show');
  clearTimeout(myq_toast_timer);
  myq_toast_timer = setTimeout(function () { myq_el.classList.remove('myq_show'); }, 2000);
}

/* ---------- 分类图标 emoji 映射（不依赖外部图标字体，全本地） ---------- */
var myq_CAT_ICONS = { '流行': '🎤', '摇滚': '🎸', '民谣': '🪕', '电子': '🎧', '古典': '🎹', '说唱': '🎙️', '爵士': '🎺', '轻音乐': '🎻' };
function myq_cat_icon(myq_name) { return myq_CAT_ICONS[myq_name] || '🎵'; }

/* ---------- 数字格式化：播放量转 万 ---------- */
function myq_fmt_num(myq_n) {
  myq_n = Number(myq_n) || 0;
  if (myq_n >= 10000) return (myq_n / 10000).toFixed(1) + '万';
  return myq_n.toString();
}

/* ---------- App 顶部栏注入（tab 行 + 搜索行 + 用户区，还原酷我 App） ---------- */
function myq_render_header(myq_active) {
  var myq_wrap = document.getElementById('myq_header_wrap');
  if (!myq_wrap) return;
  var myq_user = JSON.parse(localStorage.getItem('myq_user') || 'null');
  // 顶部分类 tab（参考图：热门/发现/推荐/听书/儿童/演出票/歌）
  var myq_tabs = ['热门', '发现', '推荐', '听书', '儿童', '演出票', '歌'];
  var myq_tab_html = myq_tabs.map(function (t) {
    var cur = (myq_active === 'index' && t === '推荐');
    return '<a href="index.html" class="' + (cur ? 'myq_active' : '') + '">' + t + '</a>';
  }).join('');
  // 用户区：登录后显示昵称+徽章，未登录显示登录入口
  var myq_uname = myq_user ? (myq_user.nickname || 'myq') : '';
  var myq_user_html = myq_user
    ? '<span class="myq_app_uname">' + myq_uname + '</span>' +
      '<span class="myq_app_badge myq_b_crown">👑 新客¥1</span>' +
      '<span class="myq_app_badge myq_b_k">K1</span>'
    : '<a href="login.html" class="myq_app_uname" style="color:var(--myq-primary)">登录</a>';
  myq_wrap.innerHTML =
    '<header class="myq_header" id="myqHeader">' +
      '<div class="myq_app_tabs">' + myq_tab_html + '</div>' +
      '<div class="myq_app_bar">' +
        '<div class="myq_app_search" id="myqAppSearch">' +
          '<span>🔍</span><span class="myq_s_kw">你走以后我才敢说爱你…</span>' +
        '</div>' +
        '<span class="myq_app_mic" title="语音搜索">🎤</span>' +
        '<span class="myq_app_free" title="免广告">免</span>' +
      '</div>' +
      '<div class="myq_app_userrow">' +
        '<a href="profile.html" class="myq_app_user">' +
          '<div class="myq_app_avatar">' + (myq_user ? myq_uname.charAt(0) : '我') + '</div>' +
          myq_user_html +
        '</a>' +
        '<a href="vip.html" class="myq_app_promo">双12买一得五赠耳机 ›</a>' +
      '</div>' +
    '</header>';
  // 搜索框点击跳转搜索页
  var myq_s = document.getElementById('myqAppSearch');
  if (myq_s) myq_s.addEventListener('click', function () { location.href = 'search.html'; });
}

/* ---------- 底部 Tab 栏 + 版权小字注入（还原酷我 App 底栏） ---------- */
function myq_render_footer() {
  var myq_wrap = document.getElementById('myq_footer_wrap');
  if (!myq_wrap) return;
  var myq_path = location.pathname;
  function myq_is(p) { return myq_path.indexOf(p) !== -1; }
  var myq_tabs = [
    { k: 'index.html', t: '首页', icon: '<span class="myq_tb_kbadge">K</span>' },
    { k: 'list.html', t: 'HiFi', icon: '🎧' },
    { k: 'earn.html', t: '赚钱', icon: '💰' },
    { k: 'vip.html', t: '1元开会员', icon: '💎' },
    { k: 'profile.html', t: '我的', icon: '👤' },
  ];
  var myq_tb = myq_tabs.map(function (t) {
    return '<a href="' + t.k + '" class="' + (myq_is(t.k) ? 'myq_active' : '') + '">' +
      '<span class="myq_tb_icon">' + t.icon + '</span><span class="myq_tb_k">' + t.t + '</span></a>';
  }).join('');
  myq_wrap.innerHTML = '<nav class="myq_tabbar">' + myq_tb + '</nav>';
}

/* ---------- 滚动监听：导航吸顶阴影 + 返回顶部按钮 ---------- */
function myq_init_scroll() {
  var myq_header = document.getElementById('myqHeader');
  var myq_back = document.createElement('button');
  myq_back.className = 'myq_back_top';
  myq_back.innerHTML = '↑';
  myq_back.setAttribute('aria-label', '返回顶部');
  myq_back.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(myq_back);
  window.addEventListener('scroll', function () {
    var myq_top = window.scrollY || document.documentElement.scrollTop;
    if (myq_header) myq_header.classList.toggle('myq_scrolled', myq_top > 10);
    myq_back.classList.toggle('myq_show', myq_top > 400);
  });
}

/* ---------- 本地存储：收藏 ---------- */
function myq_get_favs() { return JSON.parse(localStorage.getItem('myq_favs') || '[]'); }
function myq_toggle_fav(myq_song) {
  var myq_list = myq_get_favs();
  var myq_idx = myq_list.findIndex(function (s) { return s.id === myq_song.id; });
  if (myq_idx >= 0) { myq_list.splice(myq_idx, 1); return false; }
  myq_list.unshift(myq_song); localStorage.setItem('myq_favs', JSON.stringify(myq_list)); return true;
}
function myq_is_fav(myq_id) { return myq_get_favs().some(function (s) { return s.id === myq_id; }); }

/* ---------- 本地存储：搜索历史 ---------- */
function myq_get_history() { return JSON.parse(localStorage.getItem('myq_history') || '[]'); }
function myq_add_history(myq_kw) {
  if (!myq_kw) return;
  var myq_list = myq_get_history().filter(function (k) { return k !== myq_kw; });
  myq_list.unshift(myq_kw);
  myq_list = myq_list.slice(0, 10);
  localStorage.setItem('myq_history', JSON.stringify(myq_list));
}

/* ---------- 歌曲卡片 HTML 生成 ---------- */
function myq_song_card_html(myq_s) {
  return '<div class="myq_song_card" data-id="' + myq_s.id + '">' +
    '<div class="myq_song_cover"><img src="images/' + myq_s.cover + '" alt="' + myq_s.title + '"><div class="myq_song_play">▶</div></div>' +
    '<div class="myq_song_info"><div class="myq_song_title">' + myq_s.title + '</div><div class="myq_song_artist">' + myq_s.artist + '</div></div>' +
  '</div>';
}

/* ---------- 底部播放条按钮图标（播放中=暂停，暂停=播放） ---------- */
function myq_play_btn_icon() {
  if (localStorage.getItem('myq_is_playing') === '0') {
    return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="7" y="5" width="3.4" height="14" rx="1"/><rect x="13.6" y="5" width="3.4" height="14" rx="1"/></svg>';
}

/* 生成播放条右侧控制区 HTML */
function myq_player_ctrl() {
  return '<div class="myq_p_ctrl"><button id="myqPlayBtn" title="播放/暂停">' + myq_play_btn_icon() +
    '</button><button class="myq_list_btn" title="播放列表">☰</button></div>';
}

/* 同步播放条播放/暂停视觉状态（封面旋转 + 按钮图标） */
function myq_sync_play_ui() {
  var myq_p = document.getElementById('myq_player');
  if (!myq_p) return;
  myq_p.classList.toggle('myq_p_playing', localStorage.getItem('myq_is_playing') !== '0');
  var myq_btn = document.getElementById('myqPlayBtn');
  if (myq_btn) myq_btn.innerHTML = myq_play_btn_icon();
}

/* ---------- 默认底部播放条（全站常驻，还原 App：封面旋转 + 标题 + 播放/列表按钮） ---------- */
function myq_init_player() {
  if (document.getElementById('myq_player')) return;
  var myq_p = document.createElement('div');
  myq_p.id = 'myq_player';
  myq_p.className = 'myq_player';
  // 本地有正在播放的歌曲则恢复，否则显示默认
  var myq_s = JSON.parse(localStorage.getItem('myq_nowplaying') || 'null');
  var myq_cover = myq_s ? myq_s.cover : 'cover_1.jpg';
  var myq_title = myq_s ? myq_s.title : '酷我音乐';
  var myq_artist = myq_s ? myq_s.artist : '好音质·用酷我';
  myq_p.innerHTML =
    '<img src="images/' + myq_cover + '" alt="">' +
    '<div class="myq_p_info"><div class="myq_p_title">' + myq_title + '</div><div class="myq_p_artist">' + myq_artist + '</div></div>' +
    myq_player_ctrl();
  document.body.appendChild(myq_p);
  myq_sync_play_ui();
  // 点击按钮：切换播放/暂停图标；点击其余区域进入全屏播放页
  myq_p.addEventListener('click', function (myq_e) {
    if (myq_e.target.closest('#myqPlayBtn')) {
      localStorage.setItem('myq_is_playing', localStorage.getItem('myq_is_playing') === '0' ? '1' : '0');
      myq_sync_play_ui();
      return;
    }
    if (myq_e.target.closest('button')) return;
    var myq_np = JSON.parse(localStorage.getItem('myq_nowplaying') || 'null');
    location.href = 'detail_player.html?id=' + (myq_np ? myq_np.id : 1);
  });
}

/* ---------- 底部播放条（点击歌曲后显示） ---------- */
function myq_show_player(myq_s) {
  var myq_p = document.getElementById('myq_player');
  if (!myq_p) {
    myq_p = document.createElement('div');
    myq_p.id = 'myq_player';
    myq_p.className = 'myq_player';
    document.body.appendChild(myq_p);
  }
  myq_p.innerHTML =
    '<img src="images/' + myq_s.cover + '" alt="">' +
    '<div class="myq_p_info"><div class="myq_p_title">' + myq_s.title + '</div><div class="myq_p_artist">' + myq_s.artist + '</div></div>' +
    myq_player_ctrl();
  myq_sync_play_ui();
  localStorage.setItem('myq_nowplaying', JSON.stringify(myq_s));
  myq_toast('正在播放：' + myq_s.title);
}

/* ---------- 初始化公共组件 ---------- */
function myq_init_common(myq_active) {
  // 后台管理页加宽容器（表格/图表需要更多空间）
  if (location.pathname.indexOf('admin.html') !== -1) { document.body.classList.add('myq_wide'); }
  myq_render_header(myq_active);
  myq_render_footer();
  myq_init_scroll();
  myq_init_player();
  // 全局委托：点击歌曲卡片跳转详情
  document.addEventListener('click', function (e) {
    var myq_card = e.target.closest('.myq_song_card');
    if (myq_card) {
      var myq_id = myq_card.getAttribute('data-id');
      location.href = 'detail.html?id=' + myq_id;
    }
    var myq_row = e.target.closest('.myq_song_row');
    if (myq_row && !e.target.closest('.myq_fav_btn') && !e.target.closest('button')) {
      var myq_id2 = myq_row.getAttribute('data-id');
      if (myq_id2) location.href = 'detail.html?id=' + myq_id2;
    }
  });
}
