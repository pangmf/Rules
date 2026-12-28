// almanac / core.ts
// 岁时黄历逻辑: 由 Egern 小组件 Plugins/egern/widget/Almanac.js 移植
// 农历引擎本地计算 (干支/生肖/农历日期/二十四节气/星座/时辰),
// 宜忌/冲煞/运势取 openApiData, 失败时冲煞本地降级、宜忌留空

import { fetch } from 'scripting'

// DOM 的 Storage 类型与 Scripting 全局 Storage 冲突, 手动 cast (同 sanwang)
const AppStorage = Storage as unknown as {
  get<T = unknown>(key: string): T | null
  set(key: string, value: unknown): void
}

// ────────────────────────────────────────────────────────────
// 设置: 顶部角标模式 + 教学周, 存 Storage, 改完调 Widget.reloadAll
// ────────────────────────────────────────────────────────────
export type Mode = 'astro' | 'week'

export type Settings = {
  mode: Mode               // astro 星座 / week 周次
  showTeachingWeek: boolean
  teachingWeekStart: string // 开学日期 YYYY-MM-DD, 空为未设置
}

const SETTINGS_KEY = 'almanac.settings'
export const DEFAULT_SETTINGS: Settings = { mode: 'astro', showTeachingWeek: true, teachingWeekStart: '' }

export function getSettings(): Settings {
  try {
    const raw = AppStorage.get<string>(SETTINGS_KEY)
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch (_) {}
  return { ...DEFAULT_SETTINGS }
}

export function setSettings(s: Settings) {
  AppStorage.set(SETTINGS_KEY, JSON.stringify(s))
}

// ────────────────────────────────────────────────────────────
// 农历引擎 (原版 info 表 / 节气公式逐字移植, 1900-2100)
// ────────────────────────────────────────────────────────────
const LUNAR_INFO = [0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x05ac0,0x0ab60,0x096d5,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06b20,0x1a6c4,0x0aae0,0x092e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4,0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0,0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160,0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a2d0,0x0d150,0x0f252,0x0d520]
const TERM_NAMES = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至']

/** 第 n 个节气 (1-24) 在 y 年的日期 (日) */
function getTerm(y: number, n: number): number {
  const t = new Date(
    31556925974.7 * (y - 1900) +
    [0, 21208, 42467, 63836, 85337, 107014, 128867, 150921, 173149, 195551, 218072, 240693, 263343, 285989, 308563, 331033, 353350, 375494, 397447, 419210, 440795, 462224, 483532, 504758][n - 1] * 60000 +
    Date.UTC(1900, 0, 6, 2, 5),
  )
  return t.getUTCDate()
}

type LunarDay = { gz: string; ani: string; cn: string; term: string; astro: string }

function parseLunar(y: number, m: number, d: number): LunarDay {
  let offset = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 31)) / 86400000)
  let i = 1900, temp = 0
  for (; i < 2101 && offset > 0; i++) {
    temp = 348
    for (let j = 0x8000; j > 0x8; j >>= 1) temp += (LUNAR_INFO[i - 1900] & j) ? 1 : 0
    temp += (LUNAR_INFO[i - 1900] & 0xf) ? ((LUNAR_INFO[i - 1900] & 0x10000) ? 30 : 29) : 0
    offset -= temp
  }
  if (offset < 0) { offset += temp; i-- }
  const lYear = i, leap = LUNAR_INFO[lYear - 1900] & 0xf
  let isLeap = false
  for (i = 1; i < 13 && offset > 0; i++) {
    if (leap > 0 && i === leap + 1 && !isLeap) {
      --i; isLeap = true; temp = (LUNAR_INFO[lYear - 1900] & 0x10000) ? 30 : 29
    } else temp = (LUNAR_INFO[lYear - 1900] & (0x10000 >> i)) ? 30 : 29
    if (isLeap && i === leap + 1) isLeap = false
    offset -= temp
  }
  if (offset === 0 && leap > 0 && i === leap + 1) isLeap = !isLeap ? true : (isLeap = false, --i, false)
  if (offset < 0) { offset += temp; i-- }
  const lD = offset + 1
  const term1 = getTerm(y, m * 2 - 1)
  const term2 = getTerm(y, m * 2)
  const term = d === term1 ? TERM_NAMES[m * 2 - 2] : d === term2 ? TERM_NAMES[m * 2 - 1] : ''
  const gz = '甲乙丙丁戊己庚辛壬癸'[(lYear - 4) % 10] + '子丑寅卯辰巳午未申酉戌亥'[(lYear - 4) % 12]
  const ani = '鼠牛虎兔龙蛇马羊猴鸡狗猪'[(lYear - 4) % 12]
  const cnMonth = `${isLeap ? '闰' : ''}${'正二三四五六七八九十冬腊'[i - 1]}月`
  const cnDay = lD === 10 ? '初十' : lD === 20 ? '二十' : lD === 30 ? '三十'
    : ['初', '十', '廿', '卅'][Math.floor(lD / 10)] + ['日', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'][lD % 10]
  const astro = '摩羯水瓶双鱼白羊金牛双子巨蟹狮子处女天秤天蝎射手摩羯'
    .substr(m * 2 - (d < [20, 19, 21, 21, 21, 22, 23, 23, 23, 23, 22, 22][m - 1] ? 2 : 0), 2) + '座'
  return { gz, ani, cn: `${cnMonth}${cnDay}`, term, astro }
}

