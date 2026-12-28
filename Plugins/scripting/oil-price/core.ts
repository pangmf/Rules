// oil-price / core.ts
// 数据层: 设置与缓存 (Storage 存 JSON) + 中石化接口 + 汽油价格网预测 + 调价日历
// 移植自 Plugins/egern/widget/Oil_Widget.js, 接口与解析逻辑不变
//
// Cookie: Scripting 的 fetch 没有 credentials 选项 (现有包 sanwang/SGCC_Mod/express 均未用),
// 靠手工 cookie jar: initMainData 的 Set-Cookie 解析后拼 Cookie 头带给 switchProvince /
// initOilPrice, 每步的新 Set-Cookie 按名字覆盖合并 (同 sanwang/unicom.ts 的 mergeCookies)。
// 中石化一次下发多个 Set-Cookie (含 SESSION), headers.get('set-cookie') 可能把它们合成一行,
// 按「, 名字=」切开逐个取 name=value。

import { fetch } from 'scripting'

const BASE = 'https://cx.sinopecsales.com/yjkqiantai'
const QYJ_BASE = 'http://m.qiyoujiage.com'

export const PROVINCES: Record<string, string> = {
  '11': '北京', '12': '天津', '13': '河北', '14': '山西', '41': '河南', '37': '山东', '31': '上海', '32': '江苏', '33': '浙江', '34': '安徽', '35': '福建', '36': '江西', '42': '湖北', '43': '湖南', '44': '广东', '45': '广西', '53': '云南', '52': '贵州', '46': '海南', '50': '重庆', '51': '四川', '65': '新疆', '15': '内蒙古', '21': '辽宁', '22': '吉林', '64': '宁夏', '61': '陕西', '23': '黑龙江', '54': '西藏', '63': '青海', '62': '甘肃',
}
export const PROVINCE_OPTIONS: [string, string][] = Object.entries(PROVINCES)

// 省份代码 -> 汽油价格网 (qiyoujiage.com) 的省份拼音 slug, 用于抓取调价预测
const QYJ_SLUGS: Record<string, string> = {
  '11': 'beijing', '12': 'tianjin', '13': 'hebei', '14': 'shanxi', '41': 'henan', '37': 'shandong',
  '31': 'shanghai', '32': 'jiangsu', '33': 'zhejiang', '34': 'anhui', '35': 'fujian', '36': 'jiangxi',
  '42': 'hubei', '43': 'hunan', '44': 'guangdong', '45': 'guangxi', '53': 'yunnan', '52': 'guizhou',
  '46': 'hainan', '50': 'chongqing', '51': 'sichuan', '65': 'xinjiang', '15': 'neimenggu', '21': 'liaoning',
  '22': 'jilin', '64': 'ningxia', '61': 'shanxi-3', '23': 'heilongjiang', '54': 'xizang', '63': 'qinghai', '62': 'gansu',
}

const NAMES: [string, string][] = [
  ['GAS_92', '92#'], ['GAS_95', '95#'], ['GAS_98', '98#'],
  ['E92', 'E92#'], ['E95', 'E95#'],
  ['AIPAO95', '爱跑95#'], ['AIPAO98', '爱跑98#'],
  ['AIPAOE92', '爱跑E92#'], ['AIPAOE95', '爱跑E95#'], ['AIPAOE98', '爱跑E98#'],
  ['CHAI_0', '0#'], ['CHAI_10', '-10#'], ['CHAI_20', '-20#'], ['CHAI_35', '-35#'],
]
const KEY_MAP: Record<string, string> = {
  CHAI_0: 'CHECHAI_0', CHAI_10: 'CHECHAI_10',
  AIPAO95: 'AIPAO_GAS_95', AIPAO98: 'AIPAO_GAS_98',
  AIPAOE92: 'AIPAO_GAS_E92', AIPAOE95: 'AIPAO_GAS_E95', AIPAOE98: 'AIPAO_GAS_E98',
}
const TARGET_FUELS = ['GAS_92', 'GAS_95', 'GAS_98', 'AIPAO98', 'CHAI_0']

