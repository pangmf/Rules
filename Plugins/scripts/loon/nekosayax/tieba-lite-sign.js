let args = {};
try { const a = $argument || {}; args = { signAll: a["每日自动签到"] }; } catch (e) {}
let saved = {};
try { const raw = $persistentStore.read("TiebaConfig"); if (raw) saved = JSON.parse(raw); } catch (e) {}
const signAll = ("signAll" in saved ? saved.signAll : (args.signAll === undefined ? 1 : args.signAll)) ? 1 : 0;
const url = typeof $request !== "undefined" && $request ? $request.url : "";

const SIGN_KEY = "TiebaSignData";
const UA = "tieba/12.41.7.1";
function parseForm(s) {
  const o = {};
  for (const pair of String(s || "").split("&")) {
    const eq = pair.indexOf("=");
    if (eq <= 0) continue;
    try { o[decodeURIComponent(pair.slice(0, eq))] = decodeURIComponent(pair.slice(eq + 1).replace(/\+/g, " ")); } catch (e) {}
  }
  return o;
}
function encodeForm(o) {
  return Object.keys(o).map(k => encodeURIComponent(k) + "=" + encodeURIComponent(o[k])).join("&");
}
function md5hex(input) {
  const bytes = unescape(encodeURIComponent(input));
  const K = [0xd76aa478,0xe8c7b756,0x242070db,0xc1bdceee,0xf57c0faf,0x4787c62a,0xa8304613,0xfd469501,0x698098d8,0x8b44f7af,0xffff5bb1,0x895cd7be,0x6b901122,0xfd987193,0xa679438e,0x49b40821,0xf61e2562,0xc040b340,0x265e5a51,0xe9b6c7aa,0xd62f105d,0x02441453,0xd8a1e681,0xe7d3fbc8,0x21e1cde6,0xc33707d6,0xf4d50d87,0x455a14ed,0xa9e3e905,0xfcefa3f8,0x676f02d9,0x8d2a4c8a,0xfffa3942,0x8771f681,0x6d9d6122,0xfde5380c,0xa4beea44,0x4bdecfa9,0xf6bb4b60,0xbebfbc70,0x289b7ec6,0xeaa127fa,0xd4ef3085,0x04881d05,0xd9d4d039,0xe6db99e5,0x1fa27cf8,0xc4ac5665,0xf4292244,0x432aff97,0xab9423a7,0xfc93a039,0x655b59c3,0x8f0ccc92,0xffeff47d,0x85845dd1,0x6fa87e4f,0xfe2ce6e0,0xa3014314,0x4e0811a1,0xf7537e82,0xbd3af235,0x2ad7d2bb,0xeb86d391];
  const S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  const words = [];
  for (let i = 0; i < bytes.length; i++) words[i >> 2] = (words[i >> 2] || 0) | (bytes.charCodeAt(i) << ((i % 4) * 8));
  const bitLen = bytes.length * 8;
  words[bitLen >> 5] = (words[bitLen >> 5] || 0) | (0x80 << (bitLen % 32));
  words[(((bitLen + 64) >>> 9) << 4) + 14] = bitLen;
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const rol = (x, n) => (x << n) | (x >>> (32 - n));
  for (let i = 0; i < words.length; i += 16) {
    let a = a0, b = b0, c = c0, d = d0;
    for (let j = 0; j < 64; j++) {
      let f, g;
      if (j < 16) { f = (b & c) | (~b & d); g = j; }
      else if (j < 32) { f = (d & b) | (~d & c); g = (5 * j + 1) % 16; }
      else if (j < 48) { f = b ^ c ^ d; g = (3 * j + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * j) % 16; }
      const tmp = d; d = c; c = b;
      b = (b + rol((a + f + K[j] + (words[i + g] || 0)) | 0, S[j])) | 0;
      a = tmp;
    }
    a0 = (a0 + a) | 0; b0 = (b0 + b) | 0; c0 = (c0 + c) | 0; d0 = (d0 + d) | 0;
  }
  return [a0, b0, c0, d0].map(w => {
    let s = "";
    for (let i = 0; i < 4; i++) s += ("0" + ((w >> (i * 8)) & 0xff).toString(16)).slice(-2);
    return s;
  }).join("");
}
function signParams(o) {
  const raw = Object.keys(o).sort().map(k => k + "=" + o[k]).join("");
  return md5hex(raw + "tiebaclient!!!").toUpperCase();
}
function loadSignData() {
  try { return JSON.parse($persistentStore.read(SIGN_KEY) || "null"); } catch (e) { return null; }
}
function cookieOf(params) {
  return "BDUSS=" + (params.BDUSS || "") + "; STOKEN=" + (params.stoken || "");
}
function fetchTbs(params, cb) {
  const fields = { _client_version: "22.6.5.1", bdusstoken: params.BDUSS || "" };
  fields.sign = signParams(fields).toLowerCase();
  $httpClient.post({
    url: "https://tiebac.baidu.com/c/s/login",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "bdtb for Android 22.6.5.1" },
    body: encodeForm(fields),
    timeout: 10000
  }, (err, resp, body) => {
    let tbs = null, uid = null;
    try {
      const j = JSON.parse(body);
      const anti = j.anti || (j.data && j.data.anti) || {};
      tbs = anti.tbs || (j.data && j.data.tbs) || null;
      const user = j.user || (j.data && j.data.user) || {};
      uid = user.id || user.uid || user.user_id || null;
    } catch (e) {}
    if (tbs) { cb(tbs, uid ? String(uid) : null); return; }
    $httpClient.get({
      url: "https://tieba.baidu.com/dc/common/tbs",
      headers: { "User-Agent": UA, "Cookie": cookieOf(params) },
      timeout: 10000
    }, (err2, resp2, body2) => {
      let tbs2 = null;
      try {
        const j2 = JSON.parse(body2);
        if (String(j2.is_login) === "1" && j2.tbs) tbs2 = j2.tbs;
      } catch (e) {}
      cb(tbs2, null);
    });
  });
}
function fetchUnsigned(params, cb) {
  const fields = Object.assign({}, params);
  delete fields.sign;
  fields._timestamp = String(Date.now());
  fields.active_timestamp = String(Date.now());
  fields.sign = signParams(fields);
  $httpClient.post({
    url: "https://tiebac.baidu.com/c/f/forum/getforumlist",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA, "Cookie": cookieOf(params) },
    body: encodeForm(fields),
    timeout: 15000
  }, (err, resp, body) => {
    let unsigned = null;
    try {
      const j = JSON.parse(body);
      if (Array.isArray(j.forum_info)) unsigned = j.forum_info.filter(f => String(f.is_sign_in) !== "1").map(f => ({ id: String(f.forum_id), name: f.forum_name }));
    } catch (e) {}
    cb(unsigned);
  });
}
function signWave(params, chunk, cb) {
  let finished = 0, ok = 0, fail = 0, exp = 0;
  if (!chunk.length) { cb(0, 0, 0); return; }
  for (const t of chunk) {
    const fields = Object.assign({}, params, { kw: t.name, fid: t.id, tbs: params.tbs });
    delete fields.sign;
    fields._timestamp = String(Date.now());
    fields.active_timestamp = String(Date.now());
    fields.sign = signParams(fields).toLowerCase();
    $httpClient.post({
      url: "https://c.tieba.baidu.com/c/c/forum/sign",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA, "Cookie": cookieOf(params) },
      body: encodeForm(fields),
      timeout: 15000
    }, (err, resp, body) => {
      let signed = false, gain = 0;
      try {
        const j = JSON.parse(body);
        if (j.user_info && String(j.user_info.is_sign_in) === "1") { signed = true; gain = Number(j.user_info.sign_bonus_point) || 0; }
        else if (Number(j.error_code) === 1101) signed = true;
      } catch (e) {}
      if (signed) { ok++; exp += gain; } else fail++;
      if (++finished === chunk.length) cb(ok, fail, exp);
    });
  }
}

