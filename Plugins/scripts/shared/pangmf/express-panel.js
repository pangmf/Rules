// 快递取件 · Reka 原生面板（reka/1）
// 由 Scripting 版 express（MaYIHEI，MIT）转换，只移植最小真实数据路径：
// 菜鸟「我的包裹」mtop.cainiao.lpc.packageservice.queryPdsPackageDataList
// （源 taobao.ts 的 loadParcels / toParcel / mtop 签名，逻辑保持一致）。
// 淘宝 Cookie 由用户填在模块参数里，只发往 h5api.m.taobao.com，不写入缓存；
// 缓存（reka.store）只存包裹的展示字段（标题/状态/取件码/驿站等），不存 Cookie、电话、地址。
// 界面照 Almanac 样板：view 背景 'well' 系统液态玻璃，内容直铺，不做每行卡片。
const HOST = 'https://h5api.m.taobao.com';
const APP_KEY = '12574478';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const API = 'mtop.cainiao.lpc.packageservice.queryPdsPackageDataList';
const CACHE_TTL = 10 * 60 * 1000; // 与源 LIST_TTL 一致：10 分钟内用上次的
const MAX_PAGES = 4; // 源最多 10 页×50；面板限时 30s，取前 4 页足够覆盖待取/在途

// ── MD5（纯 JS，JavaScriptCore 无 WebCrypto；优先试 reka.crypto）──
function utf8(s) {
  const out = [];
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    else if (c >= 0xd800 && c < 0xdc00 && i + 1 < s.length) {
      const c2 = s.charCodeAt(++i);
      c = 0x10000 + ((c & 0x3ff) << 10) + (c2 & 0x3ff);
      out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    } else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
  }
  return out;
}
const MD5_S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
const MD5_K = [];
for (let i = 0; i < 64; i++) MD5_K.push(Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296));
function md5Pure(str) {
  const bytes = utf8(str);
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 0; i < 8; i++) bytes.push(Math.floor(bitLen / Math.pow(2, 8 * i)) % 256);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const rot = (x, n) => ((x << n) | (x >>> (32 - n))) | 0;
  for (let off = 0; off < bytes.length; off += 64) {
    const M = [];
    for (let i = 0; i < 16; i++) M.push(bytes[off + i * 4] | (bytes[off + i * 4 + 1] << 8) | (bytes[off + i * 4 + 2] << 16) | (bytes[off + i * 4 + 3] << 24));
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + MD5_K[i] + M[g]) | 0;
      A = D; D = C; C = B;
      B = (B + rot(F, MD5_S[i])) | 0;
    }
    a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
  }
  const hex = n => [0, 8, 16, 24].map(s => ((n >> s) & 0xff).toString(16).padStart(2, '0')).join('');
  return hex(a0) + hex(b0) + hex(c0) + hex(d0);
}
function md5(str) {
  try {
    if (typeof reka !== 'undefined' && reka.crypto && typeof reka.crypto.hash === 'function') {
      const out = reka.crypto.hash('md5', utf8(str));
      if (typeof out === 'string' && /^[0-9a-f]{32}$/i.test(out)) return out.toLowerCase();
      if (out && out.length === 16) return Array.from(out).map(b => (b & 0xff).toString(16).padStart(2, '0')).join('');
    }
  } catch (_) {}
  return md5Pure(str);
}

