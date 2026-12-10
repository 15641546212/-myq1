/*
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：utils/myq_utils —— 全局工具：统一响应（{code,msg,data}，兼容 message）、
        密码加盐哈希、token 生成与校验、鉴权中间件、用户脱敏、分页信息计算
*/
const crypto = require('crypto');

// token 签名密钥（课程作业，可放环境变量）
const myq_TOKEN_SECRET = process.env.MYQ_TOKEN_SECRET || 'myq_kuwo_secret_2026';
// 内存 token 表：token -> userId
const myq_tokens = new Map();

// 统一成功响应：{ code:0, msg, data }，额外带 message 兼容旧前端
function myq_ok(myq_res, myq_data, myq_msg = 'ok') {
  myq_res.json({ code: 0, msg: myq_msg, message: myq_msg, data: myq_data });
}
// 统一失败响应
function myq_fail(myq_res, myq_msg, myq_code = 1, myq_data = null) {
  myq_res.json({ code: myq_code, msg: myq_msg, message: myq_msg, data: myq_data });
}
// 密码加盐哈希（sha256），与原 kuwo 后端保持一致
function myq_hashPassword(myq_password, myq_salt) {
  return crypto.createHash('sha256').update(myq_salt + myq_password).digest('hex');
}
// 生成随机盐
function myq_makeSalt() {
  return 'myq_salt_' + crypto.randomBytes(6).toString('hex');
}
// 生成 token（base64 载荷 + hmac 签名），写入内存表
function myq_makeToken(myq_userId) {
  const myq_payload = Buffer.from(`${myq_userId}|${Date.now()}`).toString('base64');
  const myq_sig = crypto.createHmac('sha256', myq_TOKEN_SECRET).update(myq_payload).digest('hex');
  const myq_token = `${myq_payload}.${myq_sig}`;
  myq_tokens.set(myq_token, myq_userId);
  return myq_token;
}
// 校验 token，返回 userId 或 null
function myq_verifyToken(myq_token) {
  if (!myq_token || !myq_tokens.has(myq_token)) return null;
  const [myq_payload, myq_sig] = myq_token.split('.');
  if (!myq_payload || !myq_sig) return null;
  const myq_expected = crypto.createHmac('sha256', myq_TOKEN_SECRET).update(myq_payload).digest('hex');
  if (myq_sig !== myq_expected) return null;
  return myq_tokens.get(myq_token);
}
// 鉴权中间件：未登录返回 401
function myq_auth(myq_req, myq_res, myq_next) {
  const myq_header = myq_req.headers['authorization'] || '';
  const myq_token = myq_header.replace(/^Bearer\s+/i, '');
  const myq_uid = myq_verifyToken(myq_token);
  if (!myq_uid) return myq_fail(myq_res, '未登录或登录已过期', 401);
  myq_req.myq_uid = myq_uid;
  myq_next();
}
// 脱敏用户（去掉密码哈希与盐）
function myq_safeUser(myq_u) {
  if (!myq_u) return null;
  const { passwordHash, salt, ...myq_rest } = myq_u;
  return myq_rest;
}
// 分页信息计算
function myq_pageInfo(myq_total, myq_page, myq_size) {
  const myq_p = Math.max(1, parseInt(myq_page) || 1);
  const myq_s = Math.max(1, parseInt(myq_size) || 8);
  return {
    page: myq_p,
    size: myq_s,
    total: myq_total,
    totalPages: Math.ceil(myq_total / myq_s),
    offset: (myq_p - 1) * myq_s,
  };
}

module.exports = {
  myq_ok, myq_fail, myq_hashPassword, myq_makeSalt, myq_makeToken,
  myq_verifyToken, myq_auth, myq_safeUser, myq_pageInfo, myq_tokens,
};