// ────────────────────────────────────────────────────────────
// 燃料与设置
// ────────────────────────────────────────────────────────────
export type FuelId = '92' | '95' | '98' | '柴油'
export type FuelKey = 'p92' | 'p95' | 'p98' | 'diesel'
export type Fuel = { id: FuelId; label: string; key: FuelKey; hex: string }

export const FUELS: Fuel[] = [
  { id: '92', label: '92号', key: 'p92', hex: '#FFB340' },
  { id: '95', label: '95号', key: 'p95', hex: '#FF6B5E' },
  { id: '98', label: '98号', key: 'p98', hex: '#64A8FF' },
  { id: '柴油', label: '柴油', key: 'diesel', hex: '#30D158' },
]

/** 燃料色转 rgba, 给半透明语义填充 / 描边用 */
export function tint(hex: string, a: number): string {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

export type Settings = {
  province: string   // 省份编码, 默认 33 浙江
  city: string       // 城市, 默认 杭州 (在省份的区域列表里按名字匹配)
  myFuel: FuelId     // 常加油号, 默认 92
  tank: number       // 油箱容量 (升), 默认 50
  title: string      // 标题, 空 = 「<城市>油价」
}

export const DEFAULT_SETTINGS: Settings = { province: '33', city: '杭州', myFuel: '92', tank: 50, title: '' }

const AppStorage = Storage as unknown as {
  get<T = unknown>(key: string): T | null
  set(key: string, value: unknown): void
  remove(key: string): void
}

function readJSON<T>(key: string): T | null {
  try {
    const raw = AppStorage.get<string>(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}
const writeJSON = (key: string, v: unknown) => {
  try { AppStorage.set(key, JSON.stringify(v)) } catch { /* 存不下不影响显示 */ }
}

export function normalizeProvince(value: string): string {
  const raw = String(value || '').trim()
  if (!raw) return DEFAULT_SETTINGS.province
  if (PROVINCES[raw]) return raw
  const cleaned = raw.replace(/省|市|自治区|壮族|回族|维吾尔/g, '')
  const found = Object.entries(PROVINCES).find(([, name]) => name === cleaned || name.includes(cleaned) || cleaned.includes(name))
  return found ? found[0] : DEFAULT_SETTINGS.province
}

export function normalizeFuel(value: string | null | undefined): FuelId | null {
  const raw = String(value || '').trim().replace(/号|#/g, '')
  if (raw.includes('柴')) return '柴油'
  return (['92', '95', '98'] as FuelId[]).includes(raw as FuelId) ? (raw as FuelId) : null
}

const SETTINGS_KEY = 'oil-price.settings.v1'

export function getSettings(): Settings {
  const saved = readJSON<Partial<Settings>>(SETTINGS_KEY)
  const s = { ...DEFAULT_SETTINGS, ...(saved ?? {}) }
  return {
    province: normalizeProvince(s.province),
    city: String(s.city || '').trim() || DEFAULT_SETTINGS.city,
    myFuel: normalizeFuel(s.myFuel) ?? DEFAULT_SETTINGS.myFuel,
    tank: Number.isFinite(Number(s.tank)) && Number(s.tank) >= 1 ? Number(s.tank) : DEFAULT_SETTINGS.tank,
    title: String(s.title || '').trim(),
  }
}

export function saveSettings(s: Settings): Settings {
  const next: Settings = {
    province: normalizeProvince(s.province),
    city: String(s.city || '').trim(),
    myFuel: normalizeFuel(s.myFuel) ?? DEFAULT_SETTINGS.myFuel,
    tank: Number.isFinite(Number(s.tank)) && Number(s.tank) >= 1 ? Number(s.tank) : DEFAULT_SETTINGS.tank,
    title: String(s.title || '').trim(),
  }
  writeJSON(SETTINGS_KEY, next)
  return next
}

// ────────────────────────────────────────────────────────────
// 数据模型与缓存
// ────────────────────────────────────────────────────────────
export type FuelPrice = { price: number; offset: number; series: number[] }
export type Prediction = {
  kind: 'updown' | 'flat' | 'none'
  up?: boolean
  minV?: number
  maxV?: number
  nextMD?: [number, number]   // 汽油价格网报的下次调价月/日, 用来校正调价日历
}
export type OilData = {
  fuels: Record<FuelKey, FuelPrice | null>
  pred: Prediction | null
  updatedAt: number
  region: string
}

const cacheKey = (s: Settings) => `oil-price.cache.v1.${s.province}.${s.city || DEFAULT_SETTINGS.city}`

/** 上次成功的油价 (同步读, App 预览先画它再刷新; 请求失败时小组件也显示它) */
export function cachedData(s: Settings): OilData | null {
  const data = readJSON<OilData>(cacheKey(s))
  return data && data.fuels && Object.values(data.fuels).some(v => v && Number.isFinite(v.price)) ? data : null
}

// ────────────────────────────────────────────────────────────
// 中石化接口: initMainData -> switchProvince (带 Cookie) -> initOilPrice
// ────────────────────────────────────────────────────────────
const COMMON_HEADERS: Record<string, string> = {
  Accept: 'application/json, text/plain, */*',
  'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  Referer: `${BASE}/index.html`,
  Origin: 'https://cx.sinopecsales.com',
}

type Jar = Map<string, string>

/** 把一串 Set-Cookie (可能被合成一行) 按名字合并进 jar */
function mergeSetCookie(jar: Jar, raw: string | null | undefined) {
  if (!raw) return
  for (const line of String(raw).split(/,\s*(?=[^;,=\s]+=)/)) {
    const pair = line.split(';')[0]
    const i = pair.indexOf('=')
    if (i > 0) jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim())
  }
}

function collectCookies(jar: Jar, headers: any) {
  try {
    const all = headers?.getAll?.('set-cookie')
    if (all) for (const v of Array.isArray(all) ? all : [all]) mergeSetCookie(jar, v)
  } catch { /* 没有 getAll 就走 get */ }
  // get 也始终合并: 后续响应可能下发新 SESSION 覆盖旧值 (重复合并同值无害)
  try { mergeSetCookie(jar, headers?.get?.('set-cookie')) } catch { /* 忽略 */ }
}

const cookieHeader = (jar: Jar) => [...jar].map(([k, v]) => `${k}=${v}`).join('; ')

async function readJSONResponse(resp: any): Promise<any> {
  const textBody = await resp.text()
  try {
    return JSON.parse(textBody)
  } catch {
    throw new Error(`接口异常 HTTP ${resp.status || ''}`.trim())
  }
}

async function loadData(province: string): Promise<{ current: any; history: any }> {
  const jar: Jar = new Map()
  const initResp: any = await fetch(`${BASE}/data/initMainData`, { headers: COMMON_HEADERS, timeout: 15 } as any)
  const initJSON = await readJSONResponse(initResp)
  collectCookies(jar, initResp.headers)
  let current = initJSON

  const headers: Record<string, string> = { ...COMMON_HEADERS, 'Content-Type': 'application/json;charset=UTF-8' }
  if (jar.size) headers.Cookie = cookieHeader(jar)
  const resp: any = await fetch(`${BASE}/data/switchProvince`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ provinceId: String(province) }),
    timeout: 15,
  } as any)
  const switched = await readJSONResponse(resp)
  collectCookies(jar, resp.headers)
  if (switched?.data?.provinceCheck || switched?.data?.area?.length) current = switched

  const histResp: any = await fetch(`${BASE}/data/initOilPrice`, {
    headers: jar.size ? { ...COMMON_HEADERS, Cookie: cookieHeader(jar) } : COMMON_HEADERS,
    timeout: 15,
  } as any)
  const history = await readJSONResponse(histResp)
  return { current, history }
}

