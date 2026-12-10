/*
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：config/db —— 创建 MySQL 连接池，凭据来自 backend/.env（不入库）
*/
require('dotenv').config();
const mysql = require('mysql2/promise');

const myq_pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true, // MySQL8 默认 caching_sha2_password，本地无 TLS 时需允许获取公钥
  dateStrings: true, // DATE/DATETIME 以字符串返回（如 2003-07-31），避免前端收到 Date 对象
});

module.exports = myq_pool;
