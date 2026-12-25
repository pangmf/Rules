// Variables used by Scriptable.
// icon-color: deep-brown; icon-glyph: calendar-alt;
/**
 * 岁时黄历 (Almanac) · Scriptable 小组件
 * 农历/干支/生肖/节气本地计算，宜忌/冲煞/运势远程 openApiData，失败降级。
 * 小/中/大三尺寸，半透明渐变+语义色（宜绿忌红冲煞金节气青），深浅色自适应。
 *
 * 小组件参数（长按小组件 → 编辑 → Parameter）：
 *   astro            星座模式（默认）
 *   week             周次模式
 *   tw=2026-09-01    教学周起始（星座模式显示教学第N周）
 *   classic          纯色背景（默认半透明渐变）
 *   可组合，如：astro tw=2026-09-01
 */
const param = String(args.widgetParameter || '').toLowerCase();
const SHOW_MODE = param.includes('week') ? 'week' : 'astro';
const CLASSIC = param.includes('classic');
const twMatch = param.match(/tw=(\d{4}-\d{2}-\d{2})/);
const TW_START = twMatch ? twMatch[1] : '';
const family = config.widgetFamily || 'medium';
const isSmall = family === 'small';
const isLarge = family === 'large';

const dyn = (l, d) => Color.dynamic(new Color(l), new Color(d));
const C = {
  main: dyn('#1C1C1E', '#FFFFFF'),
  sub: dyn('#3C3C40', '#E8E8ED'),
  muted: dyn('#74747A', '#A6A6AD'),
  gold: dyn('#9A6B12', '#E3B557'),
  yi: dyn('#2E8045', '#32D74B'),
  ji: dyn('#CA3B32', '#FF453A'),
  term: dyn('#628C7B', '#73A491'),
};

const now = new Date(Date.now() + (new Date().getTimezoneOffset() + 480) * 60000);
const [Y, M, D] = [now.getFullYear(), now.getMonth() + 1, now.getDate()];
const WEEK = '日一二三四五六'[now.getDay()];
const P = n => String(n).padStart(2, '0');

let teachingWeekStr = '';
if (SHOW_MODE === 'astro' && TW_START) {
  const t = new Date(TW_START.replace(/-/g, '/'));
  if (!isNaN(t.getTime())) {
    const diff = Math.floor((new Date(Y, M - 1, D) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 86400000);
    teachingWeekStr = diff >= 0 ? `教学第${Math.floor(diff / 7) + 1}周` : '未开学';
  }
}
function weekInfo() {
  const d = new Date(Date.UTC(Y, M - 1, D));
  const dn = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dn);
  const week = Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
  const doy = Math.round((new Date(Y, M - 1, D) - new Date(Y, 0, 0)) / 86400000);
  return `本年第${week}周 · 第${doy}天`;
}

const Lunar = {
  info: [0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x05ac0,0x0ab60,0x096d5,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06b20,0x1a6c4,0x0aae0,0x092e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4,0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0,0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160,0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a2d0,0x0d150,0x0f252,0x0d520],
  termNames: ['小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至'],
  getTerm(y, n) {
    const t = new Date(31556925974.7 * (y - 1900) + [0,21208,42467,63836,85337,107014,128867,150921,173149,195551,218072,240693,263343,285989,308563,331033,353350,375494,397447,419210,440795,462224,483532,504758][n - 1] * 60000 + Date.UTC(1900, 0, 6, 2, 5));
    return t.getUTCDate();
  },
  parse(y, m, d) {
    let offset = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 31)) / 86400000);
    let i, temp = 0;
    for (i = 1900; i < 2101 && offset > 0; i++) {
      temp = 348;
      for (let j = 0x8000; j > 0x8; j >>= 1) temp += (this.info[i - 1900] & j) ? 1 : 0;
      temp += (this.info[i - 1900] & 0xf) ? ((this.info[i - 1900] & 0x10000) ? 30 : 29) : 0;
      offset -= temp;
    }
    if (offset < 0) { offset += temp; i--; }
    const lYear = i, leap = this.info[lYear - 1900] & 0xf;
    let isLeap = false;
    for (i = 1; i < 13 && offset > 0; i++) {
      if (leap > 0 && i === leap + 1 && !isLeap) { --i; isLeap = true; temp = (this.info[lYear - 1900] & 0x10000) ? 30 : 29; }
      else temp = (this.info[lYear - 1900] & (0x10000 >> i)) ? 30 : 29;
      if (isLeap && i === leap + 1) isLeap = false;
      offset -= temp;
    }
    if (offset === 0 && leap > 0 && i === leap + 1) isLeap = !isLeap ? true : (isLeap = false, --i, false);
    if (offset < 0) { offset += temp; i--; }
    const lD = offset + 1;
    const term = d === this.getTerm(y, m * 2 - 1) ? this.termNames[m * 2 - 2] : d === this.getTerm(y, m * 2) ? this.termNames[m * 2 - 1] : '';
    const gz = '甲乙丙丁戊己庚辛壬癸'[(lYear - 4) % 10] + '子丑寅卯辰巳午未申酉戌亥'[(lYear - 4) % 12];
    const ani = '鼠牛虎兔龙蛇马羊猴鸡狗猪'[(lYear - 4) % 12];
    const cnMonth = `${isLeap ? '闰' : ''}${'正二三四五六七八九十冬腊'[i - 1]}月`;
    const cnDay = lD === 10 ? '初十' : lD === 20 ? '二十' : lD === 30 ? '三十' : ['初','十','廿','卅'][Math.floor(lD / 10)] + ['日','一','二','三','四','五','六','七','八','九','十'][lD % 10];
    const astro = '摩羯水瓶双鱼白羊金牛双子巨蟹狮子处女天秤天蝎射手摩羯'.substr(m * 2 - (d < [20,19,21,21,21,22,23,23,23,23,22,22][m - 1] ? 2 : 0), 2) + '座';
    return { gz, ani, cn: `${cnMonth}${cnDay}`, term, astro };
  }
};

