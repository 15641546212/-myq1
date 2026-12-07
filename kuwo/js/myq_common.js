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

/* ---------- 顶部导航注入 ---------- */
function myq_render_header(myq_active) {
  var myq_wrap = document.getElementById('myq_header_wrap');
  if (!myq_wrap) return;
  var myq_user = JSON.parse(localStorage.getItem('myq_user') || 'null');
  var myq_links = [
    { k: 'index', t: '首页', h: 'index.html' },
    { k: 'list', t: '分类', h: 'list.html' },
    { k: 'search', t: '搜索', h: 'search.html' },
    { k: 'profile', t: '我的', h: 'profile.html' },
    { k: 'about', t: '关于', h: 'about.html' },
  ];
  var myq_nav = myq_links.map(function (l) {
    return '<a href="' + l.h + '" class="' + (l.k === myq_active ? 'myq_active' : '') + '">' + l.t + '</a>';
  }).join('');
  var myq_user_html = myq_user
    ? '<span style="color:var(--myq-text-2)">👤 ' + myq_user.nickname + '</span><a href="profile.html" class="myq_btn myq_ghost">个人中心</a>'
    : '<a href="login.html" class="myq_btn myq_ghost">登录</a><a href="register.html" class="myq_btn">注册</a>';
  myq_wrap.innerHTML =
    '<header class="myq_header" id="myqHeader">' +
      '<nav class="myq_nav">' +
        '<a href="index.html" class="myq_logo">酷我音乐<small>KuWo</small></a>' +
        '<div class="myq_nav_links">' + myq_nav + '</div>' +
        '<div class="myq_nav_user">' + myq_user_html + '</div>' +
      '</nav>' +
    '</header>';
}

/* ---------- 页脚注入 ---------- */
function myq_render_footer() {
  var myq_wrap = document.getElementById('myq_footer_wrap');
  if (!myq_wrap) return;
  myq_wrap.innerHTML =
    '<footer style="text-align:center;padding:24px 16px;color:var(--myq-text-2);font-size:12px;border-top:1px solid var(--myq-border);margin-top:30px">' +
      '<p>酷我音乐 · 三级项目 | 马宇乾 24001010607 | 本地数据驱动，无外部 CDN</p>' +
      '<p style="margin-top:6px"><a href="index.html" style="color:var(--myq-primary)">返回首页</a> · <a href="admin.html" style="color:var(--myq-primary)">后台管理</a></p>' +
    '</footer>';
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
    '<div class="myq_p_ctrl"><button id="myqPlayBtn">▶</button></div>';
  localStorage.setItem('myq_nowplaying', JSON.stringify(myq_s));
  myq_toast('正在播放：' + myq_s.title);
}

/* ---------- 初始化公共组件 ---------- */
function myq_init_common(myq_active) {
  myq_render_header(myq_active);
  myq_render_footer();
  myq_init_scroll();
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
