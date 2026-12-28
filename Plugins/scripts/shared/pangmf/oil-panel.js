// 今日油价 · Reka 原生面板（reka/1）
// 由 Egern 小组件 Oil_Widget.js 转换：中石化接口/调价日历/预测逻辑不变，
// 界面按 Egern 中号小组件样式重构：四张彩色油号卡 + 底部调价信息条（Reka view 节点，frost 系统液态玻璃材质）。
const BASE = 'https://cx.sinopecsales.com/yjkqiantai';
const QYJ_BASE = 'http://m.qiyoujiage.com';
const PROVINCES = {
  '11':'北京','12':'天津','13':'河北','14':'山西','41':'河南','37':'山东','31':'上海','32':'江苏','33':'浙江','34':'安徽','35':'福建','36':'江西','42':'湖北','43':'湖南','44':'广东','45':'广西','53':'云南','52':'贵州','46':'海南','50':'重庆','51':'四川','65':'新疆','15':'内蒙古','21':'辽宁','22':'吉林','64':'宁夏','61':'陕西','23':'黑龙江','54':'西藏','63':'青海','62':'甘肃'
};
// 省份代码 -> 汽油价格网 (qiyoujiage.com) 的省份拼音 slug，用于抓取调价预测
const QYJ_SLUGS = {
  '11':'beijing','12':'tianjin','13':'hebei','14':'shanxi','41':'henan','37':'shandong',
  '31':'shanghai','32':'jiangsu','33':'zhejiang','34':'anhui','35':'fujian','36':'jiangxi',
  '42':'hubei','43':'hunan','44':'guangdong','45':'guangxi','53':'yunnan','52':'guizhou',
  '46':'hainan','50':'chongqing','51':'sichuan','65':'xinjiang','15':'neimenggu','21':'liaoning',
  '22':'jilin','64':'ningxia','61':'shanxi-3','23':'heilongjiang','54':'xizang','63':'qinghai','62':'gansu'
};
const NAMES = [
  ['GAS_92', '92#'], ['GAS_95', '95#'], ['GAS_98', '98#'],
  ['E92', 'E92#'], ['E95', 'E95#'],
  ['AIPAO95', '爱跑95#'], ['AIPAO98', '爱跑98#'],
  ['AIPAOE92', '爱跑E92#'], ['AIPAOE95', '爱跑E95#'], ['AIPAOE98', '爱跑E98#'],
  ['CHAI_0', '0#'], ['CHAI_10', '-10#'], ['CHAI_20', '-20#'], ['CHAI_35', '-35#']
];
const KEY_MAP = {
  CHAI_0: 'CHECHAI_0', CHAI_10: 'CHECHAI_10',
  AIPAO95: 'AIPAO_GAS_95', AIPAO98: 'AIPAO_GAS_98',
  AIPAOE92: 'AIPAO_GAS_E92', AIPAOE95: 'AIPAO_GAS_E95', AIPAOE98: 'AIPAO_GAS_E98'
};
const TARGET_FUELS = ['GAS_92', 'GAS_95', 'GAS_98', 'AIPAO98', 'CHAI_0'];
const getEnv = (env, names, fallback = '') => {
  for (const name of names) {
    const value = env?.[name];
    if (value !== undefined && value !== null && String(value).trim() !== '') return String(value).trim();
  }
  return fallback;
};
const toNumber = (v, fallback) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const normalizeProvince = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return '51';
  if (PROVINCES[raw]) return raw;
  const cleaned = raw.replace(/省|市|自治区|壮族|回族|维吾尔/g, '');
  const found = Object.entries(PROVINCES).find(([, name]) => name === cleaned || name.includes(cleaned) || cleaned.includes(name));
  return found ? found[0] : raw;
};
const parseSetCookie = (headers) => {
  let values = [];
  if (headers?.getAll) { try { const v = headers.getAll('set-cookie'); if (v) values = values.concat(v); } catch (_) {} }
  if (!values.length && headers?.get) { try { const v = headers.get('set-cookie'); if (v) values = values.concat(Array.isArray(v) ? v : [v]); } catch (_) {} }
  return values
    .flatMap((v) => Array.isArray(v) ? v : String(v).split(/,\s*(?=[A-Za-z0-9_]+=)/))
    .map((v) => String(v).split(';')[0].trim())
    .filter(Boolean)
    .join(';');
};
const COMMON_HEADERS = {
  'Accept': 'application/json, text/plain, */*',
  'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  'Referer': `${BASE}/index.html`,
  'Origin': 'https://cx.sinopecsales.com'
};
async function readJSONResponse(resp) {
  const textBody = await resp.text();
  try { return JSON.parse(textBody); } catch (e) { throw new Error(`接口异常 HTTP ${resp.status || ''}`); }
}
async function loadData(ctx, province) {
  const initResp = await ctx.http.get(`${BASE}/data/initMainData`, { headers: COMMON_HEADERS, credentials: 'include', timeout: 15000 });
  const initJSON = await readJSONResponse(initResp);
  const cookie = parseSetCookie(initResp.headers);
  let current = initJSON;
  const headers = { ...COMMON_HEADERS, 'Content-Type': 'application/json;charset=UTF-8' };
  if (cookie) headers.Cookie = cookie;
  const resp = await ctx.http.post(`${BASE}/data/switchProvince`, {
    headers, body: { provinceId: String(province) }, credentials: 'include', timeout: 15000
  });
  const switched = await readJSONResponse(resp);
  if (switched?.data?.provinceCheck || switched?.data?.area?.length) current = switched;
  const histResp = await ctx.http.get(`${BASE}/data/initOilPrice`, {
    headers: cookie ? { ...COMMON_HEADERS, Cookie: cookie } : COMMON_HEADERS, credentials: 'include', timeout: 15000
  });
  const history = await readJSONResponse(histResp);
  return { current, history };
}
// 从汽油价格网 (qiyoujiage.com) 按省份抓取"下轮调价预测"涨跌幅
async function loadPrediction(ctx, provinceCode) {
  const slug = QYJ_SLUGS[provinceCode];
  if (!slug) return null;
  const resp = await ctx.http.get(`${QYJ_BASE}/${slug}.shtml`, {
    headers: {
      'Accept': 'text/html,application/xhtml+xml,*/*',
      'User-Agent': COMMON_HEADERS['User-Agent']
    },
    timeout: 10000
  });
  const html = await resp.text();
  const dm = html.match(/下次油价(\d{1,2})月(\d{1,2})日24时调整/);
  const nextMD = dm ? [Number(dm[1]), Number(dm[2])] : null;
  // 1. 搁浅或不作调整
  if (/预计(?:油价)?(?:搁浅|不作?调整|停滞)/.test(html)) {
    return { flat: true, nextMD };
  }
  // 2. 主格式："目前预计上调油价780元/吨(0.59元/升-0.70元/升)" 或 单值 "(0.59元/升)"
  let m = html.match(/预计(上调|下调|上涨|下跌)(?:油价)?[\d.]+元\/吨\((\d+(?:\.\d+)?)元\/升(?:[-~至](\d+(?:\.\d+)?)元\/升)?\)/);
  // 3. 兜底格式："油价上涨0.32元/升-0.38元/升" 或 单值 "0.32元/升"
  if (!m) m = html.match(/(上涨|上调|下调|下跌)(?:油价)?(\d+(?:\.\d+)?)元\/升(?:[-~至](\d+(?:\.\d+)?)元\/升)?/);
  if (!m) return nextMD ? { none: true, nextMD } : null;
  const up = m[1] === '上调' || m[1] === '上涨';
  const minV = parseFloat(m[2]);
  const maxV = m[3] ? parseFloat(m[3]) : minV;
  if (!Number.isFinite(minV)) return null;
  return { up, minV, maxV, nextMD };
}
function resolveAreaIndex(current, cityName, explicitIndex) {
  if (explicitIndex != null && explicitIndex >= 0) return explicitIndex;
  const area = (current.data || current).area || [];
  if (!area.length || !cityName) return 0;
  const target = String(cityName).trim();
  const idx = area.findIndex((a) => {
    const name = a?.areaCheck?.AREA_NAME || a?.areaCheck?.CITY_NAME || a?.areaCheck?.PROVINCE_NAME || a?.areaName || '';
    return name && (name.includes(target) || target.includes(name));
  });
  return idx >= 0 ? idx : 0;
}
function extractItems(current, history, province, areaIndex, targetKeys, offsetScale) {
  let { provinceCheck, provinceData, area } = current.data || current;
  area = area || [];
  let areaName = '';
  if (area.length) {
    const idx = Math.max(0, Math.min(area.length - 1, areaIndex));
    provinceCheck = area[idx].areaCheck;
    provinceData = area[idx].areaData;
    areaName = area[idx]?.areaCheck?.AREA_NAME || area[idx]?.areaCheck?.CITY_NAME || area[idx]?.areaName || '';
  }
  const historyData = (((history.data || {}).area || []).length
    ? history.data.area[Math.max(0, Math.min(history.data.area.length - 1, areaIndex))].areaData
    : (history.data || {}).provinceData || []
  ).slice().reverse();
  const items = [];
  for (const [rawKey, name] of NAMES) {
    if (!targetKeys.includes(rawKey)) continue;
    if (provinceCheck?.[rawKey] === 'Y') {
      const key = KEY_MAP[rawKey] || rawKey;
      const offset = Number(provinceData?.[`${key}_STATUS`] ?? 0) * offsetScale;
      const series = historyData.map((it) => it?.[key]).map(Number).filter(Number.isFinite);
      items.push({ rawKey, key, name, price: provinceData?.[key], offset, series, up: offset > 0 });
    }
  }
  return { provinceName: provinceCheck?.PROVINCE_NAME || PROVINCES[province] || String(province), areaName, items };
}
// ---------------------------------------------------------------------------
// 调价日历
// ---------------------------------------------------------------------------
const CALENDAR = {
  2026: [[1,12],[1,23],[2,9],[2,23],[3,9],[3,23],[4,7],[4,21],[5,8],[5,22],
         [6,5],[6,19],[7,3],[7,17],[7,31],[8,14],[8,28],[9,11],[9,24],
         [10,14],[10,28],[11,11],[11,25],[12,9],[12,23]],
};
function adjustWindow(now, override) {
  const all = [];
  if (override) {
    const [om, od] = override; let oy = now.getFullYear();
    if (om < now.getMonth() + 1 - 6) oy += 1;
    const od8 = new Date(oy, om - 1, od, 23, 59, 59);
    if (od8 > now) all.push(od8);
  }
  Object.keys(CALENDAR).forEach(y => CALENDAR[y].forEach(([m, d]) => all.push(new Date(Number(y), m - 1, d, 23, 59, 59))));
  const uniq = []; all.forEach(d => { if (!uniq.some(u => Math.abs(u - d) < 4 * 86400000 && u > now && d > now)) uniq.push(d); });
  all.length = 0; uniq.sort((a, b) => a - b).forEach(d => all.push(d));
  const idx = all.findIndex(d => d.getTime() > now.getTime());
  if (idx < 0) return null;
  const next = all[idx];
  const prev = idx > 0 ? all[idx - 1] : new Date(next.getTime() - 14 * 86400000);
  const mins = Math.max(0, Math.floor((next - now) / 60000));
  const days = Math.floor(mins / 1440), hours = Math.floor((mins % 1440) / 60), m = mins % 60;
  return {
    next,
    dateStr: `${pad(next.getMonth() + 1)}.${pad(next.getDate())} 24:00`,
    shortDate: `${next.getMonth() + 1}.${next.getDate()}`,
    countdown: days > 0 ? `${days}天${hours}时` : `${hours}时${m}分`,
    days,
    progress: Math.max(0, Math.min(1, (now - prev) / (next - prev))),
    urgent: mins < 72 * 60,
  };
}

