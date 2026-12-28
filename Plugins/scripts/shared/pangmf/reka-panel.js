// Reka 面板 · Reka 原生面板（reka/1）
// 由 Scripting 版 loon-panel 转换：原走 Loon 插件 http://1.1.1.1/loon-panel/data，
// 这里改用 Reka 内部 API（只读）拿策略组/当前节点，机场用量仍读订阅的
// Subscription-Userinfo 头（subs.ts 的 fetchUsage/parseUserinfo/历史/预测移植）。
// 界面：view 背景 'well' 系统液态玻璃，内容直铺（同 Almanac 样板）。
//
// ⚠️ reka.api 返回形状在仓库里没有文档/样例，以下归一化是按任务给的端点
//    （/v1/policy_groups、/v1/policies、/v1/summary）+ 常见命名做的防御式推断：
//    数组 / {data|result|groups|policy_groups:[...]} / 名字→对象 的 map 都认，
//    组字段认 name/id、now/selected/current、members/policies/proxies 等别名。
//    设备端首次运行若某行显示异常，先看这三个端点的真实返回再收紧字段名。

const DAY = 86400000, HOUR = 3600000;
const UA_LOON = 'Loon/3.2.4 CFNetwork/3826.500.111 Darwin/24.4.0';
const UA_CLASH = 'clash.meta';

// ── 通用小工具 ──────────────────────────────────────────────
const str = v => (v == null ? '' : String(v)).trim();
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : NaN; };
function unwrap(r) {
  let v = r;
  for (let i = 0; i < 3 && v && typeof v === 'object' && !Array.isArray(v); i++) {
    if (typeof v.body === 'string') { try { v = JSON.parse(v.body); continue; } catch (_) { break; } }
    const inner = v.data ?? v.result ?? v.payload;
    if (inner && typeof inner === 'object') { v = inner; continue; }
    break;
  }
  return v;
}
async function api(path) {
  const r = await reka.api('GET', path);
  // 若返回的是类 fetch 响应（带 json()），也接住
  if (r && typeof r.json === 'function') return unwrap(await r.json());
  return unwrap(r);
}
const pick = (o, keys) => { for (const k of keys) if (o && o[k] != null && o[k] !== '') return o[k]; return undefined; };

