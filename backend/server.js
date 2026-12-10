/*
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：server —— 酷我音乐后端入口：加载 .env、注册 cors/静态资源/路由、
        用 express.static 托管 frontend/，全部接口以 /api 为前缀，监听 8607 端口。
  启动：cd backend && node server.js   浏览器打开 http://localhost:8607
*/
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const myq_app = express();
const myq_PORT = Number(process.env.PORT) || 8607;

// 中间件
myq_app.use(cors());                 // 开放全部跨域（仅课程作业）
myq_app.use(express.json({ limit: '2mb' })); // 解析 application/json

// 静态资源：托管 frontend/ 目录（页面、css/js、lib、fonts、images 都在其中）
myq_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 根路径直接返回首页：访问 http://localhost:8607 即打开首页（无需拼 /index.html）
myq_app.get('/', (myq_req, myq_res) => {
  myq_res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// 业务接口：全部挂在 /api 前缀下
myq_app.use('/api', require('./routes/myq_kuwo'));

// 404
myq_app.use((myq_req, myq_res) => {
  myq_res.status(404).json({ code: 404, msg: '接口不存在', message: '接口不存在', data: null });
});

// 统一错误处理
myq_app.use((myq_err, myq_req, myq_res, myq_next) => {
  console.error('[myq] 未捕获错误:', myq_err.message);
  myq_res.status(500).json({ code: 500, msg: myq_err.message, message: myq_err.message, data: null });
});

myq_app.listen(myq_PORT, () => {
  console.log('[myq] 酷我音乐后端已启动: http://localhost:' + myq_PORT);
  console.log('[myq] 管理员账号: admin / admin123');
});