const obj = Lunar.parse(Y, M, D);
const shichen = '子丑寅卯辰巳午未申酉戌亥'[Math.floor((now.getHours() + 1) % 24 / 2)] + '时';
const todayMs = new Date(Y, M - 1, D).getTime();
const allTerms = [];
[-1, 0, 1].forEach(o => { for (let i = 1; i <= 24; i++) allTerms.push({ name: Lunar.termNames[i - 1], date: new Date(Y + o, Math.floor((i - 1) / 2), Lunar.getTerm(Y + o, i)) }); });
let upcoming = [];
for (let i = 0; i < allTerms.length; i++) {
  const diff = Math.round((allTerms[i].date - todayMs) / 86400000);
  if (diff >= 0) {
    upcoming = allTerms.slice(diff === 0 ? i + 1 : i, (diff === 0 ? i + 1 : i) + 6).map(t => `${t.name} ${Math.round((t.date - todayMs) / 86400000)}天`);
    break;
  }
}

let api = {};
try {
  const json = await new Request(`https://raw.githubusercontent.com/zqzess/openApiData/main/calendar_new/${Y}/${Y}${P(M)}.json`).loadJSON();
  const pats = [`${Y}-${P(M)}-${P(D)}`, `${Y}-${M}-${D}`, `${Y}/${P(M)}/${P(D)}`, `${Y}/${M}/${D}`, `${Y}${P(M)}${P(D)}`];
  const find = data => {
    if (!data || typeof data !== 'object') return null;
    for (const k in data) {
      const v = data[k];
      if (!v) continue;
      if (pats.some(p => String(k).includes(p))) return v;
      if (typeof v === 'object') {
        const ds = String(v.date || v.day || v.gregorian || v.oDate || '');
        if (pats.some(p => ds.includes(p))) return v;
        if (v.day == D && (v.month == M || (!v.month && !v.year))) return v;
        const r = find(v);
        if (r) return r;
      }
    }
    return null;
  };
  api = find(json) || {};
} catch (e) {}
const get = (...ks) => { for (const k of ks) if (api[k] != null && api[k] !== '') return String(api[k]); return ''; };
const yi = get('yi', 'Yi', 'suit', 'appropriate').replace(/[.。]/g, ' ').replace(/\s+/g, ' ').trim();
const ji = get('ji', 'Ji', 'avoid', 'taboo').replace(/[.。]/g, ' ').replace(/\s+/g, ' ').trim();
let chong = get('chongsha', 'ChongSha', 'chong');
if (!chong || chong === '无') {
  const cycle = (Math.round((Date.UTC(Y, M - 1, D) - Date.UTC(1900, 0, 31)) / 86400000) + 40) % 60;
  chong = `冲${'鼠牛虎兔龙蛇马羊猴鸡狗猪'[(cycle % 12 + 6) % 12]}(${'甲乙丙丁戊己庚辛壬癸'[(cycle + 6) % 10]}${'子丑寅卯辰巳午未申酉戌亥'[(cycle + 6) % 12]})煞${'南东北西'[cycle % 12 % 4]}`;
}
const stars = '⭐'.repeat(parseInt(get('score', 'Score', 'pingfen', 'star')) || 4);
const topText = SHOW_MODE === 'week' ? weekInfo() : obj.astro;
const lunarLine = `${obj.gz}(${obj.ani})年 ${obj.cn} ${shichen}${obj.term ? ` · 今日${obj.term}` : ''}`;

