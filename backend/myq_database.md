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