function todayStr() {
  const d = new Date();
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}
function notify(body) {
  try { $notification.post("贴吧 Lite", "每日自动签到", body); } catch (e) {}
}
function runAutoSign() {
  if (!signAll) { $done(); return; }
  const data = loadSignData() || {};
  if (!data.params || !data.params.BDUSS) {
    notify("未获取到签到参数，请打开贴吧刷新后重试");
    $done();
    return;
  }
  const baseParams = data.params;
  fetchTbs(baseParams, (freshTbs, uid) => {
    if (uid) baseParams.user_id = uid;
    const tryList = (params, fallback) => {
      fetchUnsigned(params, unsigned => {
        if (unsigned === null && fallback) { tryList(fallback, null); return; }
        if (unsigned === null) {
          notify("获取关注列表失败，签到参数可能已过期，请打开贴吧刷新");
          $done();
          return;
        }
        let idx = 0, ok = 0, fail = 0, exp = 0;
        const finish = () => {
          const d2 = loadSignData() || {};
          d2.params = params;
          d2.ts = Date.now();
          if (!fail) d2.lastSignDate = todayStr();
          $persistentStore.write(JSON.stringify(d2), SIGN_KEY);
          if (!unsigned.length) notify("关注的吧今日均已签到");
          else notify("签到完成：成功 " + ok + " 个吧" + (fail ? "，失败 " + fail + " 个" : "") + (exp ? "，获得 " + exp + " 点经验" : ""));
          $done();
        };
        const wave = () => {
          if (idx >= unsigned.length) { finish(); return; }
          const chunk = unsigned.slice(idx, idx + 5);
          idx += chunk.length;
          signWave(params, chunk, (wOk, wFail, wExp) => { ok += wOk; fail += wFail; exp += wExp; if (idx < unsigned.length) setTimeout(wave, 1000); else wave(); });
        };
        wave();
      });
    };
    if (freshTbs && freshTbs !== baseParams.tbs) {
      tryList(Object.assign({}, baseParams, { tbs: freshTbs }), baseParams);
    } else {
      tryList(baseParams, null);
    }
  });
}