const pad = n => String(n).padStart(2, '0');
// reka.fetch 适配成 Egern ctx.http 形态（get/post + headers.getAll/text/status）
const httpCtx = { http: {
  async get(url, o = {}) { const r = await reka.fetch(url, { method: 'GET', headers: o.headers || {}, timeout: Math.ceil((o.timeout || 15000) / 1000) }); return wrap(r); },
  async post(url, o = {}) { const r = await reka.fetch(url, { method: 'POST', headers: o.headers || {}, json: o.body, timeout: Math.ceil((o.timeout || 15000) / 1000) }); return wrap(r); }
}};
function wrap(r) {
  return { status: r.status, headers: r.headers, text: () => r.text() };
}
export default async function (ctx) {
  const args = ctx.args || {};
  const provinceCode = normalizeProvince(args.province || '33');
  const cityName = args.city || PROVINCES[provinceCode] || '杭州';
  const myFuel = String(args['my-fuel'] || '92');
  const tank = Number(args['tank-l']) || 50;
  const title = args.title || `${cityName}油价`;
  const cacheKey = `gas.reka.v1.${provinceCode}.${cityName}`;
  const now = new Date();
  let win = adjustWindow(now);
  let state = null, error = null;
  try {
    const { current, history } = await loadData(httpCtx, provinceCode);
    const areaIndex = resolveAreaIndex(current, cityName, null);
    const payload = extractItems(current, history, provinceCode, areaIndex, TARGET_FUELS, 1);
    const f = {}; payload.items.forEach(it => { f[it.rawKey] = it; });
    const pick = it => it ? { price: Number(it.price), offset: Number(it.offset) || 0, series: it.series || [] } : null;
    const fuels = { p92: pick(f.GAS_92), p95: pick(f.GAS_95), p98: pick(f.GAS_98 || f.AIPAO98), diesel: pick(f.CHAI_0) };
    if (!Object.values(fuels).some(v => v && Number.isFinite(v.price))) throw new Error('接口未返回油价');
    state = { fuels, updatedAt: Date.now(), region: cityName || payload.provinceName };
    try { await reka.store.setJSON(cacheKey, state); } catch (_) {}
  } catch (e) {
    error = e && e.message ? e.message : String(e);
    try { state = await reka.store.getJSON(cacheKey); } catch (_) {}
  }
  if (!state) return { title, icon: 'fuelpump.fill', tone: 'error', chrome: 'minimal',
    content: `油价获取失败：${error || '未知错误'}`,
    view: { type: 'vstack', spacing: 6, padding: 12, background: 'frost', cornerRadius: 20, border: true, children: [
      { type: 'text', style: 'headline', weight: 'bold', text: title },
      { type: 'text', style: 'body', color: 'bad', text: `获取失败：${error || '未知错误'}，点按重试` }
    ]}};
  let trend = null;
  try {
    const pr = await loadPrediction(httpCtx, provinceCode);
    if (pr && pr.nextMD) win = adjustWindow(now, pr.nextMD) || win;
    if (pr && pr.flat) trend = { label: '预测', text: '搁浅 / 不调整', tone: 'secondary' };
    else if (pr && !pr.none) trend = { label: '预测', up: pr.up, minV: pr.minV, maxV: pr.maxV, text: `${pr.up ? '↑' : '↓'}${pr.minV.toFixed(2)}${pr.maxV !== pr.minV ? '-' + pr.maxV.toFixed(2) : ''}`, tone: pr.up ? 'bad' : 'good' };
  } catch (_) {}
  if (!trend) {
    const offs = Object.values(state.fuels).filter(Boolean).map(v => v.offset).filter(v => v);
    if (offs.length) {
      const up = offs.reduce((a, b) => a + b, 0) >= 0;
      const abs = offs.map(Math.abs), lo = Math.min(...abs).toFixed(2), hi = Math.max(...abs).toFixed(2);
      trend = { label: '上次', text: `${up ? '↑' : '↓'} ${lo === hi ? lo : lo + '-' + hi} 元/升`, tone: up ? 'bad' : 'good' };
    }
  }
  const FUELS = [
    { id: '92', label: '92号', key: 'p92', tone: 'warn' },
    { id: '95', label: '95号', key: 'p95', tone: 'coral' },
    { id: '98', label: '98号', key: 'p98', tone: 'tide' },
    { id: '柴油', label: '柴油', key: 'diesel', tone: 'good' }
  ];
  const cards = FUELS.filter(f => state.fuels[f.key]).map(f => {
    const v = state.fuels[f.key];
    const mine = f.id === myFuel;
    return { type: 'vstack', spacing: 4, padding: { h: 6, v: 10 }, background: 'frost', cornerRadius: 14, border: true,
      children: [
        { type: 'hstack', spacing: 4, align: 'center', children: [
          { type: 'text', style: 'caption', weight: 'bold', color: f.tone, text: `● ${f.label}` },
          ...(mine ? [{ type: 'text', style: 'caption', color: 'secondary', text: '常用' }] : [])
        ]},
        { type: 'text', style: 'headline', weight: 'bold', monospacedDigits: true, text: v.price.toFixed(2) },
        { type: 'text', style: 'caption', color: v.offset > 0 ? 'bad' : v.offset < 0 ? 'good' : 'secondary',
          text: v.offset ? `${v.offset > 0 ? '↑' : '↓'}${Math.abs(v.offset).toFixed(2)}` : '持平' }
      ]};
  });
  const mineFuel = FUELS.find(f => f.id === myFuel) || FUELS[0];
  const mineVal = state.fuels[mineFuel.key];
  let fillText = '', fillDelta = null;
  if (mineVal) {
    fillText = `${mineFuel.label}加满 ${tank}L ¥${(mineVal.price * tank).toFixed(1)}`;
    if (trend && trend.minV != null) {
      const lo = (trend.minV * tank).toFixed(1), hi = (trend.maxV * tank).toFixed(1);
      fillDelta = { text: `下轮预计${trend.up ? '多花' : '省'} ¥${lo === hi ? lo : lo + '-' + hi}`, tone: trend.up ? 'bad' : 'good' };
    } else if (mineVal.offset) {
      fillDelta = { text: `本轮${mineVal.offset > 0 ? '多花' : '少花'} ¥${Math.abs(mineVal.offset * tank).toFixed(1)}`, tone: mineVal.offset > 0 ? 'bad' : 'good' };
    }
  }
  const upd = new Date(state.updatedAt || Date.now());
  const updText = `更新 ${pad(upd.getMonth() + 1)}-${pad(upd.getDate())} ${pad(upd.getHours())}:${pad(upd.getMinutes())}`;
  const contentLines = FUELS.filter(f => state.fuels[f.key]).map(f => `${f.label} ${state.fuels[f.key].price.toFixed(2)}`).join(' · ');
  return {
    title, icon: 'fuelpump.fill', tone: 'accent', chrome: 'minimal',
    content: `${contentLines}${win ? `\n🕐下轮 ${win.shortDate} · ${win.countdown}后` : ''}${trend ? ` 下轮预测 ${trend.text}` : ''}\n💧${fillText}${fillDelta ? ` · ${fillDelta.text}` : ''}${error ? '\n（缓存数据）' : ''}`,
    view: { type: 'vstack', spacing: 10, padding: 14, background: 'frost', cornerRadius: 20, border: true, children: [
      { type: 'hstack', spacing: 8, align: 'center', children: [
        { type: 'icon', symbol: 'fuelpump.fill', size: 16, color: 'warn' },
        { type: 'text', style: 'headline', weight: 'bold', text: title },
        { type: 'spacer' },
        { type: 'text', style: 'caption', color: 'secondary', text: updText + (error ? '（缓存）' : '') }
      ]},
      { type: 'grid', columns: 4, spacing: 8, children: cards },
      { type: 'vstack', spacing: 6, padding: { h: 10, v: 8 }, background: 'frost', cornerRadius: 14, border: true, children: [
        ...(win ? [
          { type: 'hstack', spacing: 6, align: 'center', children: [
            { type: 'icon', symbol: 'clock.fill', size: 12, color: 'bad' },
            { type: 'text', style: 'caption', weight: 'bold', text: `下轮 ${win.shortDate}` },
            { type: 'text', style: 'caption', weight: 'bold', color: 'bad', text: `${win.countdown}后` },
            { type: 'spacer' },
            ...(trend ? [{ type: 'text', style: 'caption', color: 'secondary', text: '下轮预测' },
              { type: 'text', style: 'caption', weight: 'bold', color: trend.tone, text: trend.text }] : [])
          ]},
          { type: 'progress', value: win.progress, height: 5, tone: 'error' }
        ] : [{ type: 'text', style: 'caption', color: 'secondary', text: '调价日历待公布' }]),
        ...(fillText ? [{ type: 'hstack', spacing: 6, align: 'center', children: [
          { type: 'icon', symbol: 'drop.fill', size: 12, color: 'warn' },
          { type: 'text', style: 'caption', text: fillText },
          ...(fillDelta ? [{ type: 'text', style: 'caption', color: 'secondary', text: '·' },
            { type: 'text', style: 'caption', weight: 'bold', color: fillDelta.tone, text: fillDelta.text }] : [])
        ]}] : [])
      ]}
    ]}
  };
}