// ── Cookie ──────────────────────────────────────────────
// 接受 "a=1; b=2" 原始串，或 {"a":"1"} JSON 对象（抓包工具导出形态）
function parseCookie(raw) {
  const jar = {};
  const s = String(raw || '').trim();
  if (!s) return jar;
  if (s.startsWith('{')) {
    try {
      const obj = JSON.parse(s);
      for (const [k, v] of Object.entries(obj)) if (typeof v === 'string' && v) jar[k] = v;
      return jar;
    } catch (_) { /* 落回按串解析 */ }
  }
  for (const part of s.split(';')) {
    const i = part.indexOf('=');
    if (i <= 0) continue;
    const name = part.slice(0, i).trim(), value = part.slice(i + 1).trim();
    if (name && value) jar[name] = value;
  }
  return jar;
}
const cookieHeader = jar => Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
// 响应头形态未定版：getAll/get（油价面板同法）或普通对象，都试；拿到就更新内存 jar（不落盘）
function absorbSetCookie(jar, headers) {
  let values = [];
  try { if (headers && headers.getAll) values = values.concat(headers.getAll('set-cookie') || []); } catch (_) {}
  if (!values.length) { try { if (headers && headers.get) { const v = headers.get('set-cookie'); if (v) values = values.concat(v); } } catch (_) {} }
  if (!values.length && headers && typeof headers === 'object') {
    for (const k of Object.keys(headers)) if (k.toLowerCase() === 'set-cookie') values = values.concat(headers[k]);
  }
  for (const v of values.flatMap(x => Array.isArray(x) ? x : String(x).split(/,\s*(?=[A-Za-z0-9_]+=)/))) {
    const first = String(v).split(';')[0], i = first.indexOf('=');
    if (i <= 0) continue;
    const name = first.slice(0, i).trim(), value = first.slice(i + 1).trim();
    if (!name) continue;
    if (value) jar[name] = value; else delete jar[name];
  }
}

// ── mtop 网关（源 taobao.ts mtop()，去掉登录态/Keychain 部分）──
class ParcelError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
}
async function mtop(jar, api, data) {
  const body = JSON.stringify(data);
  let ret = '';
  for (let i = 0; i < 3; i++) {
    const t = String(Date.now());
    const token = (jar._m_h5_tk || '').split('_')[0];
    const q = { jsv: '2.7.4', appKey: APP_KEY, t, sign: md5(`${token}&${t}&${APP_KEY}&${body}`), api, v: '1.0', type: 'originaljson', dataType: 'json', data: body };
    const url = `${HOST}/h5/${api.toLowerCase()}/1.0/?${Object.entries(q).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`;
    const res = await reka.fetch(url, {
      method: 'GET', timeout: 15,
      headers: {
        'User-Agent': UA, Referer: 'https://h5.m.taobao.com/',
        Accept: 'application/json, text/plain, */*', 'Accept-Language': 'zh-CN,zh;q=0.9',
        Cookie: cookieHeader(jar)
      }
    });
    absorbSetCookie(jar, res.headers);
    let j;
    try { j = JSON.parse(await res.text()); }
    catch (_) { throw new ParcelError('net', '菜鸟返回的内容看不懂，稍后再试'); }
    ret = String((j.ret && j.ret[0]) || '');
    if (ret.startsWith('SUCCESS')) return j.data || {};
    if (/USER_VALIDATE|RGV587|punish/i.test(ret)) throw new ParcelError('verify', '淘宝要求做一次安全验证，去淘宝官方页面完成后再刷新');
    if (/TRAFFIC_LIMIT/i.test(ret)) throw new ParcelError('busy', '查得太频繁，过一会儿再试');
    if (/SESSION/i.test(ret)) throw new ParcelError('login', '登录已过期，重新填一份淘宝 Cookie');
    if (!/TOKEN_|ILLEGAL_ACCESS/i.test(ret)) break;
    // TOKEN_：服务端刚下发了新 _m_h5_tk（若响应头可读），带上重试；读不到则重试也无用，靠参数里的令牌
  }
  throw new ParcelError('net', `淘宝没返回结果：${ret.split('::').pop() || '没有说明原因'}（若一直如此，Cookie 里的 _m_h5_tk 可能已过期，重新填一份）`);
}

