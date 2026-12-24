/*
 * 美团去广告：剥离缓存协商头
 *
 * 用途：删除关键配置接口请求中的 If-None-Match / If-Modified-Since，
 * 避免服务器返回 304 使美团使用本地缓存、响应体 jq 净化无机会执行。
 * 原 .lpx 用 Loon 表达式 request.header.del(...) 实现，但 Reka 不支持
 * 该动作（unsupported 被跳过），故三端统一改用本 http-request 脚本。
 * 兼容 Loon / Egern / Reka legacy 与 Quantumult X：
 * 读取 $request.headers，删除后以 $done({ headers }) 返回。
 */
(function () {
  var headers = {};
  var src = ($request && $request.headers) || {};
  for (var k in src) {
    var lower = k.toLowerCase();
    if (lower === "if-none-match" || lower === "if-modified-since") continue;
    headers[k] = src[k];
  }
  $done({ headers: headers });
})();
