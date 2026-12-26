// 通用请求 URL 改写（替代 Loon url.replace 表达式，Reka 不支持）
// argument 为 base64(JSON {p: 正则, r: 替换串，$1 引用捕获组})
(function () {
  var cfg = {};
  try { cfg = JSON.parse(atob(String(typeof $argument !== "undefined" ? $argument : "").trim())); } catch (e) {}
  if (!cfg.p) { $done({}); return; }
  $done({ url: $request.url.replace(new RegExp(cfg.p, "i"), cfg.r || "") });
})();