// 从汽油价格网 (qiyoujiage.com) 按省份抓取「下轮调价预测」涨跌幅
async function loadPrediction(provinceCode: string): Promise<Prediction | null> {
  const slug = QYJ_SLUGS[provinceCode]
  if (!slug) return null
  const resp: any = await fetch(`${QYJ_BASE}/${slug}.shtml`, {
    headers: {
      Accept: 'text/html,application/xhtml+xml,*/*',
      'User-Agent': COMMON_HEADERS['User-Agent'],
    },
    timeout: 10,
  } as any)
  const html = await resp.text()
  const dm = html.match(/下次油价(\d{1,2})月(\d{1,2})日24时调整/)
  const nextMD: [number, number] | undefined = dm ? [Number(dm[1]), Number(dm[2])] : undefined
  // 1. 搁浅或不作调整
  if (/预计(?:油价)?(?:搁浅|不作?调整|停滞)/.test(html)) {
    return { kind: 'flat', nextMD }
  }
  // 2. 主格式:「目前预计上调油价780元/吨(0.59元/升-0.70元/升)」或单值「(0.59元/升)」
  let m = html.match(/预计(上调|下调|上涨|下跌)(?:油价)?[\d.]+元\/吨\((\d+(?:\.\d+)?)元\/升(?:[-~至](\d+(?:\.\d+)?)元\/升)?\)/)
  // 3. 兜底格式:「油价上涨0.32元/升-0.38元/升」或单值「0.32元/升」
  if (!m) m = html.match(/(上涨|上调|下调|下跌)(?:油价)?(\d+(?:\.\d+)?)元\/升(?:[-~至](\d+(?:\.\d+)?)元\/升)?/)
  if (!m) return nextMD ? { kind: 'none', nextMD } : null
  const up = m[1] === '上调' || m[1] === '上涨'
  const minV = parseFloat(m[2])
  const maxV = m[3] ? parseFloat(m[3]) : minV
  if (!Number.isFinite(minV)) return null
  return { kind: 'updown', up, minV, maxV, nextMD }
}