// ── 策略组归一化 ────────────────────────────────────────────
// 目标形态同 loon.ts 的 Group：{ name, now, leaf, subs[], type }
function memberNames(v) {
  if (!Array.isArray(v)) return [];
  return v.map(m => (typeof m === 'string' ? m : str(pick(m || {}, ['name', 'id', 'policy', 'node'])))).filter(Boolean);
}
function groupList(raw) {
  const v = unwrap(raw);
  let arr = null;
  if (Array.isArray(v)) arr = v;
  else if (v && typeof v === 'object') {
    for (const k of ['policy_groups', 'groups', 'items', 'list']) if (Array.isArray(v[k])) { arr = v[k]; break; }
    if (!arr) {
      const inner = ['policy_groups', 'groups'].map(k => v[k]).find(x => x && typeof x === 'object') || v;
      arr = Object.entries(inner).map(([name, g]) => (g && typeof g === 'object' ? { name, ...g } : { name, now: g }));
    }
  }
  if (!arr) return [];
  return arr.map(g => {
    if (typeof g === 'string') return { name: g, now: '', subs: [], type: '' };
    g = g || {};
    return {
      name: str(pick(g, ['name', 'id', 'group', 'title'])),
      now: str(pick(g, ['now', 'selected', 'current', 'selection', 'now_node', 'current_node', 'value'])),
      subs: memberNames(pick(g, ['members', 'policies', 'proxies', 'nodes', 'sub_policies', 'children', 'options'])),
      type: str(pick(g, ['type', 'kind', 'mode'])),
    };
  }).filter(g => g.name);
}
// /v1/policies：节点（含延迟）与可能的组；返回 name→{type,delay,now}
function policyMap(raw) {
  const v = unwrap(raw);
  const map = new Map();
  const add = (name, p) => {
    if (!name) return;
    p = p && typeof p === 'object' ? p : {};
    let delay = num(pick(p, ['delay', 'latency', 'ms', 'ping', 'rtt']));
    if (!Number.isFinite(delay) && Array.isArray(p.history) && p.history.length) delay = num(p.history[p.history.length - 1]?.delay);
    map.set(name, {
      type: str(pick(p, ['type', 'kind'])),
      delay: Number.isFinite(delay) && delay > 0 ? Math.round(delay) : null,
      now: str(pick(p, ['now', 'selected', 'current'])),
      subs: memberNames(pick(p, ['members', 'policies', 'proxies', 'all'])),
    });
  };
  if (Array.isArray(v)) v.forEach(p => add(str(pick(p || {}, ['name', 'id'])), p));
  else if (v && typeof v === 'object') {
    const inner = ['policies', 'proxies', 'items', 'list'].map(k => v[k]).find(x => Array.isArray(x) || (x && typeof x === 'object'));
    if (Array.isArray(inner)) inner.forEach(p => add(str(pick(p || {}, ['name', 'id'])), p));
    else Object.entries(inner || v).forEach(([name, p]) => add(name, p));
  }
  return map;
}
const GROUP_TYPES = /select|smart|url-?test|fallback|load-?balance|relay|chain/i;
function resolveLeaf(groups, name) {
  const byName = new Map(groups.map(g => [g.name, g]));
  let cur = name, seen = new Set();
  while (byName.has(cur) && byName.get(cur).now && !seen.has(cur)) { seen.add(cur); cur = byName.get(cur).now; }
  return cur;
}
// summary：模式/兜底/全局 + 可选流量与连接数（字段名均为推断，取到才显示）
function summaryInfo(raw) {
  const v = unwrap(raw) || {};
  const s = (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  const modeRaw = pick(s, ['mode', 'running_model', 'runningMode', 'running_mode', 'model']);
  let mode = '';
  if (modeRaw != null) {
    const m = str(modeRaw).toLowerCase();
    mode = (m === '0' || /direct/.test(m)) ? '全局直连'
      : (m === '2' || /global/.test(m)) ? '全局代理'
      : (m === '1' || /rule|分流|规则/.test(m)) ? '规则分流' : str(modeRaw);
  }
  const traffic = (s.traffic && typeof s.traffic === 'object') ? s.traffic : s;
  return {
    mode,
    final: str(pick(s, ['final', 'final_policy', 'finalPolicy'])),
    global: str(pick(s, ['global', 'global_proxy', 'globalProxy', 'global_policy'])),
    up: num(pick(traffic, ['upload_total', 'uploadTotal', 'total_upload', 'up_total', 'upload'])),
    down: num(pick(traffic, ['download_total', 'downloadTotal', 'total_download', 'down_total', 'download'])),
    conns: num(pick(s, ['connections', 'connection_count', 'active_connections', 'conn_count'])),
  };
}

// ── 机场用量（移植 subs.ts）─────────────────────────────────
export function parseUserinfo(text, t = Date.now()) {
  const numOf = k => {
    const m = String(text || '').match(new RegExp(`(?:^|[;,\\s])${k}\\s*=\\s*([0-9.eE+]+)`, 'i'));
    const n = m ? Number(m[1]) : NaN;
    return Number.isFinite(n) && n >= 0 ? n : NaN;
  };
  const total = numOf('total'), down = numOf('download');
  if (Number.isNaN(total) && Number.isNaN(down)) return null;
  return { up: numOf('upload') || 0, down: down || 0, total: total || 0, expire: numOf('expire') || 0, t };
}
function headerOf(headers, name) {
  if (!headers) return '';
  try { if (typeof headers.get === 'function') { const v = headers.get(name); if (v) return String(Array.isArray(v) ? v[0] : v); } } catch (_) {}
  try { if (typeof headers.getAll === 'function') { const v = headers.getAll(name); if (v && v.length) return String(v[0]); } } catch (_) {}
  if (Array.isArray(headers)) { const hit = headers.find(h => Array.isArray(h) && str(h[0]).toLowerCase() === name); if (hit) return str(hit[1]); }
  if (typeof headers === 'object') for (const k of Object.keys(headers)) if (k.toLowerCase() === name) return str(Array.isArray(headers[k]) ? headers[k][0] : headers[k]);
  return '';
}
// 只发一个请求、Range 只取 1 字节；链接末尾可带 #headers=<URL 编码 JSON>（同 subs.ts）
async function fetchUsage(url, ua) {
  const hash = url.indexOf('#');
  const base = hash < 0 ? url : url.slice(0, hash);
  const frag = hash < 0 ? '' : url.slice(hash + 1);
  let extra = {};
  if (frag.startsWith('headers=')) {
    try { extra = JSON.parse(decodeURIComponent(frag.slice(8))); } catch (_) { throw new Error('#headers= 后面不是 JSON'); }
  }
  if (!/^https?:\/\//i.test(base)) throw new Error('订阅链接要以 http:// 或 https:// 开头');
  let res;
  try {
    res = await reka.fetch(base, { method: 'GET', timeout: 12, headers: { 'User-Agent': ua, Range: 'bytes=0-0', ...extra } });
  } catch (_) { throw new Error('连不上订阅地址'); }
  if (res.status && (res.status < 200 || res.status >= 400)) throw new Error(`订阅地址返回 ${res.status}`);
  const info = parseUserinfo(headerOf(res.headers, 'subscription-userinfo'));
  if (info) {
    info.plan = headerOf(res.headers, 'plan-name') || undefined;
    return info;
  }
  let text = '';
  try { text = typeof res.text === 'function' ? await res.text() : str(res.body); } catch (_) {}
  const fromBody = text.length < 1000 ? parseUserinfo(text) : null;
  if (fromBody) return fromBody;
  throw new Error('没有返回用量信息');
}
// 历史/预测/额度：subs.ts 的 dailySeries/forecast/budgetOf/nextReset 精简移植，
// 历史存 reka.store（按北京时间日期记当天最后读数，留 62 天）
const bjDate = ms => new Date(ms + 8 * HOUR).toISOString().slice(0, 10);
const shiftDay = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const md = ms => { const d = new Date(ms + 8 * HOUR); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };
function nextReset(day, now = Date.now()) {
  const d = new Date(now + 8 * HOUR);
  const at = (y, m) => Date.UTC(y, m, Math.min(day, new Date(Date.UTC(y, m + 1, 0)).getUTCDate())) - 8 * HOUR;
  const t = at(d.getUTCFullYear(), d.getUTCMonth());
  return t > now ? t : at(d.getUTCFullYear(), d.getUTCMonth() + 1);
}
function dailySeries(points, n) {
  const dates = Object.keys(points).sort();
  const out = new Map();
  for (let i = 1; i < dates.length; i++) {
    const a = dates[i - 1], b = dates[i];
    const delta = points[b] - points[a];
    const gap = Math.max(1, Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY));
    const per = (delta >= 0 ? delta : points[b]) / gap;
    for (let k = 1; k <= gap; k++) out.set(shiftDay(a, k), per);
  }
  const t = bjDate(Date.now());
  return Array.from({ length: n }, (_, i) => out.get(shiftDay(t, i - n + 1)) ?? null);
}
function forecastText(u, daily, deadline, word) {
  if (!u) return '';
  if (u.total <= 0) return '不限流量';
  const remain = u.total - u.up - u.down;
  if (remain <= 0) return '流量已用完';
  const before = daily.slice(-8, -1).filter(v => v !== null);
  const pool = before.length ? before : daily.slice(-1).filter(v => v !== null);
  if (!pool.length) return '再记录一天就能预测';
  const avg = pool.reduce((a, b) => a + b, 0) / pool.length;
  if (avg <= 0) return deadline ? `近 7 天几乎没用，够用到 ${md(deadline)} ${word}` : '近 7 天几乎没用';
  const date = Date.now() + (remain / avg) * DAY;
  return deadline && date >= deadline ? `够用到 ${md(deadline)} ${word}` : `预计 ${md(date)} 用完`;
}
export function fmtBytes(n) {
  const g = n / 1024 ** 3;
  if (g >= 1000) return `${(g / 1024).toFixed(2)}T`;
  if (g >= 100) return `${Math.round(g)}G`;
  if (g >= 1) return `${g.toFixed(1)}G`;
  return `${Math.round(n / 1024 ** 2)}M`;
}
const hashOf = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };
async function loadSub(cfg, refreshHours) {
  // 缓存键只含链接哈希，不落明文链接；refreshHours 内不重复请求（机场限频，同 subs.ts 默认 12h）
  const key = `reka-panel.sub.${hashOf(cfg.url)}`;
  let cache = null;
  try { cache = await reka.store.getJSON(key); } catch (_) {}
  const fresh = cache && cache.usage && refreshHours > 0 && Date.now() - (cache.at || 0) < refreshHours * HOUR;
  if (fresh) return { ...cfg, usage: cache.usage, points: cache.points || {}, stale: false };
  try {
    const usage = await fetchUsage(cfg.url, cfg.ua);
    const points = { ...(cache?.points || {}) };
    points[bjDate(usage.t)] = usage.up + usage.down;
    const oldest = shiftDay(bjDate(Date.now()), -62);
    for (const d of Object.keys(points)) if (d < oldest) delete points[d];
    try { await reka.store.setJSON(key, { usage, points, at: Date.now() }); } catch (_) {}
    return { ...cfg, usage, points, stale: false };
  } catch (e) {
    if (cache?.usage) return { ...cfg, usage: cache.usage, points: cache.points || {}, stale: true, err: e.message };
    return { ...cfg, usage: null, points: {}, stale: false, err: e.message };
  }
}
function subView(s) {
  const u = s.usage;
  const used = u ? u.up + u.down : 0;
  const remain = u && u.total > 0 ? Math.max(0, u.total - used) : 0;
  const ratio = u && u.total > 0 ? Math.min(1, used / u.total) : 0;
  const daily = dailySeries(s.points || {}, 62);
  const today = daily[daily.length - 1] ?? 0;
  const reset = s.resetDay ? nextReset(s.resetDay) : 0;
  const exp = u?.expire ? u.expire * 1000 : 0;
  const deadline = reset && (!exp || reset < exp) ? reset : exp;
  const word = deadline && deadline === reset ? '重置' : '到期';
  let budget = '';
  if (u && u.total > 0 && deadline) {
    const days = Math.max(1, Math.ceil((deadline - Date.now()) / DAY));
    budget = `每天可用 ${fmtBytes((remain + today) / days)}`;
  }
  return { ...s, used, remain, ratio, today, deadline, word, budget, fc: forecastText(u, daily, deadline, word) };
}