// ────────────────────────────────────────────────────────────
// 组装一天的数据
// ────────────────────────────────────────────────────────────
export type AlmanacData = {
  year: number; month: number; day: number; weekday: string
  dateLine: string      // 2026年12月28日 星期一
  lunarLine: string     // 丙午(马)年 冬月十九 酉时 · 今日冬至
  mode: Mode
  topIcon: string       // sparkles / list.number
  topText: string       // 摩羯座 / 本年第52周 · 第362天
  topTextShort: string  // 摩羯座 / 第52周 (小/中号角标, 防右上角挤压截断)
  teachingWeek: string  // 教学第3周 / 未开学 / '' (仅周次模式显示, 星座模式不显示)
  teachingWeekShort: string // 教学3周 / 未开学 / ''
  weekNo: number        // 本年第几周 (大号底栏)
  dayOfYear: number     // 本年第几天
  yearDays: number      // 本年总天数
  yi: string
  ji: string
  chongsha: string
  stars: string         // ⭐⭐⭐⭐
  upcomingTerms: string[]      // 中号 4 个: 冬至 3天
  upcomingTermsLarge: string[] // 大号 6 个
  fetched: boolean      // 宜忌是否来自远程 (false 为降级)
}

const pad = (n: number) => String(n).padStart(2, '0')

/** 北京时间的现在 (原版行为: 不随设备时区) */
function beijingNow(): Date {
  return new Date(Date.now() + (new Date().getTimezoneOffset() + 480) * 60000)
}

function teachingWeekText(s: Settings, y: number, m: number, d: number): string {
  // 本地修正，同步保留: 教学周仅周次模式显示, 星座模式角标只显示星座
  if (s.mode !== 'week' || !s.showTeachingWeek || !s.teachingWeekStart.trim()) return ''
  const tStart = new Date(s.teachingWeekStart.trim().replace(/-/g, '/'))
  if (isNaN(tStart.getTime())) return ''
  const diffDays = Math.floor(
    (new Date(y, m - 1, d).getTime() - new Date(tStart.getFullYear(), tStart.getMonth(), tStart.getDate()).getTime()) / 86400000,
  )
  return diffDays >= 0 ? `教学第${Math.floor(diffDays / 7) + 1}周` : '未开学'
}

function teachingWeekShortText(s: Settings, y: number, m: number, d: number): string {
  const full = teachingWeekText(s, y, m, d)
  return full.replace(/^教学第(\d+)周$/, '教学$1周')
}

