/*
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：myq_migrate_kuwo —— 把 kuwo/backend/data/db.json 的数据迁移到 MySQL：
        建库 myq_db、建表 myq_category / myq_song / myq_user（字段全部 myq_ 前缀），
        导入 8 分类 + 24 首歌 + 8 个用户（原 2 个 + 补 6 个测试用户，密码 123456），
        并把全部 SQL 追加写入 backend/myq_database.md（可据此在新机器重建数据库）。
  运行：cd backend && node myq_migrate_kuwo.js
*/
require('dotenv').config();
const mysql = require('mysql2/promise');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const myq_dbName = process.env.DB_NAME;
// 收集本次执行的所有 SQL，最后追加到 myq_database.md
const myq_sqlLog = [];
function myq_logSql(myq_label, myq_sql) {
  myq_sqlLog.push(`-- ${myq_label}\n${myq_sql};`);
}

// 与 kuwo 后端一致的密码加盐哈希（sha256(salt + password)）
function myq_hashPassword(myq_password, myq_salt) {
  return crypto.createHash('sha256').update(myq_salt + myq_password).digest('hex');
}
function myq_escape(myq_val) {
  // 简易转义，避免注入与引号破坏 SQL 文本
  if (myq_val === null || myq_val === undefined) return 'NULL';
  const myq_s = String(myq_val).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  return "'" + myq_s + "'";
}

