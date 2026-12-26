var url = $request.url;
var EMPTY = JSON.stringify({ success: true, msg: null, code: "ok", data: [] });
var EMPTY_OFFLINE = JSON.stringify({ success: true, msg: null, code: "ok", data: { totalCount: 0, pageSize: 999, totalPage: 0, currPage: 1, list: [] } });

if (/\/app\/screenAds\/v2\/queryValidAds/.test(url)) {
  $done({ body: EMPTY });
} else if (/\/app\/ads\/selectList/.test(url)) {
  $done({ body: EMPTY });
} else if (/\/card\/activity\/dialog\/benefit\/v3show/.test(url)) {
  $done({ body: EMPTY });
} else if (/\/activity\/wxapp\/member\/task\/first\/list/.test(url)) {
  $done({ body: EMPTY });
} else if (/\/activity\/wxapp\/offline\/activity\/list/.test(url)) {
  $done({ body: EMPTY_OFFLINE });
} else {
  $done({});
}
