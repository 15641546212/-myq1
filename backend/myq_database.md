<!--
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：backend 数据库变更记录 —— 按执行顺序追加 SQL，仅凭此文件可在新机器重建数据库
-->
# backend/myq_database.md

> 用途：每次建表、改表或插入数据后，**按执行顺序追加**对应 SQL 语句（含测试数据的 INSERT）。
> 要求：禁止覆盖已有内容；仅凭本文件即可在新机器上完整重建数据库。
> 表名、字段名一律以 `myq_` 开头；每张表建立后插入 ≥8 条有真实业务意义的测试数据。

---

## SQL 变更记录（按执行顺序追加）

```sql
-- 2026-12-10 初始建库（示例，首次真实建库时替换/保留）
CREATE DATABASE IF NOT EXISTS myq_db DEFAULT CHARSET utf8mb4;
USE myq_db;

-- 示例表（真实开发时替换为业务表，每张表追加 ≥8 条 INSERT）
CREATE TABLE IF NOT EXISTS myq_demo (
  myq_id INT PRIMARY KEY AUTO_INCREMENT,
  myq_name VARCHAR(64) NOT NULL,
  myq_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO myq_demo (myq_name) VALUES
  ('示例数据1'),('示例数据2'),('示例数据3'),('示例数据4'),
  ('示例数据5'),('示例数据6'),('示例数据7'),('示例数据8');
```

> 说明：上述为格式示例。真实建表/改表/插数时，在下方**追加**新的 SQL 块，勿修改历史块。

---

### 2026-12-10 初始化：建库 myq_db + 建表 myq_article + 插入 8 条测试数据

```sql
-- 建库
CREATE DATABASE IF NOT EXISTS myq_db DEFAULT CHARSET utf8mb4;
USE myq_db;

-- 建表：文章表
CREATE TABLE IF NOT EXISTS myq_article (
  myq_id INT PRIMARY KEY AUTO_INCREMENT,
  myq_title VARCHAR(120) NOT NULL,
  myq_content TEXT,
  myq_author VARCHAR(60),
  myq_created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入 8 条有真实业务意义的测试数据
INSERT INTO myq_article (myq_title, myq_content, myq_author) VALUES
  ('如何学好高级网页设计', '从 HTML/CSS 基础到前后端分离，循序渐进是关键。', '马宇乾'),
  ('Express 中间件原理解析', '中间件是 Express 的核心，请求会依次经过注册的中间件函数。', '马宇乾'),
  ('MySQL 索引优化实践', '合理使用索引可以大幅提升查询性能，但过多索引会拖慢写入。', '马宇乾'),
  ('RESTful 接口设计规范', '接口以资源为中心，使用标准 HTTP 方法与状态码表达语义。', '马宇乾'),
  ('前端跨域解决方案', '后端配置 CORS 响应头是前后端分离项目最常用的跨域方案。', '马宇乾'),
  ('环境变量与密钥安全', '敏感信息（如数据库密码）应放在 .env 中，禁止硬编码进代码。', '马宇乾'),
  ('MVC 分层架构说明', 'Model 处理数据、View 负责展示、Controller 衔接请求与业务逻辑。', '马宇乾'),
  ('课程项目心得体会', '完成一个前后端分离项目，对全栈开发流程有了更完整的认识。', '马宇乾');
```

## 2026-12-10 13:51:58 酷我音乐数据库迁移

-- 建库
CREATE DATABASE IF NOT EXISTS `myq_db` DEFAULT CHARSET utf8mb4;

-- 清理旧示例表
DROP TABLE IF EXISTS myq_article;

