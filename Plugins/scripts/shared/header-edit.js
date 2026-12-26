// 通用请求/响应头编辑（替代 Loon header.set/add/del 表达式，Reka 不支持）
// argument 为 base64(JSON {set:{头:值}, del:[头名]})
(function () {
  var cfg = {};
  try { cfg = JSON.parse(atob(String(typeof $argument !== "undefined" ? $argument : "").trim())); } catch (e) {}
  var isResp = typeof $response !== "undefined" && $response;
  var headers = Object.assign({}, (isResp ? $response.headers : $request.headers) || {});
  (cfg.del || []).forEach(function (k) {
    Object.keys(headers).forEach(function (h) { if (h.toLowerCase() === k.toLowerCase()) delete headers[h]; });
  });
  Object.keys(cfg.set || {}).forEach(function (k) {
    Object.keys(headers).forEach(function (h) { if (h.toLowerCase() === k.toLowerCase() && h !== k) delete headers[h]; });
    headers[k] = cfg.set[k];
  });
  $done(isResp ? { headers: headers } : { headers: headers });
})();