// ── 包裹解析（源 toParcel / groupOf 精简：只留展示字段）──
const str = (o, ...keys) => {
  for (const k of keys) {
    const v = o && o[k];
    if (typeof v === 'string' && v.trim() && v.trim() !== 'null') return v.trim();
    if (typeof v === 'number') return String(v);
  }
  return '';
};
const NO_CODE = /^(need_?sms|-1|0|null|none|true|false)?$/i;
const DATE_RE = /20\d{2}[-/.]\d{1,2}[-/.]\d{1,2}/;
function groupOf(raw, status, atStation) {
  if (/^(SIGN|CANCEL|REJECT|RETURN|LOST)$/.test(raw)) return 'done';
  return atStation || /待取/.test(status) ? 'pickup' : raw === 'AGENT_SIGN' ? 'done' : 'moving';
}
function toParcel(o) {
  const st = o.packageStation || o.package_station || o.station || o.pkgStation || {};
  const f = o.feature || {};
  const code = [str(st, 'authCode', 'auth_code'), str(st, 'showPickupCode', 'show_pickup_code', 'pickUpCode', 'pickupCode'), str(f, 'stationOrderPickUpCode', 'station_order_pick_up_code')].find(x => !NO_CODE.test(x));
  const raw = str(o, 'logisticsStatus', 'logistics_status').toUpperCase();
  const status = str(o, 'logisticsStatusDesc', 'packageStatusDesc') || raw;
  const signed = str(o, 'signedDate', 'signed_date', 'signTime');
  const by = groupOf(raw, status, !!str(st, 'stationId', 'station_id'));
  const group = by === 'moving' && DATE_RE.test(signed) ? 'done' : by;
  const item = (Array.isArray(o.packageItem) && o.packageItem[0]) || {};
  const telTail = str(o, 'receiverTel', 'receiver_tel').match(/\d{4}$/);
  return {
    no: str(o, 'mailNo', 'mail_no'),
    company: str(o, 'partnerName', 'partner_name') || '快递',
    title: str(f, 'recommendPackageTitle', 'recommend_package_title') || str(o, 'userRemark') || str(item, 'itemTitle', 'item_title', 'composeImageTitle') || str(f, 'waybillItemName') || (telTail ? `尾号 ${telTail[0]} 的包裹` : '包裹'),
    group, status,
    code: group === 'pickup' ? code : undefined,
    station: str(st, 'stationName', 'station_name') || undefined,
    last: str(o, 'lastLogisticDetail', 'last_logistic_detail') || undefined,
    eta: str(o, 'expectTimeDesc', 'expect_time_desc') || str(o.packageDyn && o.packageDyn.packageDynInfo, 'expectTimeDesc') || undefined,
    time: (group === 'done' && signed) || str(o, 'arrivalTime', 'arriveTime', 'inTime', 'inStationTime') || str(st, 'arrivalTime', 'inTime') || undefined
  };
}
async function loadParcels(jar) {
  const raw = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const r = await mtop(jar, API, {
      pageSize: 50, currentPage: page, needTemporality: false,
      needDynInfo: "{'needFindTemporality':true,'needAppointment':true}"
    });
    const d = r.data || r;
    const list = Array.isArray(d.packages) ? d.packages : [];
    raw.push(...list.filter(x => x && typeof x === 'object'));
    if (!list.length || page >= Number(d.totalPage || 1)) break;
  }
  return raw.map(toParcel).filter(x => x.no || x.title);
}