-- 建表 myq_category
CREATE TABLE IF NOT EXISTS myq_category (
      myq_id INT PRIMARY KEY AUTO_INCREMENT,
      myq_name VARCHAR(50) NOT NULL,
      myq_icon VARCHAR(50),
      myq_color VARCHAR(20)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 建表 myq_song
CREATE TABLE IF NOT EXISTS myq_song (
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 建表 myq_user
CREATE TABLE IF NOT EXISTS myq_user (
      myq_id INT PRIMARY KEY AUTO_INCREMENT,
      myq_username VARCHAR(50) NOT NULL UNIQUE,
      myq_password_hash VARCHAR(64) NOT NULL,
      myq_salt VARCHAR(50) NOT NULL,
      myq_nickname VARCHAR(50),
      myq_email VARCHAR(100),
      myq_role VARCHAR(20) DEFAULT 'user',
      myq_created_at DATETIME
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入分类 id=1
INSERT INTO myq_category (myq_id, myq_name, myq_icon, myq_color) VALUES (1, '流行', 'icon-liuxing', '#ff6a00');

-- 插入分类 id=2
INSERT INTO myq_category (myq_id, myq_name, myq_icon, myq_color) VALUES (2, '摇滚', 'icon-yaogun', '#e53935');

-- 插入分类 id=3
INSERT INTO myq_category (myq_id, myq_name, myq_icon, myq_color) VALUES (3, '民谣', 'icon-minyao', '#8bc34a');

-- 插入分类 id=4
INSERT INTO myq_category (myq_id, myq_name, myq_icon, myq_color) VALUES (4, '电子', 'icon-dianzi', '#2196f3');

-- 插入分类 id=5
INSERT INTO myq_category (myq_id, myq_name, myq_icon, myq_color) VALUES (5, '古典', 'icon-gudian', '#ffb300');

-- 插入分类 id=6
INSERT INTO myq_category (myq_id, myq_name, myq_icon, myq_color) VALUES (6, '说唱', 'icon-shuochang', '#7e57c2');

-- 插入分类 id=7
INSERT INTO myq_category (myq_id, myq_name, myq_icon, myq_color) VALUES (7, '爵士', 'icon-jueshi', '#5d4037');

-- 插入分类 id=8
INSERT INTO myq_category (myq_id, myq_name, myq_icon, myq_color) VALUES (8, '轻音乐', 'icon-qingyinyue', '#26a69a');

-- 插入歌曲 id=1
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (1, '晴天', '周杰伦', 1, 'cover_1.jpg', '04:29', '叶惠美', 9823000, 45200, '2003-07-31', '故事的小黄花
从出生那年就飘着
童年的荡秋千
随记忆一直晃到现在
吹着前奏望着天空
我想起花瓣试着掉落');

-- 插入歌曲 id=2
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (2, '起风了', '买辣椒也用券', 1, 'cover_2.jpg', '05:26', '起风了', 7654000, 38900, '2017-02-22', '这一路上走走停停
顺着少年漂流的痕迹
迈出车站的前一刻
竟有些犹豫
不禁笑这近乡情怯
仍无可避免');

-- 插入歌曲 id=3
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (3, '后来', '刘若英', 1, 'cover_3.jpg', '05:40', '我等你', 6543000, 33400, '1999-11-01', '后来
我总算学会了如何去爱
可惜你早已远去
消失在人海
后来
终于在眼泪中明白
有些人一旦错过就不再');

-- 插入歌曲 id=4
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (4, '夜曲', '周杰伦', 2, 'cover_4.jpg', '03:46', '十一月的萧邦', 8932000, 41000, '2005-11-01', '一群嗜血的蚂蚁
被腐肉所吸引
我面无表情
看孤独的风景
失去你爱恨开始分明
失去你还有什么事好关心');

-- 插入歌曲 id=5
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (5, '光辉岁月', 'Beyond', 2, 'cover_5.jpg', '05:23', '命运派对', 7123000, 36700, '1990-09-01', '钟声响起归家的讯号
在他生命里
仿佛带点唏嘘
黑色肌肤给他的意义
是一生奉献肤色斗争中');

-- 插入歌曲 id=6
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (6, '怒放的生命', '汪峰', 2, 'cover_6.jpg', '04:30', '怒放的生命', 5890000, 29800, '2005-12-28', '曾经多少次跌倒在路上
曾经多少次折断过翅膀
如今我已不再感到彷徨
我想超越这平凡的生活');

-- 插入歌曲 id=7
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (7, '成都', '赵雷', 3, 'cover_1.jpg', '05:28', '无法长大', 8120000, 40200, '2016-12-21', '让我掉下眼泪的
不止昨夜的酒
让我依依不舍的
不止你的温柔
余路还要走多久
你攥着我的手');

-- 插入歌曲 id=8
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (8, '南山南', '马頔', 3, 'cover_2.jpg', '05:25', '孤岛', 6780000, 34500, '2014-09-26', '你在南方的艳阳里
大雪纷飞
我在北方的寒夜里
四季如春
如果天黑之前来得及
我要忘了你的眼睛');

-- 插入歌曲 id=9
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (9, '安和桥', '宋冬野', 3, 'cover_3.jpg', '05:39', '安和桥北', 5980000, 30100, '2013-08-26', '让我再看你一遍
从南到北
像是被五环路蒙住的双眼
请你再讲一遍
关于那天
抱着盒子的姑娘和擦汗的男人');

-- 插入歌曲 id=10
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (10, 'Faded', 'Alan Walker', 4, 'cover_4.jpg', '03:32', 'Different World', 12300000, 61200, '2015-12-04', 'You were the shadow to my light
Did you feel us
Another start
You fade away
Afraid our aim is out of sight');

-- 插入歌曲 id=11
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (11, 'Alone', 'Marshmello', 4, 'cover_5.jpg', '04:33', 'Alone', 9870000, 48900, '2016-05-06', 'I\'m so alone
Nothing feels like home
I\'m so alone
Trying to find my way back home to you');

-- 插入歌曲 id=12
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (12, 'The Spectre', 'Alan Walker', 4, 'cover_6.jpg', '03:13', 'The Spectre', 7650000, 37800, '2017-09-15', 'Hello, hello
Can you hear me as I scream your name
Hello, hello
Do you need me, do you want me anymore');

-- 插入歌曲 id=13
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (13, '致爱丽丝', '贝多芬', 5, 'cover_1.jpg', '03:00', '古典精选', 4320000, 21800, '1810-01-01', '（钢琴曲，无歌词）
优雅的旋律在指尖流淌
像一封写给爱丽丝的情书');

-- 插入歌曲 id=14
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (14, '卡农', '帕赫贝尔', 5, 'cover_2.jpg', '05:30', '古典精选', 5120000, 25600, '1680-01-01', '（弦乐曲，无歌词）
庄严而温暖的声部交织
是永恒循环的和谐之美');

-- 插入歌曲 id=15
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (15, '月光奏鸣曲', '贝多芬', 5, 'cover_3.jpg', '06:30', '古典精选', 3980000, 19900, '1802-01-01', '（钢琴奏鸣曲，无歌词）
第一乐章如月光洒在湖面
静谧中涌动着深沉的情感');

-- 插入歌曲 id=16
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (16, '野狼disco', '宝石Gem', 6, 'cover_4.jpg', '03:59', '野狼disco', 10230000, 50800, '2019-09-02', '心里的花我想要带你回家
在那深夜酒吧
哪管它是真是假
请你尽情摇摆忘记钟意的他');

-- 插入歌曲 id=17
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (17, '星球坠落', '艾热', 6, 'cover_5.jpg', '03:45', '星球坠落', 6780000, 33900, '2018-08-08', '想摘下星星给你
摘下月亮给你
摘下太阳给你
你想要我都给你');

-- 插入歌曲 id=18
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (18, '目不转睛', '王以太', 6, 'cover_6.jpg', '03:20', 'Feel & Sight', 5430000, 27200, '2018-05-20', '我正在看着你
看着你目不转睛
你丢的爱正在看你
等待你认领');

-- 插入歌曲 id=19
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (19, 'Take Five', 'Dave Brubeck', 7, 'cover_1.jpg', '05:24', 'Time Out', 3210000, 16100, '1959-01-01', '（爵士演奏曲，无歌词）
5/4拍的经典节奏
萨克斯与钢琴的即兴对话');

-- 插入歌曲 id=20
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (20, 'So What', 'Miles Davis', 7, 'cover_2.jpg', '09:22', 'Kind of Blue', 4120000, 20600, '1959-08-17', '（爵士演奏曲，无歌词）
调式爵士的巅峰之作
冷静而深邃的夜色氛围');

-- 插入歌曲 id=21
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (21, 'Fly Me To The Moon', 'Frank Sinatra', 7, 'cover_3.jpg', '02:27', 'It Might as Well Be Swing', 5670000, 28400, '1964-01-01', 'Fly me to the moon
Let me play among the stars
Let me see what spring is like
On a-Jupiter and Mars');

-- 插入歌曲 id=22
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (22, '天空之城', '久石让', 8, 'cover_4.jpg', '04:14', '天空之城', 7890000, 39500, '1986-08-02', '（电影配乐，无歌词）
漂浮在云端的城堡
纯净而忧伤的童话旋律');

-- 插入歌曲 id=23
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (23, '菊次郎的夏天', '久石让', 8, 'cover_5.jpg', '03:47', '菊次郎的夏天', 9010000, 45100, '1999-05-26', '（电影配乐，无歌词）
夏天的风拂过稻田
明亮又温暖的童年记忆');

-- 插入歌曲 id=24
INSERT INTO myq_song (myq_id, myq_title, myq_artist, myq_category_id, myq_cover, myq_duration, myq_album, myq_plays, myq_likes, myq_release_date, myq_lyrics) VALUES (24, '秋日私语', '理查德·克莱德曼', 8, 'cover_6.jpg', '03:20', '命运', 4560000, 22800, '1978-01-01', '（钢琴曲，无歌词）
落叶纷飞的秋日午后
浪漫而略带惆怅的低语');

-- 插入用户 id=1 admin
INSERT INTO myq_user (myq_id, myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (1, 'admin', 'e290f4b62b01ad14bb550abd063f54b2233e70cc42741275da286cf7d75fbc99', 'myq_salt_admin', '管理员', 'admin@kuwo.com', 'admin', '2026-01-01 00:00:00');

-- 插入用户 id=2 myqtest
INSERT INTO myq_user (myq_id, myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (2, 'myqtest', '48ebc0b98b81b0839262c47f935dac27a1f843d736f3aa9ff480c7a0d4bea045', 'myq_salt_test', '音乐小达人', 'test@kuwo.com', 'user', '2026-06-01 12:00:00');

-- 插入测试用户 id=3 zhangsan (密码123456)
INSERT INTO myq_user (myq_id, myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (3, 'zhangsan', 'ce8c6209d64264b99d673a688b995751527cddacaf3e7b5ac0888ef94c7d6f6e', 'myq_salt_0ddd5b50', '张三', 'zhangsan@kuwo.com', 'user', '2026-12-10 00:00:00');

-- 插入测试用户 id=4 lisi (密码123456)
INSERT INTO myq_user (myq_id, myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (4, 'lisi', '5be457abb8b253eea28fbf561f2bccc258fe3f48283fb4d2003f0dcb437f5304', 'myq_salt_a4879243', '李四', 'lisi@kuwo.com', 'user', '2026-12-10 00:00:00');

-- 插入测试用户 id=5 wangwu (密码123456)
INSERT INTO myq_user (myq_id, myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (5, 'wangwu', '9488989eb5f19f4cd8dcb32d2796c87404a1f80bf491d5052349c414c8c3a53c', 'myq_salt_b75b31d0', '王五', 'wangwu@kuwo.com', 'user', '2026-12-10 00:00:00');

-- 插入测试用户 id=6 zhaoliu (密码123456)
INSERT INTO myq_user (myq_id, myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (6, 'zhaoliu', '7ca90da0f790408aa1f1731992ada822ccd755b160a7b41384b33107948be44b', 'myq_salt_e7529801', '赵六', 'zhaoliu@kuwo.com', 'user', '2026-12-10 00:00:00');

-- 插入测试用户 id=7 qianqi (密码123456)
INSERT INTO myq_user (myq_id, myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (7, 'qianqi', 'fb2dde1b1feba6a89f7afdb3cd01883af07fd0439481cb26547ed6f5d77e49c3', 'myq_salt_b82fae63', '钱七', 'qianqi@kuwo.com', 'user', '2026-12-10 00:00:00');

-- 插入测试用户 id=8 sunba (密码123456)
INSERT INTO myq_user (myq_id, myq_username, myq_password_hash, myq_salt, myq_nickname, myq_email, myq_role, myq_created_at) VALUES (8, 'sunba', '4b683c8639b55f4b11c9609ebf09053b7a862dce5073173f181e2a9d4fda160b', 'myq_salt_2e267637', '孙八', 'sunba@kuwo.com', 'user', '2026-12-10 00:00:00');

## 2026-12-10 14:27:11 首页歌曲封面区分（避免封面重复）

```sql
UPDATE myq_song SET myq_cover = 'cover_7.jpg' WHERE myq_id = 7;
UPDATE myq_song SET myq_cover = 'cover_8.jpg' WHERE myq_id = 8;
UPDATE myq_song SET myq_cover = 'cover_9.jpg' WHERE myq_id = 9;
UPDATE myq_song SET myq_cover = 'cover_10.jpg' WHERE myq_id = 10;
```

-- 2026-12-14 13:37:03 前后端联通演示：后台新增歌曲后前端立即可见（接口 POST /api/admin/songs 写入，演示后已删除）
-- INSERT INTO myq_song (myq_title,myq_artist,myq_album,myq_category_id,myq_cover,myq_duration,myq_plays) VALUES ('老师演示歌曲','马宇乾','演示专辑',1,'cover_1.jpg','03:30',1);
-- DELETE FROM myq_song WHERE myq_title='老师演示歌曲';

-- 2026-12-14 14:06:13 学生个人账号密码重置为演示密码（哈希+salt 由 myq_utils 生成，此处不记录明文哈希）
-- UPDATE myq_user SET myq_password_hash='<hash>', myq_salt='<salt>' WHERE myq_username='qw12333333';