(async () => {
  const myq_cfg = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  };
  let conn;
  try {
    conn = await mysql.createConnection(myq_cfg);
    console.log('[myq] MySQL 连接成功:', myq_cfg.user + '@' + myq_cfg.host);

    // 1. 建库
    const myq_createDb = "CREATE DATABASE IF NOT EXISTS `" + myq_dbName + "` DEFAULT CHARSET utf8mb4";
    await conn.query(myq_createDb);
    myq_logSql('建库', myq_createDb);
    console.log('[myq] 数据库就绪:', myq_dbName);
    await conn.query('USE `' + myq_dbName + '`');

    // 清理旧示例表
    await conn.query('DROP TABLE IF EXISTS myq_article');
    myq_logSql('清理旧示例表', 'DROP TABLE IF EXISTS myq_article');

    // 2. 建三张业务表（字段全部 myq_ 前缀）
    const myq_t_category = `CREATE TABLE IF NOT EXISTS myq_category (
      myq_id INT PRIMARY KEY AUTO_INCREMENT,
      myq_name VARCHAR(50) NOT NULL,
      myq_icon VARCHAR(50),
      myq_color VARCHAR(20)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;
    const myq_t_song = `CREATE TABLE IF NOT EXISTS myq_song (
      myq_id INT PRIMARY KEY AUTO_INCREMENT,
      myq_title VARCHAR(100) NOT NULL,
      myq_artist VARCHAR(100),
      myq_category_id INT,
      myq_cover VARCHAR(100),
      myq_duration VARCHAR(10),
      myq_album VARCHAR(100),
      myq_plays BIGINT DEFAULT 0,
      myq_likes INT DEFAULT 0,
      myq_release_date DATE,
      myq_lyrics TEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;
    const myq_t_user = `CREATE TABLE IF NOT EXISTS myq_user (
      myq_id INT PRIMARY KEY AUTO_INCREMENT,
      myq_username VARCHAR(50) NOT NULL UNIQUE,
      myq_password_hash VARCHAR(64) NOT NULL,
      myq_salt VARCHAR(50) NOT NULL,
      myq_nickname VARCHAR(50),
      myq_email VARCHAR(100),
      myq_role VARCHAR(20) DEFAULT 'user',
      myq_created_at DATETIME
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;
    await conn.query(myq_t_category); myq_logSql('建表 myq_category', myq_t_category);
    await conn.query(myq_t_song); myq_logSql('建表 myq_song', myq_t_song);
    await conn.query(myq_t_user); myq_logSql('建表 myq_user', myq_t_user);
    console.log('[myq] 三张业务表就绪');

    // 3. 清表（幂等，保证重复执行数据干净）
    await conn.query('DELETE FROM myq_song');
    await conn.query('DELETE FROM myq_category');
    await conn.query('DELETE FROM myq_user');
    await conn.query('ALTER TABLE myq_category AUTO_INCREMENT = 1');
    await conn.query('ALTER TABLE myq_song AUTO_INCREMENT = 1');
    await conn.query('ALTER TABLE myq_user AUTO_INCREMENT = 1');

    // 4. 读取 kuwo 旧 JSON 数据
    const myq_dbPath = path.join(__dirname, '..', 'kuwo', 'backend', 'data', 'db.json');
    const myq_db = JSON.parse(fs.readFileSync(myq_dbPath, 'utf-8'));
    console.log('[myq] 读取旧数据: categories=' + myq_db.categories.length + ' songs=' + myq_db.songs.length + ' users=' + myq_db.users.length);

    // 5. 导入分类（指定原始 id）
    for (const c of myq_db.categories) {
      const myq_sql = `INSERT INTO myq_category (myq_id, myq_name, myq_icon, myq_color) VALUES (${c.id}, ${myq_escape(c.name)}, ${myq_escape(c.icon)}, ${myq_escape(c.color)})`;
      await conn.query(myq_sql);
      myq_logSql('插入分类 id=' + c.id, myq_sql);
    }

    // 6. 导入歌曲（指定原始 id）
    for (const s of myq_db.songs) {
      const myq_sql = `INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (${s.id}, ${myq_escape(s.title)}, ${myq_escape(s.artist)}, ${s.categoryId}, ${myq_escape(s.cover)}, ${myq_escape(s.duration)}, ${myq_escape(s.album)}, ${s.plays}, ${s.likes}, ${myq_escape(s.releaseDate)}, ${myq_escape(s.lyrics)})`;
      await conn.query(myq_sql);
      myq_logSql('插入歌曲 id=' + s.id, myq_sql);
    }

    // 7. 导入原 2 个用户（admin / myqtest，密码保持不变）
    for (const u of myq_db.users) {
      const myq_sql = `INSERT INTO myq_user (myq_id, myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (${u.id}, ${myq_escape(u.username)}, ${myq_escape(u.passwordHash)}, ${myq_escape(u.salt)}, ${myq_escape(u.nickname)}, ${myq_escape(u.email)}, ${myq_escape(u.role)}, ${myq_escape(u.createdAt)})`;
      await conn.query(myq_sql);
      myq_logSql('插入用户 id=' + u.id + ' ' + u.username, myq_sql);
    }

    // 8. 补 6 个测试用户（使 myq_user 达到 8 条，密码统一 123456，盐与哈希现场生成）
    const myq_extra = [
      { id: 3, username: 'zhangsan', nickname: '张三', email: 'zhangsan@kuwo.com' },
      { id: 4, username: 'lisi', nickname: '李四', email: 'lisi@kuwo.com' },
      { id: 5, username: 'wangwu', nickname: '王五', email: 'wangwu@kuwo.com' },
      { id: 6, username: 'zhaoliu', nickname: '赵六', email: 'zhaoliu@kuwo.com' },
      { id: 7, username: 'qianqi', nickname: '钱七', email: 'qianqi@kuwo.com' },
      { id: 8, username: 'sunba', nickname: '孙八', email: 'sunba@kuwo.com' },
    ];
    for (const u of myq_extra) {
      const myq_salt = 'myq_salt_' + crypto.randomBytes(4).toString('hex');
      const myq_hash = myq_hashPassword('123456', myq_salt);
      const myq_sql = `INSERT INTO myq_user (myq_id, myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (${u.id}, ${myq_escape(u.username)}, ${myq_escape(myq_hash)}, ${myq_escape(myq_salt)}, ${myq_escape(u.nickname)}, ${myq_escape(u.email)}, 'user', '2026-12-10 00:00:00')`;
      await conn.query(myq_sql);
      myq_logSql('插入测试用户 id=' + u.id + ' ' + u.username + ' (密码123456)', myq_sql);
    }

    // 9. 验证
    const [c1] = await conn.query('SELECT COUNT(*) AS n FROM myq_category');
    const [c2] = await conn.query('SELECT COUNT(*) AS n FROM myq_song');
    const [c3] = await conn.query('SELECT COUNT(*) AS n FROM myq_user');
    console.log('[myq] 迁移完成：分类=' + c1[0].n + ' 歌曲=' + c2[0].n + ' 用户=' + c3[0].n);

    // 10. 把全部 SQL 追加到 myq_database.md（含时间头）
    const myq_now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
    const myq_md = '\n## ' + myq_now + ' 酷我音乐数据库迁移\n\n' + myq_sqlLog.join('\n\n') + '\n';
    fs.appendFileSync(path.join(__dirname, 'myq_database.md'), myq_md, 'utf-8');
    console.log('[myq] SQL 已追加到 backend/myq_database.md（共 ' + myq_sqlLog.length + ' 条）');

    console.log('[myq] 测试账号：admin/admin123、myqtest/test123、zhangsan~sunba / 123456');
  } catch (err) {
    console.error('[myq] 迁移失败:', err.message);
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
})();
