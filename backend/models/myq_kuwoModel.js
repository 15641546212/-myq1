/*
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：models/myq_kuwoModel —— 酷我音乐数据访问层：封装分类/歌曲/用户的全部 SQL，
        数据库表字段均为 myq_ 前缀，查询时用 AS 映射为前端期望的驼峰字段（id/title/...）。
*/
const myq_pool = require('../config/db');

// 歌曲联表（带分类名/颜色）的公共 SELECT 字段
const myq_SONG_FIELDS = `s.myq_id AS id, s.myq_title AS title, s.myq_artist AS artist,
  s.myq_category_id AS categoryId, s.myq_cover AS cover, s.myq_duration AS duration,
  s.myq_album AS album, s.myq_plays AS plays, s.myq_likes AS likes,
  s.myq_release_date AS releaseDate, s.myq_lyrics AS lyrics,
  c.myq_name AS categoryName, c.myq_color AS categoryColor`;
const myq_SONG_FROM = 'FROM myq_song s LEFT JOIN myq_category c ON s.myq_category_id = c.myq_id';
// 用户公共 SELECT 字段（含密码哈希，controller 层按需脱敏）
const myq_USER_FIELDS = 'myq_id AS id, myq_username AS username, myq_password_hash AS passwordHash, myq_salt AS salt, myq_nickname AS nickname, myq_email AS email, myq_role AS role, myq_created_at AS createdAt';

