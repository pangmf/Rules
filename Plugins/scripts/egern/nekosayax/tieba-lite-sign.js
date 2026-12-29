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
function loadSignData(ctx) {
  let data = null;
  try { data = JSON.parse(ctx.storage.get(SIGN_KEY) || "null"); } catch (e) {}
  if (!data) data = {};
  if (!data.accounts) data.accounts = {};
  return data;
}
function saveSignData(ctx, data) {
  ctx.storage.set(SIGN_KEY, JSON.stringify(data));
}
function saveSignResult(ctx, id, name, lastResult) {
  const data = loadSignData(ctx);
  const acct = data.accounts[id];
  if (!acct) return;
  if (name) acct.name = name;
  acct.lastResult = lastResult;
  saveSignData(ctx, data);
}
function captureAccount(ctx, uid, pick) {
  const data = loadSignData(ctx);
  let acct = data.accounts[uid];
  if (!acct) { acct = { id: uid, name: "", params: {}, lastResult: null }; data.accounts[uid] = acct; }
  const merged = Object.assign({}, acct.params, pick, { user_id: uid });
  if (acct.params.BDUSS && acct.params.BDUSS !== pick.BDUSS && !pick.stoken) delete merged.stoken;
  acct.params = merged;
  data.currentId = uid;
  saveSignData(ctx, data);
}
function cookieOf(params) {
  return "BDUSS=" + (params.BDUSS || "") + "; STOKEN=" + (params.stoken || "");
}
async function postText(ctx, url, headers, body, timeout) {
  try {
    const resp = await ctx.http.post(url, { headers, body, timeout, credentials: "omit" });
    return await resp.text();
  } catch (e) { return null; }
}
async function fetchTbs(ctx, params) {
  const fields = { _client_version: "22.6.5.1", bdusstoken: params.BDUSS || "" };
  fields.sign = signParams(fields).toLowerCase();
  const body = await postText(ctx, "https://tiebac.baidu.com/c/s/login",
    { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "bdtb for Android 22.6.5.1" },
    encodeForm(fields), 10000);
  let tbs = null, uid = null, name = null;
  try {
    const j = JSON.parse(body);
    tbs = j.anti && j.anti.tbs || null;
    uid = j.user && j.user.id || null;
    name = j.user && j.user.name || null;
  } catch (e) {}
  if (tbs) return { tbs, uid: uid ? String(uid) : null, name: name ? String(name) : null };
  let tbs2 = null;
  try {
    const resp = await ctx.http.get("https://tieba.baidu.com/dc/common/tbs", {
      headers: { "User-Agent": UA, "Cookie": cookieOf(params) }, timeout: 10000, credentials: "omit"
    });
    const j2 = JSON.parse(await resp.text());
    if (String(j2.is_login) === "1" && j2.tbs) tbs2 = j2.tbs;
  } catch (e) {}
  return { tbs: tbs2, uid: null, name: null };
}
async function fetchUnsigned(ctx, params) {
  const fields = Object.assign({}, params);
  delete fields.sign;
  fields._timestamp = String(Date.now());
  fields.active_timestamp = String(Date.now());
  fields.sign = signParams(fields);
  const body = await postText(ctx, "https://tiebac.baidu.com/c/f/forum/getforumlist",
    { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA, "Cookie": cookieOf(params) },
    encodeForm(fields), 15000);
  try {
    const j = JSON.parse(body);
    if (Array.isArray(j.forum_info) && (j.error_code === undefined || Number(j.error_code) === 0)) {
      const unsigned = j.forum_info.filter(f => String(f.is_sign_in) !== "1").map(f => ({ id: String(f.forum_id), name: f.forum_name }));
      return { unsigned, signedCount: j.forum_info.length - unsigned.length };
    }
  } catch (e) {}
  return { unsigned: null, signedCount: 0 };
}
async function signWave(ctx, params, chunk) {
  const results = await Promise.all(chunk.map(async t => {
    const fields = Object.assign({}, params, { kw: t.name, fid: t.id, tbs: params.tbs });
    delete fields.sign;
    fields._timestamp = String(Date.now());
    fields.active_timestamp = String(Date.now());
    fields.sign = signParams(fields).toLowerCase();
    const body = await postText(ctx, "https://c.tieba.baidu.com/c/c/forum/sign",
      { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA, "Cookie": cookieOf(params) },
      encodeForm(fields), 15000);
    try {
      const j = JSON.parse(body);
      if (j.user_info && String(j.user_info.is_sign_in) === "1") return { ok: 1, exp: Number(j.user_info.sign_bonus_point) || 0, t: null };
      if (Number(j.error_code) === 1101) return { ok: 1, exp: 0, t: null };
    } catch (e) {}
    return { ok: 0, exp: 0, t };
  }));
  let ok = 0, exp = 0;
  const failed = [];
  for (const r of results) { ok += r.ok; exp += r.exp; if (r.t) failed.push(r.t); }
  return { ok, exp, failed };
}
function todayStr() {
  const d = new Date();
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
async function signAccount(ctx, acct) {
  let label = acct.name || "";
  const baseParams = acct.params || {};
  if (!baseParams.BDUSS) return label + "：未获取到签到参数";
  const fresh = await fetchTbs(ctx, baseParams);
  if (fresh.uid) baseParams.user_id = fresh.uid;
  if (fresh.name) { acct.name = fresh.name; label = fresh.name; }
  const tryList = async (params, fallback) => {
    const { unsigned, signedCount } = await fetchUnsigned(ctx, params);
    if (unsigned === null && fallback) return tryList(fallback, null);
    if (unsigned === null) return label + "：获取关注列表失败，签到参数可能已过期";
    let ok = 0, exp = 0, retried = false;
    let queue = unsigned, failedList = [];
    while (true) {
      for (let idx = 0; idx < queue.length; idx += 5) {
        const r = await signWave(ctx, params, queue.slice(idx, idx + 5));
        ok += r.ok; exp += r.exp; failedList = failedList.concat(r.failed);
        if (idx + 5 < queue.length) await sleep(1000);
      }
      if (failedList.length && !retried) {
        retried = true;
        queue = failedList;
        failedList = [];
        await sleep(2000);
        continue;
      }
      break;
    }
    const fail = failedList.length;
    saveSignResult(ctx, acct.id, acct.name || "", { date: todayStr(), signed: signedCount + ok });
    if (!signedCount && !unsigned.length) return label + "：未关注任何吧";
    if (!unsigned.length) return label + "：关注的吧今日均已签到";
    return label + "：成功 " + ok + " 个吧" + (fail ? "，失败 " + fail + " 个" : "") + (exp ? "，获得 " + exp + " 点经验" : "");
  };
  if (fresh.tbs && fresh.tbs !== baseParams.tbs) return tryList(Object.assign({}, baseParams, { tbs: fresh.tbs }), baseParams);
  return tryList(baseParams, null);
}
export default async function (ctx) {
  let saved = {};
  try { const raw = ctx.storage.get("TiebaConfig"); if (raw) saved = JSON.parse(raw); } catch (e) {}
  const signAll = ("signAll" in saved ? saved.signAll === 1 : ctx.env.signAll === "true") ? 1 : 0;
  const captureSign = ("captureSign" in saved ? saved.captureSign === 1 : ctx.env.captureSign === "true") ? 1 : 0;
  if (!ctx.request) {
    if (!signAll) return;
    const notify = body => { try { ctx.notify({ title: "贴吧 Lite", subtitle: "每日自动签到", body }); } catch (e) {} };
    const data = loadSignData(ctx);
    const accounts = Object.keys(data.accounts).map(id => data.accounts[id]).filter(a => a && a.params && a.params.BDUSS);
    if (!accounts.length) {
      notify("未获取到签到参数，请打开贴吧刷新后重试");
      return;
    }
    const lines = await Promise.all(accounts.map(acct => signAccount(ctx, acct)));
    notify(lines.join("\n"));
    return;
  }
  const url = ctx.request.url;
  if (url.includes("/tbpure/sign-status")) {
    const data = loadSignData(ctx);
    const accounts = Object.keys(data.accounts).map(id => data.accounts[id]).filter(a => a && a.params && a.params.BDUSS);
    const results = [];
    if (!captureSign && !signAll) {
      for (const acct of accounts) results.push({ id: acct.id, username: acct.name || "", signedForums: acct.lastResult && acct.lastResult.date === todayStr() ? acct.lastResult.signed || 0 : 0 });
      return ctx.respond({ status: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ok: true, accounts: results }) });
    }
    await Promise.all(accounts.map(async acct => {
      const baseParams = acct.params || {};
      const fresh = await fetchTbs(ctx, baseParams);
      if (fresh.uid) baseParams.user_id = fresh.uid;
      if (fresh.name) acct.name = fresh.name;
      const tryList = async (params, fallback) => {
        const { unsigned, signedCount } = await fetchUnsigned(ctx, params);
        if (unsigned === null && fallback) return tryList(fallback, null);
        if (unsigned !== null) {
          saveSignResult(ctx, acct.id, acct.name || "", { date: todayStr(), signed: signedCount });
          results.push({ id: acct.id, username: acct.name || "", signedForums: signedCount });
        }
      };
      if (fresh.tbs && fresh.tbs !== baseParams.tbs) await tryList(Object.assign({}, baseParams, { tbs: fresh.tbs }), baseParams);
      else await tryList(baseParams, null);
    }));
    return ctx.respond({ status: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ok: true, accounts: results }) });
  }
  if (captureSign && url.includes("/c/u/user/profile")) {
    let reqText;
    try { reqText = await ctx.request.text(); } catch (e) { return {}; }
    const body = parseForm(reqText);
    const pick = {};
    const bduss = body.BDUSS;
    const stoken = body.stoken;
    if (bduss) pick.BDUSS = bduss;
    if (stoken) pick.stoken = stoken;
    if (body.tbs) pick.tbs = body.tbs;
    for (const k of ["_client_type", "_client_version", "_phone_imei", "_os_version", "cuid", "from"]) {
      if (body[k]) pick[k] = body[k];
    }
    if (pick.BDUSS && body.uid) captureAccount(ctx, String(body.uid), pick);
    return { body: reqText };
  }
  return {};
}