// ── 面板 ────────────────────────────────────────────────
const P2 = n => String(n).padStart(2, '0');
const hhmm = t => { const d = new Date(t); return `${P2(d.getHours())}:${P2(d.getMinutes())}`; };
const GROUP_UI = {
  pickup: { icon: 'shippingbox.fill', color: 'warn', label: '待取' },
  moving: { icon: 'truck.box.fill', color: 'aqua', label: '在途' },
  done: { icon: 'checkmark.circle.fill', color: 'good', label: '已签收' }
};
function shell(badge, children) {
  return {
    title: '快递取件', icon: 'shippingbox.fill', tone: 'accent', chrome: 'minimal',
    view: { type: 'vstack', spacing: 8, padding: 12, background: 'well', cornerRadius: 20, border: true, children: [
      { type: 'hstack', spacing: 8, align: 'center', children: [
        { type: 'icon', symbol: 'shippingbox.fill', size: 16, color: 'accent' },
        { type: 'text', style: 'headline', weight: 'bold', text: '快递取件' },
        { type: 'spacer' },
        ...(badge ? [{ type: 'badge', text: badge.text, tone: badge.tone }] : [])
      ]},
      ...children
    ]}
  };
}
function hintView(badgeText, lines, tone) {
  const out = shell(badgeText ? { text: badgeText, tone: tone || 'neutral' } : null,
    lines.map((text, i) => ({ type: 'text', style: i === 0 ? 'body' : 'caption', ...(i === 0 ? { weight: 'semibold' } : {}), color: i === 0 ? (tone === 'error' ? 'bad' : 'warn') : 'secondary', text, lines: 4 })));
  out.content = lines.join('\n');
  if (tone === 'error') out.tone = 'error';
  return out;
}
export default async function (ctx) {
  const args = ctx.args || {};
  const jar = parseCookie(args['taobao-cookie']);
  const maxItems = Math.max(1, Math.min(12, Number(args['max-items']) || 6));
  const showDone = !!args['show-done'];
  if (!Object.keys(jar).length) {
    return hintView('未设置', [
      '还没填淘宝 Cookie',
      '在模块参数「淘宝 Cookie」里填登录淘宝后抓到的 Cookie（需含 _m_h5_tk、cookie2、unb 等），面板就能显示菜鸟里的待取包裹和取件码。',
      'Cookie 只发往 h5api.m.taobao.com，不写入缓存；过期后重新填一份。建议让 taobao.com 走直连。'
    ]);
  }
  const cacheKey = `express.reka.v1.${md5(cookieHeader(jar)).slice(0, 12)}`;
  let state = null, error = null;
  try { state = await reka.store.getJSON(cacheKey); } catch (_) {}
  if (!state || Date.now() - state.t >= CACHE_TTL) {
    try {
      const items = await loadParcels(jar);
      state = { t: Date.now(), items };
      try { await reka.store.setJSON(cacheKey, state); } catch (_) {}
    } catch (e) {
      error = e && e.message ? e.message : String(e);
      if (!state) return hintView('查询失败', ['包裹查询失败', error, '点按面板可重试。'], 'error');
    }
  }
  const items = Array.isArray(state.items) ? state.items : [];
  const counts = { pickup: 0, moving: 0, done: 0 };
  items.forEach(x => { if (counts[x.group] != null) counts[x.group]++; });
  const rank = { pickup: 0, moving: 1, done: 2 };
  const shown = items.filter(x => showDone || x.group !== 'done')
    .slice().sort((a, b) => rank[a.group] - rank[b.group]).slice(0, maxItems);
  const summary = `在途 ${counts.moving} · 已签收 ${counts.done} · ${hhmm(state.t)} 更新${error ? '（缓存，刷新失败）' : ''}`;
  const rows = shown.map(x => {
    const ui = GROUP_UI[x.group] || GROUP_UI.moving;
    const sub = [x.company, x.status, x.group === 'pickup' ? x.station : (x.eta || x.last || x.station)]
      .filter(Boolean).join(' · ');
    return { type: 'hstack', spacing: 8, align: 'top', padding: { h: 2, v: 3 }, children: [
      { type: 'icon', symbol: ui.icon, size: 14, color: ui.color },
      { type: 'vstack', spacing: 2, frame: { maxWidth: 'infinity' }, children: [
        { type: 'hstack', spacing: 6, align: 'center', children: [
          { type: 'text', style: 'body', weight: 'semibold', text: x.title, lines: 1, frame: { maxWidth: 'infinity' } },
          ...(x.code ? [{ type: 'text', style: 'headline', weight: 'bold', color: 'warn', monospacedDigits: true, text: x.code }]
                      : [{ type: 'badge', text: ui.label, tone: x.group === 'done' ? 'good' : 'neutral' }])
        ]},
        { type: 'text', style: 'caption', color: 'secondary', text: sub || x.no, lines: 2 }
      ]}
    ]};
  });
  const out = shell(
    { text: counts.pickup ? `待取 ${counts.pickup}` : '无待取', tone: counts.pickup ? 'warn' : 'good' },
    [
      { type: 'text', style: 'caption', color: 'secondary', text: summary },
      ...(rows.length ? rows : [{ type: 'text', style: 'body', color: 'secondary', text: items.length ? '没有待取或在途的包裹' : '菜鸟里暂时没有包裹' }]),
      ...(error ? [{ type: 'text', style: 'caption', color: 'bad', text: error, lines: 2 }] : [])
    ]);
  out.content = [
    `待取 ${counts.pickup} · 在途 ${counts.moving} · 已签收 ${counts.done}`,
    ...shown.map(x => `${GROUP_UI[x.group].label} ${x.title}${x.code ? ` 取件码 ${x.code}` : ''}${x.station ? ` @${x.station}` : ''}（${x.company} ${x.status}）`),
    error ? `刷新失败，显示 ${hhmm(state.t)} 缓存：${error}` : ''
  ].filter(Boolean).join('\n');
  return out;
}
