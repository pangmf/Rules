// 岁时黄历 · Reka 原生面板（reka/1）
// 由 Egern 小组件 Almanac.js 转换：农历引擎/宜忌冲煞/节气逻辑不变，
// 界面改 Reka Home 面板 view 节点，背景用系统 frost/well 半透明材质（液态玻璃）。
const Lunar = {
  info: [0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x05ac0,0x0ab60,0x096d5,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06b20,0x1a6c4,0x0aae0,0x092e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4,0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0,0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160,0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a2d0,0x0d150,0x0f252,0x0d520],
  termNames: ['小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至'],
  getTerm(y, n) {
    const t = new Date((31556925974.7 * (y - 1900)) + [0,21208,42467,63836,85337,107014,128867,150921,173149,195551,218072,240693,263343,285989,308563,331033,353350,375494,397447,419210,440795,462224,483532,504758][n - 1] * 60000 + Date.UTC(1900, 0, 6, 2, 5));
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
      if (leap > 0 && i === leap + 1 && !isLeap) {
        --i; isLeap = true; temp = (this.info[lYear - 1900] & 0x10000) ? 30 : 29;
      } else temp = (this.info[lYear - 1900] & (0x10000 >> i)) ? 30 : 29;
      if (isLeap && i === leap + 1) isLeap = false;
      offset -= temp;
    }
    if (offset === 0 && leap > 0 && i === leap + 1) isLeap = !isLeap ? true : (isLeap = false, --i, false);
    if (offset < 0) { offset += temp; i--; }
    const lD = offset + 1;
    const term1 = this.getTerm(y, m * 2 - 1);
    const term2 = this.getTerm(y, m * 2);
    const term = d === term1 ? this.termNames[m * 2 - 2] : d === term2 ? this.termNames[m * 2 - 1] : '';
    const gz = '甲乙丙丁戊己庚辛壬癸'[(lYear - 4) % 10] + '子丑寅卯辰巳午未申酉戌亥'[(lYear - 4) % 12];
    const ani = '鼠牛虎兔龙蛇马羊猴鸡狗猪'[(lYear - 4) % 12];
    const cnMonth = `${isLeap ? '闰' : ''}${'正二三四五六七八九十冬腊'[i - 1]}月`;
    const cnDay = lD === 10 ? '初十' : lD === 20 ? '二十' : lD === 30 ? '三十' : ['初','十','廿','卅'][Math.floor(lD / 10)] + ['日','一','二','三','四','五','六','七','八','九','十'][lD % 10];
    const astro = '摩羯水瓶双鱼白羊金牛双子巨蟹狮子处女天秤天蝎射手摩羯'.substr(m * 2 - (d < [20,19,21,21,21,22,23,23,23,23,22,22][m - 1] ? 2 : 0), 2) + '座';
    return { gz, ani, cn: `${cnMonth}${cnDay}`, term, astro };
  }
};
const P = n => String(n).padStart(2, '0');
function weekInfo(now) {
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((d.getTime() - yearStart.getTime()) / 86400000 / 7 + 1);
  const dayOfYear = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(now.getFullYear(), 0, 0)) / 86400000);
  return `本年第${weekNo}周 · 第${dayOfYear}天`;
}
export default async function (ctx) {
  const args = ctx.args || {};
  const mode = args['astro-or-week'] === 'week' ? 'week' : 'astro';
  const tzOffset = new Date().getTimezoneOffset();
  const now = new Date(Date.now() + (tzOffset + 480) * 60000);
  const [Y, M, D] = [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  const WEEK = '日一二三四五六'[now.getDay()];
  const obj = Lunar.parse(Y, M, D);
  const shichen = '子丑寅卯辰巳午未申酉戌亥'[Math.floor((now.getHours() + 1) % 24 / 2)] + '时';
  const todayMs = new Date(Y, M - 1, D).getTime();
  const terms = [];
  [-1, 0, 1].forEach(o => { for (let i = 1; i <= 24; i++) terms.push({ name: Lunar.termNames[i - 1], date: new Date(Y + o, Math.floor((i - 1) / 2), Lunar.getTerm(Y + o, i)) }); });
  let upcoming = [];
  for (let i = 0; i < terms.length; i++) {
    const diff = Math.round((terms[i].date - todayMs) / 86400000);
    if (diff >= 0) { upcoming = terms.slice(diff === 0 ? i + 1 : i, (diff === 0 ? i + 1 : i) + 4).map(t => `${t.name} ${Math.round((t.date - todayMs) / 86400000)}天`); break; }
  }
  let apiData = {};
  try {
    const resp = await reka.fetch(`https://raw.githubusercontent.com/zqzess/openApiData/main/calendar_new/${Y}/${Y}${P(M)}.json`, { timeout: 10 });
    const json = await resp.json();
    const patterns = [`${Y}-${P(M)}-${P(D)}`, `${Y}-${M}-${D}`, `${Y}/${P(M)}/${P(D)}`, `${Y}/${M}/${D}`, `${Y}${P(M)}${P(D)}`];
    const find = data => {
      if (!data || typeof data !== 'object') return null;
      for (const key in data) {
        const val = data[key]; if (!val) continue;
        if (patterns.some(p => String(key).includes(p))) return val;
        if (typeof val === 'object') {
          const dStr = String(val.date || val.day || val.gregorian || val.oDate || '');
          if (patterns.some(p => dStr.includes(p))) return val;
          if (val.day == D && (val.month == M || (!val.month && !val.year))) return val;
          const r = find(val); if (r) return r;
        }
      }
      return null;
    };
    apiData = find(json) || {};
  } catch (_) {}
  const getVal = (...ks) => { for (const k of ks) if (apiData[k] != null && apiData[k] !== '') return String(apiData[k]); return ''; };
  const yi = getVal('yi', 'Yi', 'suit', 'appropriate').replace(/[.。]/g, ' ').trim();
  const ji = getVal('ji', 'Ji', 'avoid', 'taboo').replace(/[.。]/g, ' ').trim();
  let chongsha = getVal('chongsha', 'ChongSha', 'chong');
  if (!chongsha || chongsha === '无') {
    const cycle = (Math.round((Date.UTC(Y, M - 1, D) - Date.UTC(1900, 0, 31)) / 86400000) + 40) % 60;
    chongsha = `冲${'鼠牛虎兔龙蛇马羊猴鸡狗猪'[(cycle % 12 + 6) % 12]}(${'甲乙丙丁戊己庚辛壬癸'[(cycle + 6) % 10]}${'子丑寅卯辰巳午未申酉戌亥'[(cycle + 6) % 12]})煞${'南东北西'[cycle % 12 % 4]}`;
  }
  const stars = '⭐'.repeat(parseInt(getVal('score', 'Score', 'pingfen', 'star')) || 4);
  let teaching = '';
  if (mode === 'astro' && args['show-teaching-week'] && args['teaching-week-start']) {
    const t = new Date(String(args['teaching-week-start']).replace(/-/g, '/'));
    if (!isNaN(t.getTime())) {
      const diff = Math.floor((todayMs - new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()) / 86400000);
      teaching = diff >= 0 ? `教学第${Math.floor(diff / 7) + 1}周` : '未开学';
    }
  }
  const badge = [teaching, mode === 'week' ? weekInfo(now) : obj.astro].filter(Boolean).join(' · ');
  const row = (icon, label, text, tone) => ({
    type: 'hstack', spacing: 8, align: 'top', padding: { h: 10, v: 7 },
    background: 'frost', cornerRadius: 14, border: true,
    children: [
      { type: 'icon', symbol: icon, size: 13, color: tone },
      { type: 'text', style: 'caption', weight: 'bold', color: tone, text: label },
      { type: 'text', style: 'body', color: 'secondary', text: text || '—', lines: 3, frame: { maxWidth: 'infinity' } }
    ]
  });
  const lunarLine = `${obj.gz}(${obj.ani})年 ${obj.cn} ${shichen}${obj.term ? ` · 今日${obj.term}` : ''}`;
  return {
    title: '岁时黄历', icon: 'calendar', tone: 'accent', chrome: 'minimal',
    content: `${Y}年${M}月${D}日 星期${WEEK} · ${lunarLine}\n宜 ${yi || '—'}\n忌 ${ji || '—'}\n${chongsha} 运势 ${stars}\n节气 ${upcoming.join('，')}`,
    view: { type: 'vstack', spacing: 8, padding: 12, background: 'well', cornerRadius: 20, border: true, children: [
      { type: 'hstack', spacing: 8, align: 'center', children: [
        { type: 'icon', symbol: 'calendar', size: 16, color: 'accent' },
        { type: 'text', style: 'headline', weight: 'bold', text: `${Y}年${M}月${D}日 星期${WEEK}` },
        { type: 'spacer' },
        { type: 'badge', text: badge, icon: mode === 'week' ? 'list.number' : 'sparkles', tone: 'warn' }
      ]},
      { type: 'text', style: 'body', weight: 'semibold', color: 'warn', text: lunarLine },
      row('checkmark.circle.fill', '宜', yi, 'good'),
      row('xmark.circle.fill', '忌', ji, 'bad'),
      row('shield.lefthalf.filled', '冲煞', `${chongsha}  |  运势 ${stars}`, 'warn'),
      row('leaf.arrow.circlepath', '节气', upcoming.join('，'), 'aqua')
    ]}
  };
}