function resolveAreaIndex(current: any, cityName: string): number {
  const area = (current.data || current).area || []
  if (!area.length || !cityName) return 0
  const target = String(cityName).trim()
  const idx = area.findIndex((a: any) => {
    const name = a?.areaCheck?.AREA_NAME || a?.areaCheck?.CITY_NAME || a?.areaCheck?.PROVINCE_NAME || a?.areaName || ''
    return name && (name.includes(target) || target.includes(name))
  })
  return idx >= 0 ? idx : 0
}

function extractItems(current: any, history: any, province: string, areaIndex: number) {
  let { provinceCheck, provinceData, area } = current.data || current
  area = area || []
  let areaName = ''
  if (area.length) {
    const idx = Math.max(0, Math.min(area.length - 1, areaIndex))
    provinceCheck = area[idx].areaCheck
    provinceData = area[idx].areaData
    areaName = area[idx]?.areaCheck?.AREA_NAME || area[idx]?.areaCheck?.CITY_NAME || area[idx]?.areaName || ''
  }
  const historyData = (((history.data || {}).area || []).length
    ? history.data.area[Math.max(0, Math.min(history.data.area.length - 1, areaIndex))].areaData
    : (history.data || {}).provinceData || []
  ).slice().reverse()
  const items: { rawKey: string; price: any; offset: number; series: number[] }[] = []
  for (const [rawKey] of NAMES) {
    if (!TARGET_FUELS.includes(rawKey)) continue
    if (provinceCheck?.[rawKey] === 'Y') {
      const key = KEY_MAP[rawKey] || rawKey
      const offset = Number(provinceData?.[`${key}_STATUS`] ?? 0)
      const series = historyData.map((it: any) => it?.[key]).map(Number).filter(Number.isFinite)
      items.push({ rawKey, price: provinceData?.[key], offset, series })
    }
  }
  return { provinceName: provinceCheck?.PROVINCE_NAME || PROVINCES[province] || String(province), areaName, items }
}