function weekParts(now: Date): { weekNo: number; dayOfYear: number; yearDays: number } {
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const weekNo = Math.ceil((d.getTime() - yearStart.getTime()) / 86400000 / 7 + 1)
  const dayOfYear = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000)
  const yearDays = Math.round((new Date(now.getFullYear() + 1, 0, 0).getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000)
  return { weekNo, dayOfYear, yearDays }
}

/** 本地降级冲煞 (原版公式) */
function localChongsha(y: number, m: number, d: number): string {
  const cycle = (Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 31)) / 86400000) + 40) % 60
  return `冲${'鼠牛虎兔龙蛇马羊猴鸡狗猪'[(cycle % 12 + 6) % 12]}(${'甲乙丙丁戊己庚辛壬癸'[(cycle + 6) % 10]}${'子丑寅卯辰巳午未申酉戌亥'[(cycle + 6) % 12]})煞${'南东北西'[cycle % 12 % 4]}`
}

/** 纯本地数据: 宜忌为空、冲煞降级、运势默认 4 星; 预览先行与远程失败时用 */
export function localAlmanac(s: Settings): AlmanacData {
  const now = beijingNow()
  const [Y, M, D] = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  const weekday = '日一二三四五六'[now.getDay()]
  const obj = parseLunar(Y, M, D)
  const shichen = '子丑寅卯辰巳午未申酉戌亥'[Math.floor(((now.getHours() + 1) % 24) / 2)] + '时'
  const wp = weekParts(now)

  const todayMs = new Date(Y, M - 1, D).getTime()
  const allTerms: { name: string; date: Date }[] = []
  for (const offset of [-1, 0, 1]) {
    for (let i = 1; i <= 24; i++) {
      allTerms.push({ name: TERM_NAMES[i - 1], date: new Date(Y + offset, Math.floor((i - 1) / 2), getTerm(Y + offset, i)) })
    }
  }
  let upcomingTerms: string[] = [], upcomingTermsLarge: string[] = []
  for (let i = 0; i < allTerms.length; i++) {
    const diff = Math.round((allTerms[i].date.getTime() - todayMs) / 86400000)
    if (diff >= 0) {
      const startIdx = diff === 0 ? i + 1 : i
      const mapFn = (t: { name: string; date: Date }) => `${t.name} ${Math.round((t.date.getTime() - todayMs) / 86400000)}天`
      upcomingTerms = allTerms.slice(startIdx, startIdx + 4).map(mapFn)
      upcomingTermsLarge = allTerms.slice(startIdx, startIdx + 6).map(mapFn)
      break
    }
  }

  return {
    year: Y, month: M, day: D, weekday,
    dateLine: `${Y}年${M}月${D}日 星期${weekday}`,
    lunarLine: `${obj.gz}(${obj.ani})年 ${obj.cn} ${shichen}${obj.term ? ` · 今日${obj.term}` : ''}`,
    mode: s.mode,
    topIcon: s.mode === 'week' ? 'list.number' : 'sparkles',
    topText: s.mode === 'week' ? `本年第${wp.weekNo}周 · 第${wp.dayOfYear}天` : obj.astro,
    topTextShort: s.mode === 'week' ? `第${wp.weekNo}周` : obj.astro,
    teachingWeek: teachingWeekText(s, Y, M, D),
    teachingWeekShort: teachingWeekShortText(s, Y, M, D),
    weekNo: wp.weekNo, dayOfYear: wp.dayOfYear, yearDays: wp.yearDays,
    yi: '', ji: '',
    chongsha: localChongsha(Y, M, D),
    stars: '⭐'.repeat(4),
    upcomingTerms, upcomingTermsLarge,
    fetched: false,
  }
}

