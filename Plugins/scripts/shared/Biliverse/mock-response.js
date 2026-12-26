// 通用 mock 响应（替代 Loon response.body.mock/mock_file + header 链式表达式，Reka 不支持）
// argument 为 base64(JSON {u: 文件URL, b: base64响应体, h: {响应头}, s: 状态码})
(function () {
  var cfg = {};
  try { cfg = JSON.parse(atob(String(typeof $argument !== "undefined" ? $argument : "").trim())); } catch (e) {}
  var headers = cfg.h || {};
  var status = cfg.s || 200;
  if (cfg.b) {
    var bin = "";
    try { bin = atob(cfg.b); } catch (e) {}
    $done({ status: status, headers: headers, body: bin });
    return;
  }
  if (!cfg.u) { $done({}); return; }
  $httpClient.get(cfg.u, function (err, resp, data) {
    if (err || !data) { $done({}); return; }
    $done({ status: status, headers: headers, body: data });
  });
})();