/** 联网取一份新油价 (含预测, 预测失败不影响油价); 失败抛错, 调用方降级到缓存 */
export async function fetchOilData(s: Settings): Promise<OilData> {
  const cityName = s.city || PROVINCES[s.province] || DEFAULT_SETTINGS.city
  const { current, history } = await loadData(s.province)
  const areaIndex = resolveAreaIndex(current, cityName)
  const payload = extractItems(current, history, s.province, areaIndex)
  const byRaw: Record<string, { price: any; offset: number; series: number[] }> = {}
  payload.items.forEach(it => { byRaw[it.rawKey] = it })
  const pick = (it?: { price: any; offset: number; series: number[] }): FuelPrice | null =>
    it && Number.isFinite(Number(it.price)) ? { price: Number(it.price), offset: Number(it.offset) || 0, series: it.series || [] } : null
  const fuels: Record<FuelKey, FuelPrice | null> = {
    p92: pick(byRaw.GAS_92),
    p95: pick(byRaw.GAS_95),
    p98: pick(byRaw.GAS_98 || byRaw.AIPAO98),
    diesel: pick(byRaw.CHAI_0),
  }
  if (!Object.values(fuels).some(v => v && Number.isFinite(v.price))) throw new Error('接口未返回油价')
  const pred = await loadPrediction(s.province).catch(() => null)
  const data: OilData = { fuels, pred, updatedAt: Date.now(), region: cityName || payload.provinceName }
  writeJSON(cacheKey(s), data)
  return data
}

/** 取油价: 成功用新的, 失败用上次缓存 (error 记下原因, 界面标「缓存」) */
export async function loadOil(s: Settings): Promise<{ data: OilData | null; error: string | null }> {
  try {
    return { data: await fetchOilData(s), error: null }
  } catch (e) {
    return { data: cachedData(s), error: e instanceof Error ? e.message : String(e) }
  }
}

// ────────────────────────────────────────────────────────────
// 调价日历 (2026; 之后自动显示「待公布」, 跨年不崩)
// ────────────────────────────────────────────────────────────
const CALENDAR: Record<number, [number, number][]> = {
  2026: [[1, 12], [1, 23], [2, 9], [2, 23], [3, 9], [3, 23], [4, 7], [4, 21], [5, 8], [5, 22],
    [6, 5], [6, 19], [7, 3], [7, 17], [7, 31], [8, 14], [8, 28], [9, 11], [9, 24],
    [10, 14], [10, 28], [11, 11], [11, 25], [12, 9], [12, 23]],
}

const pad = (n: number) => String(n).padStart(2, '0')

export type AdjustWindow = {
  next: Date
  dateStr: string
  shortDate: string
  countdown: string
  days: number
  progress: number   // 上次调价 -> 下次调价, 0-1
  urgent: boolean    // 3 天内调价
}

