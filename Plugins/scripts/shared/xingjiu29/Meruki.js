var A = (typeof $argument === "object" && $argument) ? $argument : {};
var CONFIG = {
  guides: true,
  experiences: true,
  zones: true,
  goods: true,
  coupon: true,
  hotsearch: true
};
function pick(key) {
  if (A[key] === undefined || A[key] === null || A[key] === "") {
    return CONFIG[key] !== false;
  }
  var v = A[key];
  if (v === false || v === "false" || v === 0 || v === "0") return false;
  return true;
}
var OPT = {
  guides: pick("guides"),
  exp: pick("experiences"),
  zone: pick("zones"),
  goods: pick("goods"),
  coupon: pick("coupon"),
  hot: pick("hotsearch")
};
console.log("MERUKI_ARG=" + JSON.stringify(A));
console.log("MERUKI_OPT=" + JSON.stringify(OPT));
function rpcName(url) {
  var m = url.match(/[?&]n=([A-Za-z0-9_.]+)/);
  return m ? m[1] : "";
}
var name = rpcName($request.url);
var j;
try {
  j = JSON.parse($response.body);
} catch (e) {
  $done({});
  throw new Error("json parse failed");
}
if (name === "Sig.Front.SubSite.AppMercari.GetHomeInfoV2" && j.data) {
  var d = j.data;
  ["ads", "banners0", "banners1", "banners2", "banners3", "coupons", "newbie"].forEach(function (k) {
    delete d[k];
  });
  if (OPT.guides) delete d.guides;
  if (OPT.exp) delete d.experiences;
  if (OPT.zone) {
    delete d.category_zones;
    d.searchCat = [];
  }
}
if (name === "Sig.Front.SubSite.AppMercari.GetHomeGoods" && OPT.goods) {
  var g = j.data;
  if (Array.isArray(g)) {
    j.data = [];
  } else if (g && typeof g === "object") {
    Object.keys(g).forEach(function (k) {
      if (Array.isArray(g[k])) g[k] = [];
    });
    ["hasMore", "hasNext", "has_next"].forEach(function (k) {
      if (k in g) g[k] = false;
    });
    ["total", "count", "totalCount"].forEach(function (k) {
      if (k in g) g[k] = 0;
    });
  } else {
    j.data = [];
  }
}
if (name === "Sig.Front.User.AppUser.GetNoticeMC" && j.data) {
  delete j.data.activity;
}
if (name === "Sig.Front.AppFront.GetCoupons" && OPT.coupon) {
  j.data = [];
  j.couponNum = 0;
}
if (name === "Sig.Front.SubSite.App.GetHotSearchV1" && OPT.hot) {
  j.data = [];
}
if (name === "Sig.Front.AppFront.GetOpenAd") {
  j.data = null;
}
$done({ body: JSON.stringify(j) });