/** 完整数据: 本地 + openApiData 宜忌/冲煞/运势, 远程失败保持本地降级 */
export async function loadAlmanac(s: Settings): Promise<AlmanacData> {
  const base = localAlmanac(s)
  const { year: Y, month: M, day: D } = base
  let apiData: Record<string, unknown> = {}
  try {
    const url = `https://raw.githubusercontent.com/zqzess/openApiData/main/calendar_new/${Y}/${Y}${pad(M)}.json`
    const resp = await Promise.race([
      fetch(url),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 10000)),
    ])
    const json = JSON.parse(await resp.text())
    const patterns = [`${Y}-${pad(M)}-${pad(D)}`, `${Y}-${M}-${D}`, `${Y}/${pad(M)}/${pad(D)}`, `${Y}/${M}/${D}`, `${Y}${pad(M)}${pad(D)}`]
    const findDateData = (data: any): any => {
      if (!data || typeof data !== 'object') return null
      for (const key in data) {
        const val = data[key]
        if (!val) continue
        if (patterns.some(p => String(key).includes(p))) return val
        if (typeof val === 'object') {
          const dStr = String(val.date || val.day || val.gregorian || val.oDate || '')
          if (patterns.some(p => dStr.includes(p))) return val
          if (val.day == D && (val.month == M || (!val.month && !val.year))) return val
          const res = findDateData(val)
          if (res) return res
        }
      }
      return null
    }
    apiData = findDateData(json) || {}
  } catch (_) {
    return base
  }
  const getVal = (...keys: string[]): string => {
    for (const k of keys) if (apiData[k] != null && apiData[k] !== '') return String(apiData[k])
    return ''
  }
  const chongsha = getVal('chongsha', 'ChongSha', 'chong')
  return {
    ...base,
    yi: getVal('yi', 'Yi', 'suit', 'appropriate').replace(/[.。]/g, ' ').trim(),
    ji: getVal('ji', 'Ji', 'avoid', 'taboo').replace(/[.。]/g, ' ').trim(),
    chongsha: chongsha && chongsha !== '无' ? chongsha : base.chongsha,
    // 本地修正，同步保留: 星星数钳制 0-5 (上游异常值曾可撑爆大号运势卡), 无值默认 4
    stars: '⭐'.repeat((() => { const n = parseInt(getVal('score', 'Score', 'pingfen', 'star')); return isNaN(n) ? 4 : Math.max(0, Math.min(5, n)) })()),
    fetched: true,
  }
}

/** 按显示宽度折行 (汉字宽 2), 中/大号宜忌行用。
 * 本地修正，同步保留: 按词条切分 (空格/，分隔, 分隔符保留在行内), 不再按单字切
 * (原算法会把「雨水」拆到两行); 单个词条本身超宽时才按字兜底硬切。 */
export function splitTextToLines(str: string, maxW: number): string[] {
  if (!str) return []
  const width = (s: string) => [...s].reduce((sum, c) => sum + (c.charCodeAt(0) > 255 ? 2 : 1.1), 0)
  // 词条切分: 含 ， 时按 ， 切 (节气项「雨水 48天」内部空格不拆);
  // 否则按空格切 (宜忌词条)。分隔符附在词条尾, 拼回即原文
  const tokens = (/[，,]/.test(str)
    ? str.match(/[^，,]+[，,]?/gu)
    : str.match(/[^\s]+\s*|\s+/gu)) || []
  const lines: string[] = []
  let line = '', w = 0
  const push = () => {
    const t = line.replace(/^[，\s]+|[，\s]+$/g, '')
    if (t) lines.push(t)
    line = ''; w = 0
  }
  for (const token of tokens) {
    const tw = width(token)
    if (tw > maxW) {
      // 超宽单词条兜底: 先收当前行, 再按字硬切该词条
      if (line) push()
      let chunk = '', cw = 0
      for (const ch of token) {
        const chw = width(ch)
        if (cw + chw > maxW && chunk) { lines.push(chunk.replace(/^[，\s]+|[，\s]+$/g, '')); chunk = ch; cw = chw }
        else { chunk += ch; cw += chw }
      }
      line = chunk; w = cw
    } else if (w + tw > maxW) {
      push()
      line = token; w = tw
    } else {
      line += token; w += tw
    }
  }
  if (line) push()
  return lines
}
