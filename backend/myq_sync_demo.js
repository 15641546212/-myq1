/*
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-14 | 大模型：Trae
  功能：myq_sync_demo —— 把 MySQL 中的分类/歌曲/用户导出为前端演示数据 frontend/data/demo.json，
        使 GitHub Pages 线上站点的数据与本地后台一致。后台新增歌曲后执行一次本脚本，
        再提交推送即可在线上首页/列表页看到新歌（线上演示账号密码统一为 123456，admin 为 admin123）。
  用法：cd backend && node myq_sync_demo.js
*/
const myq_pool = require('./config/db');
const myq_fs = require('fs');
const myq_path = require('path');

(async () => {
  const [myq_cats] = await myq_pool.query('SELECT myq_id AS id, myq_name AS name, myq_icon AS icon, myq_color AS color FROM myq_category ORDER BY myq_id');
  const [myq_songs] = await myq_pool.query(`SELECT s.myq_id AS id, s.myq_title AS title, s.myq_artist AS artist,
    s.myq_category_id AS categoryId, s.myq_cover AS cover, s.myq_duration AS duration,
    s.myq_album AS album, s.myq_plays AS plays, s.myq_likes AS likes,
    s.myq_release_date AS releaseDate, s.myq_lyrics AS lyrics,
    c.myq_name AS categoryName, c.myq_color AS categoryColor
    FROM myq_song s LEFT JOIN myq_category c ON s.myq_category_id=c.myq_id ORDER BY s.myq_id DESC`);
  const [myq_users] = await myq_pool.query('SELECT myq_id AS id, myq_username AS username, myq_nickname AS nickname, myq_email AS email, myq_role AS role FROM myq_user ORDER BY myq_id');
  // 线上不能暴露真实密码哈希，统一使用演示密码（本地真实登录仍走 MySQL）
  myq_users.forEach(u => { u.password = u.username === 'admin' ? 'admin123' : '123456'; });
  const myq_data = {
    version: String(Date.now()),
    categories: myq_cats,
    songs: myq_songs,
    users: myq_users,
  };
  const myq_out = myq_path.join(__dirname, '..', 'frontend', 'data', 'demo.json');
  myq_fs.writeFileSync(myq_out, JSON.stringify(myq_data), 'utf8');
  console.log('[myq] 已同步演示数据：' + myq_songs.length + ' 首歌曲 / ' + myq_cats.length + ' 个分类 / ' + myq_users.length + ' 个用户');
  console.log('[myq] 输出文件：' + myq_out);
  await myq_pool.end();
})().catch(e => { console.error('[myq] 同步失败：', e.message); process.exit(1); });
