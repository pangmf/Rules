// 通用响应体文本替换（替代 Loon response.body.replace 表达式，Reka 不支持）
// argument 为 base64(JSON {p: 正则源, r: 替换文本})
(function () {
  try {
    var arg = typeof $argument !== "undefined" ? $argument : "";
    var cfg = JSON.parse(atob(String(arg).trim()));
    var body = $response.body || "";
    var out = body.replace(new RegExp(cfg.p), cfg.r);
    $done({ body: out });
  } catch (e) {
    $done({});
  }
})();
