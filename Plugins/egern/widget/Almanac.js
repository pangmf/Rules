/**
 * 岁时黄历 (Almanac) 小组件 · 系统原生液态玻璃
 * • 尺寸：小号 / 中号 / 大号；本地农历干支、生肖、节气计算
 * • 远程数据：宜忌、冲煞、运势评分，异常时本地降级
 * • 角标：星座 / 周次，教学周仅周次模式显示，星座模式不显示
 * • 背景不做任何自定义填充（透明根视图），由系统液态玻璃材质呈现；
 *   内嵌行/角标只用单层半透明语义色 + 发丝描边
 *
 * 环境变量：ASTRO_OR_WEEK = astro / week；SHOW_TEACHING_WEEK = true / false；
 * TEACHING_WEEK_START = 2026-09-01
 */
export default async function(ctx) {
  const env = ctx.env || {};
  const envMode = String(env.ASTRO_OR_WEEK ?? '').trim();
  const SHOW_MODE = envMode === '周次' || envMode.toLowerCase() === 'week' ? 'week' : 'astro';
  const envShowTW = String(env.SHOW_TEACHING_WEEK ?? 'true').trim().toLowerCase();
  const envTWStart = String(env.TEACHING_WEEK_START ?? '').trim();
  const family = (ctx.widgetFamily || 'systemMedium').toLowerCase();
  const isSmall = family.includes('small');
  const isLarge = family.includes('large');
  const C = {
    glassBorder: { light: 'rgba(255, 255, 255, 0.28)', dark: 'rgba(255, 255, 255, 0.10)' },
    main: { light: '#1C1C1E', dark: '#FFFFFF' },
    sub: { light: '#3C3C40', dark: '#E8E8ED' },
    muted: { light: '#74747A', dark: '#A6A6AD' },
    divider: { light: '#E5E5EA', dark: '#38383A' },
    gold: { light: '#9A6B12', dark: '#E3B557' },
    yi: { light: '#2E8045', dark: '#32D74B' },
    ji: { light: '#CA3B32', dark: '#FF453A' },
    term: { light: '#628C7B', dark: '#73A491' },
    transparent: '#00000000'
  };
  const RGB = {
    yi: { light: '46, 128, 69', dark: '50, 215, 75' },
    ji: { light: '202, 59, 50', dark: '255, 69, 58' },
    gold: { light: '176, 128, 26', dark: '227, 181, 87' },
    term: { light: '98, 140, 123', dark: '115, 164, 145' }
  };
  const tint = (key, a) => ({ light: `rgba(${RGB[key].light}, ${a})`, dark: `rgba(${RGB[key].dark}, ${a})` });
  const mkText = (text, size, weight, color, opts = {}) => ({ type: 'text', text: String(text), font: { size, weight }, textColor: color, ...opts });
  const mkRow = (children, gap = 4, opts = {}) => ({ type: 'stack', direction: 'row', alignItems: 'center', gap, children, ...opts });
  const mkIcon = (src, color, size = 13, opts = {}) => ({ type: 'image', src: `sf-symbol:${src}`, color, width: size, height: size, ...opts });
  const mkSpacer = length => length != null ? { type: 'spacer', length } : { type: 'spacer' };
  // 内嵌行：单层半透明语义色 + 发丝描边，背景材质交给系统液态玻璃
  const chip = (children, tintKey, extra = {}) => ({
    type: 'stack', direction: 'row', alignItems: 'center', gap: 4,
    padding: [4, 8, 4, 8], borderRadius: 14,
    backgroundColor: tintKey ? tint(tintKey, 0.10) : { light: 'rgba(255, 255, 255, 0.35)', dark: 'rgba(255, 255, 255, 0.08)' },
    borderWidth: 1, borderColor: C.glassBorder, children, ...extra
  });
  const badge = (children, extra = {}) => chip(children, 'gold', { gap: 3, padding: [3, 8, 3, 8], borderRadius: 13, ...extra });
  const tzOffset = new Date().getTimezoneOffset();
  const now = new Date(Date.now() + (tzOffset + 480) * 60000);
  const [Y, M, D] = [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  const WEEK = '日一二三四五六'[now.getDay()];
  const P = n => String(n).padStart(2, '0');
  let teachingWeekStr = '';
  if (SHOW_MODE === 'week' && envShowTW === 'true' && envTWStart) {
    const tStart = new Date(envTWStart.replace(/-/g, '/'));
    if (!isNaN(tStart.getTime())) {
      const diffDays = Math.floor((new Date(Y, M - 1, D).getTime() - new Date(tStart.getFullYear(), tStart.getMonth(), tStart.getDate()).getTime()) / 86400000);
      teachingWeekStr = diffDays >= 0 ? `教学${Math.floor(diffDays / 7) + 1}周` : '未开学';
    }
  }
  const getWeekInfo = dateObj => {
    const d = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((d.getTime() - yearStart.getTime()) / 86400000 / 7 + 1);
    const dayOfYear = Math.round((new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()) - new Date(dateObj.getFullYear(), 0, 0)) / 86400000);
    return { weekNo, dayOfYear };
  };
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
  const todayMs = new Date(Y, M - 1, D).getTime();
  const allTerms = [];
  [-1, 0, 1].forEach(offset => {
    for (let i = 1; i <= 24; i++) allTerms.push({ name: Lunar.termNames[i - 1], date: new Date(Y + offset, Math.floor((i - 1) / 2), Lunar.getTerm(Y + offset, i)) });
  });
  let upcomingTerms = [], upcomingTermsLarge = [];
  for (let i = 0; i < allTerms.length; i++) {
    const diff = Math.round((allTerms[i].date.getTime() - todayMs) / 86400000);
    if (diff >= 0) {
      const startIdx = diff === 0 ? i + 1 : i;
      const mapFn = t => `${t.name} ${Math.round((t.date.getTime() - todayMs) / 86400000)}天`;
      upcomingTerms = allTerms.slice(startIdx, startIdx + 4).map(mapFn);
      upcomingTermsLarge = allTerms.slice(startIdx, startIdx + 6).map(mapFn);
      break;
    }
  }
  const obj = Lunar.parse(Y, M, D);
  const shichenStr = '子丑寅卯辰巳午未申酉戌亥'[Math.floor((now.getHours() + 1) % 24 / 2)] + '时';
  let apiData = {};
  try {
    const resp = await ctx.http.get(`https://raw.githubusercontent.com/zqzess/openApiData/main/calendar_new/${Y}/${Y}${P(M)}.json`, { timeout: 10000 });
    const json = JSON.parse(await resp.text());
    const patterns = [`${Y}-${P(M)}-${P(D)}`, `${Y}-${M}-${D}`, `${Y}/${P(M)}/${P(D)}`, `${Y}/${M}/${D}`, `${Y}${P(M)}${P(D)}`];
    const findDateData = data => {
      if (!data || typeof data !== 'object') return null;
      for (const key in data) {
        const val = data[key];
        if (!val) continue;
        if (patterns.some(p => String(key).includes(p))) return val;
        if (typeof val === 'object') {
          const dStr = String(val.date || val.day || val.gregorian || val.oDate || '');
          if (patterns.some(p => dStr.includes(p))) return val;
          if (val.day == D && (val.month == M || (!val.month && !val.year))) return val;
          const res = findDateData(val);
          if (res) return res;
        }
      }
      return null;
    };
    apiData = findDateData(json) || {};
  } catch (_) {}
  const getVal = (...keys) => {
    for (const k of keys) if (apiData[k] != null && apiData[k] !== '') return String(apiData[k]);
    return '';
  };
  const rawYi = getVal('yi', 'Yi', 'suit', 'appropriate').replace(/[.。]/g, ' ').trim();
  const rawJi = getVal('ji', 'Ji', 'avoid', 'taboo').replace(/[.。]/g, ' ').trim();
  let chongshaInfo = getVal('chongsha', 'ChongSha', 'chong');
  if (!chongshaInfo || chongshaInfo === '无') {
    const cycle = (Math.round((Date.UTC(Y, M - 1, D) - Date.UTC(1900, 0, 31)) / 86400000) + 40) % 60;
    chongshaInfo = `冲${'鼠牛虎兔龙蛇马羊猴鸡狗猪'[(cycle % 12 + 6) % 12]}(${'甲乙丙丁戊己庚辛壬癸'[(cycle + 6) % 10]}${'子丑寅卯辰巳午未申酉戌亥'[(cycle + 6) % 12]})煞${'南东北西'[cycle % 12 % 4]}`;
  }
  const starStr = '⭐'.repeat(Math.min(5, Math.max(0, parseInt(getVal('score', 'Score', 'pingfen', 'star')) || 4)));
  const topIcon = SHOW_MODE === 'week' ? 'list.number' : 'sparkles';
  const weekInfo = getWeekInfo(now);
  // 本地修正，同步保留: 周次长文案与日期抢宽致截断——中号用短文案, 大号无教学周用全文案、有教学周降为周次+天数
  const topText = SHOW_MODE !== 'week' ? obj.astro
    : isLarge && !teachingWeekStr ? `本年第${weekInfo.weekNo}周 · 第${weekInfo.dayOfYear}天`
    : isLarge ? `第${weekInfo.weekNo}周 · 第${weekInfo.dayOfYear}天`
    : `第${weekInfo.weekNo}周`;
  const splitTextToLines = (str, maxW) => {
    if (!str) return [];
    let lines = [], line = '', w = 0;
    for (const token of (str.match(/[\d\/a-zA-Z.\-]+|./gu) || [])) {
      const tw = [...token].reduce((s, c) => s + (c.charCodeAt(0) > 255 ? 2 : 1.1), 0);
      if (w + tw > maxW) { lines.push(line.replace(/^[，\s]+|[，\s]+$/g, '')); line = token; w = tw; }
      else { line += token; w += tw; }
    }
    if (line) lines.push(line.replace(/^[，\s]+|[，\s]+$/g, ''));
    return lines;
  };
  // 行工厂：大号整组一张语义色内嵌卡；中/小号内容直接置于系统玻璃之上
  const createRowFactory = config => (raw, icon, color, label, contentColor = C.sub, tintKey = null) => {
    if (!raw) return [];
    let lines = splitTextToLines(raw, config.maxW);
    if (lines.length > config.maxLines) lines = [...lines.slice(0, config.maxLines - 1), lines.slice(config.maxLines - 1).join('').slice(0, Math.floor(config.maxW / 2) - 1) + '…'];
    if (isLarge) {
      return [chip([
        { type: 'stack', direction: 'row', alignItems: 'center', gap: 2, width: config.lw, children: [
          mkIcon(icon, color, config.icz),
          mkText(label, config.fz, 'heavy', color)
        ]},
        { type: 'stack', direction: 'column', alignItems: 'start', gap: 2, flex: 1, children:
          lines.map(l => mkText(l, config.fz, 'medium', contentColor, { maxLines: 1, minScale: 0.8 })) }
      ], tintKey, { padding: config.rowPad, borderRadius: config.rowR })];
    }
    return lines.map((lineStr, idx) => ({
      type: 'stack',
      direction: 'row',
      alignItems: 'start',
      gap: 4,
      children: [
        { type: 'stack', direction: 'row', alignItems: 'center', gap: 2, width: config.lw, children: [
          mkIcon(idx === 0 ? icon : 'circle.fill', idx === 0 ? color : C.transparent, config.icz),
          mkText(idx === 0 ? label : ' ', config.fz, 'heavy', idx === 0 ? color : C.transparent)
        ] },
        mkText(lineStr, config.fz, 'medium', contentColor, { flex: 1, maxLines: 1, minScale: 0.8 })
      ]
    }));
  };
  if (isSmall) {
    const smallContent = [
      mkRow([
        mkText(D, 30, 'heavy', C.main, { maxLines: 1, minScale: 0.5 }),
        { type: 'stack', direction: 'column', alignItems: 'start', padding: [3, 0, 0, 0], children: [
          mkText(`${M}月`, 11, 'heavy', C.muted),
          mkText(`周${WEEK}`, 11, 'heavy', C.muted)
        ] },
        mkSpacer(),
        // 本地修正，同步保留: 小号角标统一胶囊+短文案+可收缩, 周次+教学周合并显示防溢出; 星座模式不带教学周
        badge([mkIcon(topIcon, C.gold, 10), mkText(teachingWeekStr ? `${teachingWeekStr}·${weekInfo.weekNo}周` : topText, 8, 'bold', C.muted, { maxLines: 1, minScale: 0.7 })], { padding: [2, 6, 2, 6] })
      ], 5),
      mkSpacer(5),
      mkText(`${obj.gz}(${obj.ani})年 ${obj.cn} ${shichenStr}${obj.term ? ` · 今日${obj.term}` : ''}`, 10, 'bold', C.gold, { maxLines: 1, minScale: 0.75 }),
      mkSpacer(4),
      ...(rawYi ? [mkRow([mkIcon('checkmark.circle.fill', C.yi, 10), mkText(rawYi.split(/\s+/).slice(0, 8).join(' '), 10, 'medium', C.sub, { flex: 1, maxLines: 1, minScale: 0.7 })], 5)] : []),
      mkSpacer(4),
      ...(rawJi ? [mkRow([mkIcon('xmark.circle.fill', C.ji, 10), mkText(rawJi.split(/\s+/).slice(0, 8).join(' '), 10, 'medium', C.sub, { flex: 1, maxLines: 1, minScale: 0.7 })], 5)] : []),
      mkSpacer(5),
      mkRow([mkIcon('shield.lefthalf.filled', C.gold, 10), mkText(chongshaInfo, 9, 'medium', C.muted, { flex: 1, maxLines: 1, minScale: 0.7 })], 5),
      mkSpacer(4),
      mkRow([mkIcon('leaf.arrow.circlepath', C.term, 10), mkText(upcomingTerms[0] || '', 9, 'medium', C.term, { flex: 1, maxLines: 1, minScale: 0.7 })], 5)
    ];
    return { type: 'widget', padding: 11, url: 'calshow://', children: smallContent };
  }
  const mediumConfig = { fz: 11, icz: 12, lw: 49, maxW: 46, maxLines: 2, headerFz: 14, topIconFz: 10, gap: 5, rowPad: [2, 7, 2, 7], rowR: 13 };
  const largeConfig = { fz: 13, icz: 14, lw: 57, maxW: 34, maxLines: 3, headerFz: 16, topIconFz: 11, gap: 6, rowPad: [5, 9, 5, 9], rowR: 15 };
  const config = isLarge ? largeConfig : mediumConfig;
  const buildRows = createRowFactory(config);
  const yiJiRows = [
    ...buildRows(rawYi, 'checkmark.circle.fill', C.yi, '宜', C.sub, 'yi'),
    ...buildRows(rawJi, 'xmark.circle.fill', C.ji, '忌', C.sub, 'ji'),
    ...buildRows(`${chongshaInfo}  |  运势: ${starStr}`, 'shield.lefthalf.filled', C.gold, '冲煞', C.sub, 'gold'),
    ...buildRows((isLarge ? upcomingTermsLarge : upcomingTerms).join('，'), 'leaf.arrow.circlepath', C.term, '节气', C.term, 'term')
  ];
  const lunarLine = `${obj.gz}(${obj.ani})年 ${obj.cn} ${shichenStr}${obj.term ? ` · 今日${obj.term}` : ''}`;
  const content = [
    mkRow([
      mkIcon('calendar', C.main, isLarge ? 17 : 15, {}),
      mkText(`${Y}年${M}月${D}日 星期${WEEK}`, teachingWeekStr ? config.headerFz - 1 : config.headerFz, 'heavy', C.main, { maxLines: 1, minScale: 0.65 }),
      mkSpacer(),
      badge([
        ...(teachingWeekStr ? [mkIcon('book.closed', C.muted, config.topIconFz - 1), mkText(teachingWeekStr, config.topIconFz - 1, 'bold', C.muted, { maxLines: 1, minScale: 0.75 }), mkText('·', config.topIconFz - 1, 'bold', C.divider, { padding: [0, 1] })] : []),
        mkIcon(topIcon, C.gold, config.topIconFz),
        mkText(topText, teachingWeekStr ? config.topIconFz - 1 : config.topIconFz, 'bold', C.muted, { maxLines: 1, minScale: 0.75 })
      ], teachingWeekStr ? { padding: [3, 6, 3, 6] } : {})
    ], 5),
    mkSpacer(isLarge ? 12 : 5),
    ...(isLarge
      ? [chip([mkText(lunarLine, 13, 'bold', C.gold, { maxLines: 1, minScale: 0.85 })], 'gold', { padding: [4, 9, 4, 9], borderRadius: 15 })]
      : [mkText(lunarLine, 12, 'bold', C.gold, { maxLines: 1, minScale: 0.8 })]),
    mkSpacer(isLarge ? 8 : 5),
    { type: 'stack', direction: 'column', alignItems: 'start', gap: config.gap, children: yiJiRows },
    mkSpacer()
  ];
  return { type: 'widget', padding: isLarge ? 13 : 10, url: 'calshow://', children: content };
}