export function adjustWindow(now: Date, override?: [number, number]): AdjustWindow | null {
  const all: Date[] = []
  if (override) {
    const [om, od] = override
    let oy = now.getFullYear()
    if (om < now.getMonth() + 1 - 6) oy += 1
    const od8 = new Date(oy, om - 1, od, 23, 59, 59)
    if (od8 > now) all.push(od8)
  }
  Object.keys(CALENDAR).forEach(y => CALENDAR[Number(y)].forEach(([m, d]) => all.push(new Date(Number(y), m - 1, d, 23, 59, 59))))
  const uniq: Date[] = []
  all.forEach(d => { if (!uniq.some(u => Math.abs(u.getTime() - d.getTime()) < 4 * 86400000 && u > now && d > now)) uniq.push(d) })
  uniq.sort((a, b) => a.getTime() - b.getTime())
  const idx = uniq.findIndex(d => d.getTime() > now.getTime())
  if (idx < 0) return null
  const next = uniq[idx]
  const prev = idx > 0 ? uniq[idx - 1] : new Date(next.getTime() - 14 * 86400000)
  const mins = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 60000))
  const days = Math.floor(mins / 1440)
  const hours = Math.floor((mins % 1440) / 60)
  const m = mins % 60
  return {
    next,
    dateStr: `${pad(next.getMonth() + 1)}.${pad(next.getDate())} 24:00`,
    shortDate: `${next.getMonth() + 1}.${next.getDate()}`,
    countdown: days > 0 ? `${days}天${hours}时` : `${hours}时${m}分`,
    days,
    progress: Math.max(0, Math.min(1, (now.getTime() - prev.getTime()) / (next.getTime() - prev.getTime()))),
    urgent: mins < 72 * 60,
  }
}

// ────────────────────────────────────────────────────────────
// 视图模型: 设置 + 数据 -> 界面要的全部派生量
// ────────────────────────────────────────────────────────────
export type Trend = { label: '预测' | '上次'; text: string; tone: 'up' | 'down' | 'flat' }

export type OilView = {
  settings: Settings
  data: OilData | null
  error: string | null
  win: AdjustWindow | null
  trend: Trend | null
  my: Fuel
  tank: number
  title: string
  refreshMinutes: number   // 临近调价 30 分钟, 平时 3 小时
}

export function buildView(settings: Settings, data: OilData | null, error: string | null, now = new Date()): OilView {
  const cityName = settings.city || PROVINCES[settings.province] || DEFAULT_SETTINGS.city
  let win = adjustWindow(now)
  let trend: Trend | null = null
  if (data) {
    // 涨跌幅: 有下轮预测用预测, 否则用上次调整
    const offs = Object.values(data.fuels).filter(Boolean).map(v => (v as FuelPrice).offset).filter(v => v)
    if (offs.length) {
      const up = offs.reduce((a, b) => a + b, 0) >= 0
      const abs = offs.map(Math.abs)
      const lo = Math.min(...abs).toFixed(2)
      const hi = Math.max(...abs).toFixed(2)
      trend = { label: '上次', text: `${up ? '↑' : '↓'} ${lo === hi ? lo : `${lo}-${hi}`} 元/升`, tone: up ? 'up' : 'down' }
    }
    const pr = data.pred
    if (pr?.nextMD) win = adjustWindow(now, pr.nextMD) || win
    if (pr?.kind === 'flat') {
      trend = { label: '预测', text: '搁浅 / 不调整', tone: 'flat' }
    } else if (pr?.kind === 'updown' && pr.minV !== undefined && pr.maxV !== undefined) {
      const r = pr.minV === pr.maxV ? pr.minV.toFixed(2) : `${pr.minV.toFixed(2)}-${pr.maxV.toFixed(2)}`
      trend = { label: '预测', text: `${pr.up ? '↑' : '↓'} ${r} 元/升`, tone: pr.up ? 'up' : 'down' }
    }
  }
  const my = FUELS.find(x => x.id === settings.myFuel) ?? FUELS[0]
  return {
    settings,
    data,
    error,
    win,
    trend,
    my,
    tank: settings.tank,
    title: settings.title || `${cityName}油价`,
    refreshMinutes: win?.urgent ? 30 : 180,
  }
}

/** 常加油号加满一箱多少钱, 本轮调价让一箱多花 / 少花多少 */
export function tankInfo(view: OilView): { full: number; diff: number } | null {
  const f = view.data?.fuels[view.my.key]
  if (!f || !Number.isFinite(f.price)) return null
  return { full: f.price * view.tank, diff: (f.offset || 0) * view.tank }
}

export function fmtTs(ts: number): string {
  const d = new Date(ts)
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
