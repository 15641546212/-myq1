# 数据库文档 · 酷我音乐

> 存储方式：本地 JSON 文件（`backend/data/db.json`），由 Express 后端读写。
> 以下给出等价的关系型表结构与建表 SQL，可据此在 MySQL 中重建数据库。

## 一、表结构

### 1. myq_categories（分类表）
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| myq_id | INT | PK, AUTO_INCREMENT | 分类 ID |
| myq_name | VARCHAR(32) | NOT NULL | 分类名（流行/摇滚/民谣…） |
| myq_icon | VARCHAR(64) | | 图标类名 |
| myq_color | VARCHAR(16) | | 主题色（#ff6a00） |

### 2. myq_songs（歌曲表）
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| myq_id | INT | PK, AUTO_INCREMENT | 歌曲 ID |
| myq_title | VARCHAR(128) | NOT NULL | 歌名 |
| myq_artist | VARCHAR(64) | NOT NULL | 歌手 |
| myq_category_id | INT | FK → myq_categories.myq_id | 分类 ID |
| myq_cover | VARCHAR(128) | | 封面图文件名 |
| myq_duration | VARCHAR(8) | | 时长（mm:ss） |
| myq_album | VARCHAR(128) | | 专辑 |
| myq_plays | BIGINT | DEFAULT 0 | 播放量 |
| myq_likes | INT | DEFAULT 0 | 收藏数 |
| myq_release_date | DATE | | 发行日期 |
| myq_lyrics | TEXT | | 歌词 |

### 3. myq_users（用户表）
| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| myq_id | INT | PK, AUTO_INCREMENT | 用户 ID |
| myq_username | VARCHAR(32) | UNIQUE, NOT NULL | 用户名 |
| myq_password_hash | VARCHAR(64) | NOT NULL | 密码 SHA256 哈希 |
| myq_salt | VARCHAR(32) | NOT NULL | 密码盐值 |
| myq_nickname | VARCHAR(32) | | 昵称 |
| myq_email | VARCHAR(64) | | 邮箱 |
| myq_role | VARCHAR(16) | DEFAULT 'user' | 角色：admin/user |
| myq_created_at | DATETIME | | 注册时间 |

## 二、建表 SQL（MySQL，可重建）

```sql
CREATE TABLE myq_categories (
  myq_id INT PRIMARY KEY AUTO_INCREMENT,
  myq_name VARCHAR(32) NOT NULL,
  myq_icon VARCHAR(64),
  myq_color VARCHAR(16)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE myq_songs (
  myq_id INT PRIMARY KEY AUTO_INCREMENT,
  myq_title VARCHAR(128) NOT NULL,
  myq_artist VARCHAR(64) NOT NULL,
  myq_category_id INT,
  myq_cover VARCHAR(128),
  myq_duration VARCHAR(8),
  myq_album VARCHAR(128),
  myq_plays BIGINT DEFAULT 0,
  myq_likes INT DEFAULT 0,
  myq_release_date DATE,
  myq_lyrics TEXT,
  FOREIGN KEY (myq_category_id) REFERENCES myq_categories(myq_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE myq_users (
  myq_id INT PRIMARY KEY AUTO_INCREMENT,
  myq_username VARCHAR(32) UNIQUE NOT NULL,
  myq_password_hash VARCHAR(64) NOT NULL,
  myq_salt VARCHAR(32) NOT NULL,
  myq_nickname VARCHAR(32),
  myq_email VARCHAR(64),
  myq_role VARCHAR(16) DEFAULT 'user',
  myq_created_at DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## 三、初始数据说明

- `myq_categories`：预置 8 个分类（流行/摇滚/民谣/电子/古典/说唱/爵士/轻音乐）。
- `myq_songs`：预置 24 首歌曲，覆盖全部 8 个分类。
- `myq_users`：预置管理员 `admin`（密码 `admin123`，已加盐哈希）与测试用户 `myqtest`（密码 `test123`）。
- 密码加密方式：`sha256(salt + password)`，后端 `myq_hashPassword()` 实现。
- JSON 数据导出见 `backend/data/db.json`，可直接用于恢复或迁移。
