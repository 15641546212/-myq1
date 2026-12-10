/*
  姓名：马宇乾 | 学号：24001010607
  时间：2026-12-10 | 大模型：Trae
  功能：frontend 公共脚本骨架 —— 所有变量/函数以 myq_ 开头；服务器返回数据与错误输出到控制台
*/
(function () {
  /* 功能：myq_log —— 统一控制台输出，便于调试 */
  function myq_log(myq_msg) {
    console.log("[myq]", myq_msg);
  }
  /* 功能：myq_init —— 页面初始化入口 */
  function myq_init() {
    myq_log("frontend index 已加载");
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", myq_init);
  } else {
    myq_init();
  }
})();
