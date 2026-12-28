// 淘宝淘金币签到：首次手动签存请求，每天 8:40 重放
// 本地适配（自用签到合集）：merge 统一通知时成功静默，结果登记 taobao_status
// 并登记 my_checkin_registry 供汇总/战报读取；抓包只认 guide-acs.m.taobao.com，
// 小组件 1.1.1.1/checkin/taobao 请求走签到分支。同步保留。
var KEY = "taobao_coin_sign_req";
var TB_URL = (typeof $request !== "undefined" && $request && $request.url) || "";
var TB_CAPTURE = TB_URL.indexOf("guide-acs.m.taobao.com") >= 0;
var TB_WIDGET = !!TB_URL && !TB_CAPTURE;
function tbRead(k) { return typeof $persistentStore !== "undefined" ? $persistentStore.read(k) : $prefs.valueForKey(k); }
function tbWrite(v, k) { return typeof $persistentStore !== "undefined" ? $persistentStore.write(v, k) : $prefs.setValueForKey(v, k); }
function tbMerge() {
  try {
    if (typeof $argument === "undefined" || !$argument) return false;
    if (typeof $argument === "object") { var v = $argument.merge; return v === true || v === "true" || v === 1 || v === "1"; }
    return typeof $argument === "string" && /merge\s*[=:]\s*"?true"?/i.test($argument);
  } catch (e) { return false; }
}
function tbSave(s, msg) {
  try {
    tbWrite(JSON.stringify({ s: s, msg: String(msg || "").replace(/\s+/g, " ").trim().slice(0, 100), t: Date.now() }), "taobao_status");
    var reg = JSON.parse(tbRead("my_checkin_registry") || "{}") || {};
    reg["taobao_status"] = { name: "淘宝淘金币", author: "Nono" };
    tbWrite(JSON.stringify(reg), "my_checkin_registry");
  } catch (e) {}
}
function tbDone(body) {
  if (TB_WIDGET) $done({ response: { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" }, body: body || "已触发淘宝淘金币签到" } });
  else $done({});
}
if (TB_CAPTURE) {
  var h = {}; var src = $request.headers || {};
  Object.keys(src).forEach(function (k) { var lk = k.toLowerCase(); if (k[0] !== ":" && lk !== "accept-encoding" && lk !== "content-length") h[k] = src[k]; }); // 本地修正：重放剥离 accept-encoding（Reka 不自动解压），同步保留
  tbWrite(JSON.stringify({ url: $request.url, headers: h }), KEY);
  $notification.post("淘宝淘金币签到", "请求已保存", "每天 8:40 自动签到");
  $done({});
} else {
  var raw = tbRead(KEY);
  if (!raw) {
    tbSave("cookie", "还没存请求，先手动签一次");
    $notification.post("淘宝淘金币签到", "还没存请求", "先手动签一次");
    tbDone("还没存请求，先手动签一次");
  } else {
    var r = JSON.parse(raw);
    $httpClient.get({ url: r.url, headers: r.headers, timeout: 15000, node: "DIRECT" }, function (e, resp, data) {
      var body = String(data || "");
      var st = "ok", msg = "签到完成";
      if (e) { st = "fail"; msg = String(e); }
      else if (!resp || resp.status !== 200) { st = "fail"; msg = "HTTP " + (resp ? resp.status : "无响应"); }
      else if (/SESSION_EXPIRED|未登录|登录失效|FAIL_SYS_SESSION/i.test(body)) { st = "cookie"; msg = "登录失效，需重新手动签一次"; }
      else if (/FAIL|失败/.test(body) && !/SUCCESS|成功|已签|已领取/.test(body)) { st = "fail"; msg = body.slice(0, 80); }
      var coin = body.match(/(?:淘金币|金币)[^0-9]{0,6}([0-9]+)/);
      if (st === "ok" && coin) msg += "，淘金币 +" + coin[1];
      tbSave(st, msg);
      if (!tbMerge() || st !== "ok") $notification.post("淘宝淘金币签到", st === "ok" ? msg : "签到异常", body.slice(0, 120));
      tbDone(msg);
    });
  }
}