const myq_model = {
  /* ---------------- 分类 ---------------- */
  async allCategories() {
    const [myq_rows] = await myq_pool.query('SELECT myq_id AS id, myq_name AS name, myq_icon AS icon, myq_color AS color FROM myq_category ORDER BY myq_id');
    return myq_rows;
  },
  async createCategory(myq_name, myq_icon, myq_color) {
    const [myq_r] = await myq_pool.query('INSERT INTO myq_category (myq_name, myq_icon, myq_color) VALUES (?,?,?)', [myq_name, myq_icon, myq_color]);
    return myq_r.insertId;
  },
  async updateCategory(myq_id, myq_fields) {
    const myq_sets = [], myq_vals = [];
    if (myq_fields.name !== undefined) { myq_sets.push('myq_name=?'); myq_vals.push(myq_fields.name); }
    if (myq_fields.icon !== undefined) { myq_sets.push('myq_icon=?'); myq_vals.push(myq_fields.icon); }
    if (myq_fields.color !== undefined) { myq_sets.push('myq_color=?'); myq_vals.push(myq_fields.color); }
    if (!myq_sets.length) return 0;
    myq_vals.push(myq_id);
    const [myq_r] = await myq_pool.query(`UPDATE myq_category SET ${myq_sets.join(',')} WHERE myq_id=?`, myq_vals);
    return myq_r.affectedRows;
  },
  async deleteCategory(myq_id) {
    const [myq_r] = await myq_pool.query('DELETE FROM myq_category WHERE myq_id=?', [myq_id]);
    return myq_r.affectedRows;
  },

  /* ---------------- 歌曲 ---------------- */
  async countSongs(myq_categoryId) {
    let myq_sql = 'SELECT COUNT(*) AS n FROM myq_song'; const myq_args = [];
    if (myq_categoryId) { myq_sql += ' WHERE myq_category_id=?'; myq_args.push(myq_categoryId); }
    const [[{ n }]] = await myq_pool.query(myq_sql, myq_args);
    return n;
  },
  async songListPage(myq_categoryId, myq_offset, myq_limit) {
    let myq_where = ''; const myq_args = [];
    if (myq_categoryId) { myq_where = ' WHERE s.myq_category_id=?'; myq_args.push(myq_categoryId); }
    myq_args.push(myq_limit, myq_offset);
    const [myq_rows] = await myq_pool.query(`SELECT ${myq_SONG_FIELDS} ${myq_SONG_FROM}${myq_where} ORDER BY s.myq_id DESC LIMIT ? OFFSET ?`, myq_args);
    return myq_rows;
  },
  async songById(myq_id) {
    const [myq_rows] = await myq_pool.query(`SELECT ${myq_SONG_FIELDS} ${myq_SONG_FROM} WHERE s.myq_id=?`, [myq_id]);
    return myq_rows[0] || null;
  },
  async songsByCategory(myq_categoryId, myq_excludeId, myq_limit) {
    const [myq_rows] = await myq_pool.query(`SELECT ${myq_SONG_FIELDS} ${myq_SONG_FROM} WHERE s.myq_category_id=? AND s.myq_id<>? ORDER BY s.myq_id LIMIT ?`, [myq_categoryId, myq_excludeId, myq_limit]);
    return myq_rows;
  },
  async countSearch(myq_kw) {
    const [[{ n }]] = await myq_pool.query('SELECT COUNT(*) AS n FROM myq_song WHERE myq_title LIKE ? OR myq_artist LIKE ? OR myq_album LIKE ?', [`%${myq_kw}%`, `%${myq_kw}%`, `%${myq_kw}%`]);
    return n;
  },
  async searchSongs(myq_kw, myq_offset, myq_limit) {
    const [myq_rows] = await myq_pool.query(`SELECT ${myq_SONG_FIELDS} ${myq_SONG_FROM} WHERE s.myq_title LIKE ? OR s.myq_artist LIKE ? OR s.myq_album LIKE ? ORDER BY s.myq_id DESC LIMIT ? OFFSET ?`, [`%${myq_kw}%`, `%${myq_kw}%`, `%${myq_kw}%`, myq_limit, myq_offset]);
    return myq_rows;
  },
  async countAdminSongs(myq_kw) {
    const [[{ n }]] = await myq_pool.query('SELECT COUNT(*) AS n FROM myq_song WHERE myq_title LIKE ? OR myq_artist LIKE ?', [`%${myq_kw}%`, `%${myq_kw}%`]);
    return n;
  },
  async adminSongList(myq_kw, myq_offset, myq_limit) {
    const [myq_rows] = await myq_pool.query(`SELECT ${myq_SONG_FIELDS} ${myq_SONG_FROM} WHERE s.myq_title LIKE ? OR s.myq_artist LIKE ? ORDER BY s.myq_id DESC LIMIT ? OFFSET ?`, [`%${myq_kw}%`, `%${myq_kw}%`, myq_limit, myq_offset]);
    return myq_rows;
  },
  async createSong(myq_d) {
    const [myq_r] = await myq_pool.query('INSERT INTO myq_song (myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [myq_d.title || '未命名', myq_d.artist || '未知歌手', myq_d.categoryId || 1, myq_d.cover || 'cover_1.jpg', myq_d.duration || '03:00', myq_d.album || '未知专辑', myq_d.plays || 0, myq_d.likes || 0, myq_d.releaseDate || null, myq_d.lyrics || '']);
    return myq_r.insertId;
  },
  async updateSong(myq_id, myq_d) {
    const myq_sets = [], myq_vals = [];
    const myq_map = { title: 'myq_title', artist: 'myq_artist', categoryId: 'myq_category_id', cover: 'myq_cover', duration: 'myq_duration', album: 'myq_album', plays: 'myq_plays', likes: 'myq_likes', releaseDate: 'myq_release_date', lyrics: 'myq_lyrics' };
    for (const k of Object.keys(myq_map)) { if (myq_d[k] !== undefined) { myq_sets.push(myq_map[k] + '=?'); myq_vals.push(myq_d[k]); } }
    if (!myq_sets.length) return 0;
    myq_vals.push(myq_id);
    const [myq_r] = await myq_pool.query(`UPDATE myq_song SET ${myq_sets.join(',')} WHERE myq_id=?`, myq_vals);
    return myq_r.affectedRows;
  },
  async deleteSong(myq_id) {
    const [myq_r] = await myq_pool.query('DELETE FROM myq_song WHERE myq_id=?', [myq_id]);
    return myq_r.affectedRows;
  },
  async allSongs() {
    const [myq_rows] = await myq_pool.query(`SELECT ${myq_SONG_FIELDS} ${myq_SONG_FROM} ORDER BY s.myq_id DESC`);
    return myq_rows;
  },

  /* ---------------- 用户 ---------------- */
  async userByUsername(myq_username) {
    const [myq_rows] = await myq_pool.query(`SELECT ${myq_USER_FIELDS} FROM myq_user WHERE myq_username=?`, [myq_username]);
    return myq_rows[0] || null;
  },
  async userById(myq_id) {
    const [myq_rows] = await myq_pool.query(`SELECT ${myq_USER_FIELDS} FROM myq_user WHERE myq_id=?`, [myq_id]);
    return myq_rows[0] || null;
  },
  async createUser(myq_u) {
    const [myq_r] = await myq_pool.query('INSERT INTO myq_user (myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (?,?,?,?,?,?,?)',
      [myq_u.username, myq_u.passwordHash, myq_u.salt, myq_u.nickname, myq_u.email, myq_u.role || 'user', myq_u.createdAt]);
    return myq_r.insertId;
  },
  async countUsers(myq_kw) {
    if (myq_kw) {
      const [[{ n }]] = await myq_pool.query('SELECT COUNT(*) AS n FROM myq_user WHERE myq_username LIKE ? OR myq_nickname LIKE ?', [`%${myq_kw}%`, `%${myq_kw}%`]);
      return n;
    }
    const [[{ n }]] = await myq_pool.query('SELECT COUNT(*) AS n FROM myq_user');
    return n;
  },
  async userList(myq_kw, myq_offset, myq_limit) {
    if (myq_kw) {
      const [myq_rows] = await myq_pool.query(`SELECT ${myq_USER_FIELDS} FROM myq_user WHERE myq_username LIKE ? OR myq_nickname LIKE ? ORDER BY myq_id LIMIT ? OFFSET ?`, [`%${myq_kw}%`, `%${myq_kw}%`, myq_limit, myq_offset]);
      return myq_rows;
    }
    const [myq_rows] = await myq_pool.query(`SELECT ${myq_USER_FIELDS} FROM myq_user ORDER BY myq_id LIMIT ? OFFSET ?`, [myq_limit, myq_offset]);
    return myq_rows;
  },
  async updateUser(myq_id, myq_d) {
    const myq_sets = [], myq_vals = [];
    const myq_map = { username: 'myq_username', passwordHash: 'myq_password_hash', salt: 'myq_salt', nickname: 'myq_nickname', email: 'myq_email', role: 'myq_role' };
    for (const k of Object.keys(myq_map)) { if (myq_d[k] !== undefined) { myq_sets.push(myq_map[k] + '=?'); myq_vals.push(myq_d[k]); } }
    if (!myq_sets.length) return 0;
    myq_vals.push(myq_id);
    const [myq_r] = await myq_pool.query(`UPDATE myq_user SET ${myq_sets.join(',')} WHERE myq_id=?`, myq_vals);
    return myq_r.affectedRows;
  },
  async deleteUser(myq_id) {
    const [myq_r] = await myq_pool.query('DELETE FROM myq_user WHERE myq_id=?', [myq_id]);
    return myq_r.affectedRows;
  },

  /* ---------------- 统计 ---------------- */
  async statOverview() {
    const [[{ n: totalSongs }]] = await myq_pool.query('SELECT COUNT(*) AS n FROM myq_song');
    const [[{ n: totalUsers }]] = await myq_pool.query('SELECT COUNT(*) AS n FROM myq_user');
    const [[{ n: totalCategories }]] = await myq_pool.query('SELECT COUNT(*) AS n FROM myq_category');
    const [[{ s: totalPlays }]] = await myq_pool.query('SELECT COALESCE(SUM(myq_plays),0) AS s FROM myq_song');
    const [myq_byCat] = await myq_pool.query('SELECT c.myq_name AS name, c.myq_color AS color, COUNT(s.myq_id) AS value FROM myq_category c LEFT JOIN myq_song s ON s.myq_category_id=c.myq_id GROUP BY c.myq_id, c.myq_name, c.myq_color ORDER BY c.myq_id');
    return { totalSongs, totalUsers, totalCategories, totalPlays, songsByCategory: myq_byCat };
  },
};

module.exports = myq_model;
