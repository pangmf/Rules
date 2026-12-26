var url = $request.url;
var body = $response.body || "";
var text = typeof body === "string" ? body : "";

var j;
try {
  j = JSON.parse(text);
} catch (e) {
  $done({});
  throw new Error("parse");
}

var removed = 0;
var flags = 0;

if (url.indexOf("/My3App/banner") >= 0) {
  function blockItem(it) {
    try {
      var s = JSON.stringify(it).toLowerCase();
      if (s.indexOf("gamifycandycrush") >= 0) return true;
      if (s.indexOf("christmas") >= 0) return true;
      if (s.indexOf("crush") >= 0) return true;
    } catch (e) {}
    return false;
  }
  if (j && j.data && Array.isArray(j.data.bannerList)) {
    var before = j.data.bannerList.length;
    j.data.bannerList = j.data.bannerList.filter(function (it) { return !blockItem(it); });
    removed = before - j.data.bannerList.length;
  }
  console.log("THREE_BANNER removed=" + removed);
} else if (url.indexOf("/My3App/appConfig") >= 0) {
  (function walk(o) {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) {
      for (var i = 0; i < o.length; i++) walk(o[i]);
      return;
    }
    if (o.type === "IS_TRAVEL_AI_DISABLED") {
      o.value = "Y";
      flags++;
    }
    if (o.type === "TRAVEL_AI_LIST") {
      o.value = [];
      flags++;
    }
    for (var k in o) walk(o[k]);
  })(j);
  console.log("THREE_AI flags=" + flags);
}

$done({ body: JSON.stringify(j) });