if (!url) {
  runAutoSign();
} else if (signAll && url.includes("/c/f/forum/getforumlist")) {
  const data = loadSignData() || {};
  data.ts = Date.now();
  data.params = parseForm($request.body || "");
  $persistentStore.write(JSON.stringify(data), SIGN_KEY);
  $done({});
} else if (signAll && (url.includes("/c/s/sync") || url.includes("/c/u/user/profile") || url.includes("/c/f/sidebar/home"))) {
  const body = parseForm($request.body || "");
  const headers = $request.headers || {};
  const cookie = headers.Cookie || headers.cookie || "";
  const fromCookie = {};
  for (const pair of cookie.split(";")) {
    const eq = pair.indexOf("=");
    if (eq > 0) fromCookie[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
  }
  const pick = {};
  const bduss = body.BDUSS || fromCookie.BDUSS;
  const stoken = body.stoken || fromCookie.STOKEN;
  if (bduss && /^[A-Za-z0-9\-_~]{20,}$/.test(bduss)) pick.BDUSS = bduss;
  if (stoken && /^[A-Za-z0-9\-_~]{10,}$/.test(stoken)) pick.stoken = stoken;
  if (body.tbs && /^[0-9a-f]{16,}$/i.test(body.tbs)) pick.tbs = body.tbs;
  for (const k of ["_client_type", "_client_version", "_phone_imei", "_os_version", "cuid", "from"]) {
    if (body[k]) pick[k] = body[k];
  }
  if (Object.keys(pick).length) {
    const data = loadSignData() || {};
    data.params = Object.assign({}, data.params, pick);
    data.ts = Date.now();
    $persistentStore.write(JSON.stringify(data), SIGN_KEY);
  }
  $done({});
} else {
  $done({});
}