const widget = new ListWidget();
widget.url = 'calshow://';
widget.setPadding(isSmall ? 11 : 12, isSmall ? 11 : 13, isSmall ? 11 : 12, isSmall ? 11 : 13);
if (CLASSIC) {
  widget.backgroundColor = dyn('#F2F2F7', '#000000');
} else {
  const g = new LinearGradient();
  g.colors = [dyn('#FFFFFF', '#1A1C24'), dyn('#EDEFF5', '#0C0D12')];
  g.locations = [0, 1];
  g.startPoint = new Point(0.1, 0);
  g.endPoint = new Point(0.9, 1);
  widget.backgroundGradient = g;
}
const nextHour = new Date(now.getTime() + 3600000);
nextHour.setMinutes(0, 0, 0);
widget.refreshAfterDate = nextHour;

function text(parent, str, size, weight, color, lines) {
  const t = parent.addText(String(str));
  t.font = weight === 'heavy' ? Font.heavySystemFont(size) : weight === 'bold' ? Font.boldSystemFont(size) : Font.mediumSystemFont(size);
  t.textColor = color;
  t.lineLimit = lines || 1;
  t.minimumScaleFactor = 0.7;
  return t;
}
function row(label, content, color, size, lines) {
  const s = widget.addStack();
  s.layoutHorizontally();
  s.centerAlignContent();
  if (isLarge && !CLASSIC) {
    s.backgroundColor = dyn('#FFFFFF66', '#FFFFFF14');
    s.cornerRadius = 12;
    s.setPadding(5, 9, 5, 9);
  }
  const l = text(s, label, size, 'heavy', color);
  l.lineLimit = 1;
  s.addSpacer(6);
  text(s, content, size, 'medium', label === '节气' ? C.term : C.sub, lines || 2);
  widget.addSpacer(isLarge ? 6 : 4);
}

if (isSmall) {
  const head = widget.addStack();
  head.layoutHorizontally();
  head.centerAlignContent();
  text(head, D, 30, 'heavy', C.main);
  head.addSpacer(5);
  const col = head.addStack();
  col.layoutVertically();
  text(col, `${M}月`, 11, 'heavy', C.muted);
  text(col, `周${WEEK}`, 11, 'heavy', C.muted);
  head.addSpacer();
  text(head, topText, 9, 'bold', C.muted);
  widget.addSpacer(5);
  text(widget, lunarLine, 10, 'bold', C.gold);
  widget.addSpacer(4);
  if (yi) { text(widget, `✓ ${yi}`, 10, 'medium', C.sub); widget.addSpacer(4); }
  if (ji) { text(widget, `✗ ${ji}`, 10, 'medium', C.sub); widget.addSpacer(5); }
  text(widget, chong, 9, 'medium', C.muted);
  widget.addSpacer(4);
  text(widget, upcoming[0] || '', 9, 'medium', C.term);
} else {
  const head = widget.addStack();
  head.layoutHorizontally();
  head.centerAlignContent();
  text(head, `${Y}年${M}月${D}日 星期${WEEK}`, isLarge ? 16 : 14, 'heavy', C.main);
  head.addSpacer();
  text(head, [teachingWeekStr, topText].filter(Boolean).join(' · '), isLarge ? 11 : 10, 'bold', C.muted);
  widget.addSpacer(isLarge ? 8 : 5);
  text(widget, lunarLine, isLarge ? 13 : 12, 'bold', C.gold);
  widget.addSpacer(isLarge ? 8 : 5);
  const fz = isLarge ? 13 : 11;
  if (yi) row('宜', yi, C.yi, fz, isLarge ? 3 : 2);
  if (ji) row('忌', ji, C.ji, fz, isLarge ? 3 : 2);
  row('冲煞', `${chong}  |  运势: ${stars}`, C.gold, fz, 1);
  row('节气', (isLarge ? upcoming : upcoming.slice(0, 4)).join('，'), C.term, fz, 2);
  widget.addSpacer();
}

Script.setWidget(widget);
if (!config.runsInWidget) {
  if (isSmall) await widget.presentSmall();
  else if (isLarge) await widget.presentLarge();
  else await widget.presentMedium();
}
Script.complete();