// ── 面板 ────────────────────────────────────────────────────
export default async function (ctx) {
  const args = (ctx && ctx.args) || {};
  const title = str(args.title) || 'Reka 面板';
  const maxGroups = Math.min(24, Math.max(1, Math.round(num(args['max-groups'])) || 8));
  const refreshHours = Number.isFinite(num(args['sub-refresh-hours'])) ? Math.max(0, num(args['sub-refresh-hours'])) : 12;
  const ua = str(args['sub-ua']).toLowerCase() === 'clash' ? UA_CLASH : UA_LOON;

  const [gRes, pRes, sRes] = await Promise.all([
    api('/v1/policy_groups').then(v => ({ v })).catch(e => ({ err: e?.message || String(e) })),
    api('/v1/policies').then(v => ({ v })).catch(e => ({ err: e?.message || String(e) })),
    api('/v1/summary').then(v => ({ v })).catch(e => ({ err: e?.message || String(e) })),
  ]);
  let groups = gRes.v ? groupList(gRes.v) : [];
  const policies = pRes.v ? policyMap(pRes.v) : new Map();
  // policy_groups 没给全时，用 policies 里的组类型补（now/subs 一并带上）
  if (!groups.length && policies.size) {
    groups = [...policies.entries()]
      .filter(([, p]) => GROUP_TYPES.test(p.type) || p.now)
      .map(([name, p]) => ({ name, now: p.now, subs: p.subs, type: p.type }));
  } else {
    for (const g of groups) if (!g.now && policies.get(g.name)?.now) g.now = policies.get(g.name).now;
  }
  groups = groups.map(g => ({ ...g, leaf: g.now ? resolveLeaf(groups, g.name) : '' }));
  const sum = sRes.v ? summaryInfo(sRes.v) : { mode: '', final: '', global: '', up: NaN, down: NaN, conns: NaN };

  // 主策略组：参数 > 全局代理时的 global > summary.final > Final/兜底 > 第一个（同 loon.ts mainGroup/activeGroup）
  const byName = new Map(groups.map(g => [g.name, g]));
  const main = byName.get(str(args['main-group']))
    || (sum.mode === '全局代理' ? byName.get(sum.global) : undefined)
    || byName.get(sum.final)
    || groups.find(g => /^(final|兜底)/i.test(g.name))
    || groups[0];
  // 显示的策略组：参数 groups（逗号分隔，按序）> 前 maxGroups 个（同 settings.ts prefs.groups）
  const wanted = str(args.groups).split(/[,，]/).map(x => x.trim()).filter(Boolean);
  const shown = (wanted.length ? wanted.map(n => byName.get(n)).filter(Boolean) : groups).slice(0, maxGroups);

  const subCfgs = [1, 2, 3].map(i => ({
    name: str(args[`sub${i}-name`]) || `机场 ${i}`,
    url: str(args[`sub${i}-url`]),
    resetDay: Math.min(31, Math.max(0, Math.round(num(args[`sub${i}-reset-day`])) || 0)),
    ua,
  })).filter(s => s.url);
  const subs = (await Promise.all(subCfgs.map(s => loadSub(s, refreshHours)))).map(subView);

  const delayOf = leaf => policies.get(leaf)?.delay ?? null;
  const delayText = leaf => { const d = delayOf(leaf); return d != null ? `${d}ms` : ''; };
  const delayTone = leaf => { const d = delayOf(leaf); return d == null ? 'secondary' : d < 200 ? 'good' : d < 500 ? 'warn' : 'bad'; };
  const apiErr = [gRes.err && `policy_groups：${gRes.err}`, pRes.err && `policies：${pRes.err}`, sRes.err && `summary：${sRes.err}`].filter(Boolean);

  const lines = [];
  if (main) lines.push(`${main.name} → ${main.leaf || main.now || '—'}${delayText(main.leaf) ? `（${delayText(main.leaf)}）` : ''}`);
  shown.filter(g => g !== main).forEach(g => lines.push(`${g.name}：${g.now || '—'}${g.leaf && g.leaf !== g.now ? ` → ${g.leaf}` : ''}`));
  subs.forEach(s => lines.push(s.usage
    ? `${s.name} 剩 ${s.usage.total > 0 ? fmtBytes(s.remain) : '不限量'}${s.usage.total > 0 ? ` / ${fmtBytes(s.usage.total)}` : ''} · ${s.fc}`
    : `${s.name} 用量读取失败：${s.err || '未知错误'}`));
  if (!groups.length) lines.unshift(apiErr.length ? `Reka 内部 API 读取失败（${apiErr.join('；')}）` : '没有读到策略组');
  if (!subCfgs.length) lines.push('未配置机场订阅（模块参数里填订阅链接后显示用量）');

  const row = (icon, label, text, tone, right, rightTone) => ({
    type: 'hstack', spacing: 8, align: 'center', padding: { h: 2, v: 3 },
    children: [
      { type: 'icon', symbol: icon, size: 13, color: tone },
      { type: 'text', style: 'caption', weight: 'bold', color: tone, text: label },
      { type: 'text', style: 'body', color: 'secondary', text: text || '—', lines: 2, frame: { maxWidth: 'infinity' } },
      ...(right ? [{ type: 'text', style: 'caption', weight: 'semibold', color: rightTone || 'secondary', monospacedDigits: true, text: right }] : []),
    ],
  });

  const children = [
    { type: 'hstack', spacing: 8, align: 'center', children: [
      { type: 'icon', symbol: 'antenna.radiowaves.left.and.right', size: 16, color: 'accent' },
      { type: 'text', style: 'headline', weight: 'bold', text: title },
      { type: 'spacer' },
      ...(sum.mode ? [{ type: 'badge', text: sum.mode, icon: sum.mode === '全局直连' ? 'arrow.right' : sum.mode === '全局代理' ? 'globe' : 'arrow.triangle.branch', tone: sum.mode === '规则分流' ? 'good' : 'warn' }] : []),
    ]},
  ];
  if (main) {
    children.push({ type: 'hstack', spacing: 8, align: 'center', children: [
      { type: 'text', style: 'body', weight: 'semibold', color: 'warn', text: main.leaf || main.now || '—', lines: 2, frame: { maxWidth: 'infinity' } },
      ...(delayText(main.leaf) ? [{ type: 'badge', text: delayText(main.leaf), icon: 'bolt.fill', tone: delayTone(main.leaf) === 'good' ? 'good' : delayTone(main.leaf) === 'warn' ? 'warn' : 'error' }] : []),
    ]});
    children.push({ type: 'text', style: 'caption', color: 'secondary',
      text: `${main.name}${main.now && main.now !== main.leaf ? ` → ${main.now}` : ''}${Number.isFinite(sum.conns) ? ` · 连接 ${Math.round(sum.conns)}` : ''}${Number.isFinite(sum.up) && Number.isFinite(sum.down) ? ` · ↑${fmtBytes(sum.up)} ↓${fmtBytes(sum.down)}` : ''}` });
  } else {
    children.push({ type: 'text', style: 'body', color: 'bad', text: lines[0] || '没有读到策略组', lines: 3 });
  }
  shown.filter(g => g !== main).forEach(g => {
    children.push(row('arrow.triangle.branch', g.name,
      `${g.now || '—'}${g.leaf && g.leaf !== g.now ? ` → ${g.leaf}` : ''}`,
      'accent', delayText(g.leaf), delayTone(g.leaf)));
  });
  if (groups.length > shown.length) {
    children.push({ type: 'text', style: 'caption', color: 'secondary', text: `另有 ${groups.length - shown.length} 个策略组未显示（参数 groups / max-groups 可调）` });
  }
  subs.forEach(s => {
    if (!s.usage) {
      children.push(row('wifi.exclamationmark', s.name, `用量读取失败：${s.err || '未知错误'}`, 'bad'));
      return;
    }
    const tone = s.ratio >= 0.9 ? 'bad' : s.ratio >= 0.8 ? 'warn' : 'good';
    children.push({ type: 'hstack', spacing: 8, align: 'center', padding: { h: 2, v: 3 }, children: [
      { type: 'icon', symbol: 'chart.pie.fill', size: 13, color: tone },
      { type: 'text', style: 'caption', weight: 'bold', color: tone, text: s.name },
      { type: 'text', style: 'body', color: 'secondary', lines: 2, frame: { maxWidth: 'infinity' },
        text: s.usage.total > 0 ? `剩 ${fmtBytes(s.remain)} / ${fmtBytes(s.usage.total)} · 已用 ${Math.round(s.ratio * 100)}%` : '不限流量' },
      ...(s.today > 0 ? [{ type: 'text', style: 'caption', color: 'secondary', monospacedDigits: true, text: `今日 ${fmtBytes(s.today)}` }] : []),
    ]});
    if (s.usage.total > 0) children.push({ type: 'progress', value: s.ratio, height: 5, tone: tone === 'bad' ? 'error' : tone });
    const sub2 = [s.fc, s.budget, s.deadline ? `${md(s.deadline)} ${s.word}` : '', s.stale ? '缓存数据' : ''].filter(Boolean).join(' · ');
    if (sub2) children.push({ type: 'text', style: 'caption', color: s.stale ? 'warn' : 'secondary', text: sub2, lines: 2 });
  });
  if (!subCfgs.length) {
    children.push({ type: 'text', style: 'caption', color: 'secondary', text: '未配置机场订阅：模块参数里填订阅链接后显示用量', lines: 2 });
  }
  if (apiErr.length && groups.length) {
    children.push({ type: 'text', style: 'caption', color: 'warn', text: `部分数据读取失败：${apiErr.join('；')}`, lines: 2 });
  }

  return {
    title, icon: 'antenna.radiowaves.left.and.right', tone: 'accent', chrome: 'minimal',
    content: lines.join('\n'),
    view: { type: 'vstack', spacing: 8, padding: 12, background: 'well', cornerRadius: 20, border: true, children },
  };
}
