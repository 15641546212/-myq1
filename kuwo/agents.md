# AGENTS.md · 酷我音乐三级项目

> 作者：马宇乾（学号 24001010607）· 建立时间：2026-12-07

## 项目简介
《高级网页设计 I》三级项目实战，选题 **酷我音乐**。前后端分离：前端 HTML5+CSS3+原生 JS，后端 Node.js+Express，数据存本地 JSON。

## 快速启动
```bash
cd kuwo/backend
npm install        # 首次安装依赖（express、cors）
node server.js     # 启动后端，端口 3005
```
浏览器打开 http://localhost:3005/index.html

- 管理员账号：`admin` / `admin123`
- 测试账号：`myqtest` / `test123`

## 命名规范（强制）
- 所有 CSS 类名、ID、JS 变量/函数、数据库字段统一以 **myq_** 开头（本人名「马宇乾」拼音首字母）。
- 第三方库 API（Swiper、ECharts、Express）不受此限。

## 目录结构
```
kuwo/
├── *.html          9 个页面（8 前台 + 1 后台）
├── css/myq_style.css
├── js/myq_common.js
├── lib/            本地 Swiper / ECharts（禁止 CDN）
├── fonts/          本地 iconfont 字体
├── images/         本地封面图（AI 生成，无文字）
├── backend/        Node 后端（server.js + data/db.json）
└── docs/           接口文档、数据库文档
```

## 规则
- 禁止外部 CDN：图片/图标/字体/JS 库全部本地化。
- 禁止使用带文字的截图充当页面图片。
- 文件头必须含：作者、建立时间、使用模型、功能简介。
- 提示词记录追加到上级目录 `myq_prompt.md`。
- Git 提交信息规范：`feat/fix/docs/chore(scope): 描述`。
