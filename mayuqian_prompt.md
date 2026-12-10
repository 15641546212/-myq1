# mayuqian_prompt.md

> 姓名：马宇乾 | 学号：24001010607
> 用途：记录每次向 AI 发出的开发指令。一律追加写入，禁止覆盖已有内容。含敏感信息（密码、令牌等）必须先脱敏。

| 时间 | 提示词全文 | 大模型名称 |
|------|-----------|-----------|
| 2026-12-10 13:14:40 | 在当前项目根目录创建 AGENTS.md，写入规则（前端 frontend/ 原生 HTML/CSS/JS 禁第三方库与 CDN；后端 backend/ Node+Express 端口 8607 接口 /api/ 前缀；MySQL root，密码已脱敏，凭据写入 backend/.env 变量 DB_USER/DB_PASSWORD/DB_HOST/DB_NAME，.env 加入 .gitignore 且不得出现在代码或 AGENTS.md；每表建后插入≥8条真实测试数据；CSS 类名/JS 变量函数/数据库表名及字段一律 myq_ 开头；每文件头部含姓名学号时间大模型注释；记录文件 mayuqian_prompt.md / backend/myq_interface.md / backend/myq_database.md 一律追加；统一 JSON 响应 {code,msg,data} code=0 成功；前端服务器返回数据与错误输出到控制台，新建页面在 frontend/index.html 追加入口（文件名含 detail 除外）；在 AGENTS 中检查并补充缺失） | Trae |
| 2026-12-10 13:19:21 | 提交并推送本次 AGENTS.md 重写及 frontend/backend 配套骨架改动 | Trae |
