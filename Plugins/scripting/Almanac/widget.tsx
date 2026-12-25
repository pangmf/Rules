// 岁时黄历 · Scripting 版（iOS 液态玻璃重构）
// 间距体系：外边距 16 / 区块 10-12 / 行内 4-6 / 卡内边距 10x12
// 玻璃：glassEffect + 全局 UIGlass.regular().tint()（勿从 scripting 导入），continuous 圆角
import { VStack, HStack, ZStack, Text, Image, Spacer, RoundedRectangle, GlassEffectContainer, Widget, Script } from 'scripting'

const param = String(Widget.parameter || '').toLowerCase()
const classic = param.includes('classic')
const showWeek = /(^|[\s,;])week([\s,;]|$)/.test(param)
const twMatch = param.match(/tw=(\d{4}-\d{2}-\d{2})/)
const family = String(Widget.family || 'systemMedium')
const isSmall = family.includes('Small')
const isLarge = family.includes('Large')

// 动态色 token（深浅自适应）
const T = {
  main: { light: '#1C1C1E', dark: '#FFFFFF' },
  sub: { light: '#3C3C40', dark: '#E8E8ED' },
  muted: { light: '#74747A', dark: '#A6A6AD' },
  gold: { light: '#9A6B12', dark: '#E3B557' },
  yi: { light: '#2E8045', dark: '#32D74B' },
  ji: { light: '#CA3B32', dark: '#FF453A' },
  term: { light: '#4F7A68', dark: '#73A491' },
  rim: { light: 'rgba(255,255,255,0.65)', dark: 'rgba(255,255,255,0.22)' },
  bg: { light: '#F2F2F7', dark: '#000000' },
} as const
const tintHex = { yi: '#32D74B', ji: '#FF453A', gold: '#E3B557', term: '#73A491' } as const
const shape = (r: number) => ({ type: 'rect', cornerRadius: r, style: 'continuous' } as const)
const glass = (r: number, tint?: (typeof tintHex)[keyof typeof tintHex]) => classic ? undefined : {
  glass: tint ? UIGlass.regular().interactive(false).tint(tint) : UIGlass.regular().interactive(false),
  shape: shape(r),
}

const Lunar = {
  info: [0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x05ac0,0x0ab60,0x096d5,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06b20,0x1a6c4,0x0aae0,0x092e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4,0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0,0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160,0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a2d0,0x0d150,0x0f252,0x0d520] as number[],
  termNames: ['小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至'],
  getTerm(y: number, n: number) {
    const t = new Date((31556925974.7 * (y - 1900)) + [0,21208,42467,63836,85337,107014,128867,150921,173149,195551,218072,240693,263343,285989,308563,331033,353350,375494,397447,419210,440795,462224,483532,504758][n - 1] * 60000 + Date.UTC(1900, 0, 6, 2, 5))
    return t.getUTCDate()
  },
  parse(y: number, m: number, d: number) {
    let offset = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 31)) / 86400000)
    let i = 1900, temp = 0
    for (; i < 2101 && offset > 0; i++) {
      temp = 348
      for (let j = 0x8000; j > 0x8; j >>= 1) temp += (this.info[i - 1900] & j) ? 1 : 0
      temp += (this.info[i - 1900] & 0xf) ? ((this.info[i - 1900] & 0x10000) ? 30 : 29) : 0
      offset -= temp
    }
    if (offset < 0) { offset += temp; i-- }
    const lYear = i, leap = this.info[lYear - 1900] & 0xf
    let isLeap = false
    for (i = 1; i < 13 && offset > 0; i++) {
      if (leap > 0 && i === leap + 1 && !isLeap) { --i; isLeap = true; temp = (this.info[lYear - 1900] & 0x10000) ? 30 : 29 }
      else temp = (this.info[lYear - 1900] & (0x10000 >> i)) ? 30 : 29
      if (isLeap && i === leap + 1) isLeap = false
      offset -= temp
    }
    if (offset === 0 && leap > 0 && i === leap + 1) isLeap = !isLeap
    if (offset < 0) { offset += temp; i-- }
    const lD = offset + 1
    const term1 = this.getTerm(y, m * 2 - 1), term2 = this.getTerm(y, m * 2)
    const term = d === term1 ? this.termNames[m * 2 - 2] : d === term2 ? this.termNames[m * 2 - 1] : ''
    const gz = '甲乙丙丁戊己庚辛壬癸'[(lYear - 4) % 10] + '子丑寅卯辰巳午未申酉戌亥'[(lYear - 4) % 12]
    const ani = '鼠牛虎兔龙蛇马羊猴鸡狗猪'[(lYear - 4) % 12]
    const cnMonth = `${isLeap ? '闰' : ''}${'正二三四五六七八九十冬腊'[i - 1]}月`
    const cnDay = lD === 10 ? '初十' : lD === 20 ? '二十' : lD === 30 ? '三十'
      : ['初','十','廿','卅'][Math.floor(lD / 10)] + ['日','一','二','三','四','五','六','七','八','九','十'][lD % 10]
    const astro = '摩羯水瓶双鱼白羊金牛双子巨蟹狮子处女天秤天蝎射手摩羯'.substr(m * 2 - (d < [20,19,21,21,21,22,23,23,23,23,22,22][m - 1] ? 2 : 0), 2) + '座'
    return { gz, ani, cn: `${cnMonth}${cnDay}`, term, astro }
  }
}

async function loadData() {
  const tzOffset = new Date().getTimezoneOffset()
  const now = new Date(Date.now() + (tzOffset + 480) * 60000)
  const Y = now.getFullYear(), M = now.getMonth() + 1, D = now.getDate()
  const P = (n: number) => String(n).padStart(2, '0')
  const obj = Lunar.parse(Y, M, D)
  const todayMs = new Date(Y, M - 1, D).getTime()
  const terms: string[] = []
  for (const off of [-1, 0, 1]) for (let i = 1; i <= 24; i++) {
    const date = new Date(Y + off, Math.floor((i - 1) / 2), Lunar.getTerm(Y + off, i))
    const diff = Math.round((date.getTime() - todayMs) / 86400000)
    if (diff > 0 || (diff === 0 && obj.term)) terms.push(`${Lunar.termNames[i - 1]} ${diff}天`)
  }
  let api: any = {}
  try {
    const resp = await fetch(`https://raw.githubusercontent.com/zqzess/openApiData/main/calendar_new/${Y}/${Y}${P(M)}.json`)
    const json = await resp.json()
    const pats = [`${Y}-${P(M)}-${P(D)}`, `${Y}-${M}-${D}`, `${Y}${P(M)}${P(D)}`]
    const find = (data: any): any => {
      if (!data || typeof data !== 'object') return null
      for (const k in data) {
        const v = data[k]; if (!v) continue
        if (pats.some(p => String(k).includes(p))) return v
        if (typeof v === 'object') {
          const s = String(v.date || v.day || v.gregorian || '')
          if (pats.some(p => s.includes(p))) return v
          if (v.day == D && (v.month == M || !v.month)) return v
          const r = find(v); if (r) return r
        }
      }
      return null
    }
    api = find(json) || {}
  } catch (_) {}
  const get = (...ks: string[]) => { for (const k of ks) if (api[k] != null && api[k] !== '') return String(api[k]); return '' }
  const yi = get('yi','Yi','suit','appropriate').replace(/[.。]/g, ' ').trim()
  const ji = get('ji','Ji','avoid','taboo').replace(/[.。]/g, ' ').trim()
  let chong = get('chongsha','ChongSha','chong')
  if (!chong || chong === '无') {
    const cycle = (Math.round((Date.UTC(Y, M - 1, D) - Date.UTC(1900, 0, 31)) / 86400000) + 40) % 60
    chong = `冲${'鼠牛虎兔龙蛇马羊猴鸡狗猪'[(cycle % 12 + 6) % 12]}(${'甲乙丙丁戊己庚辛壬癸'[(cycle + 6) % 10]}${'子丑寅卯辰巳午未申酉戌亥'[(cycle + 6) % 12]})煞${'南东北西'[cycle % 12 % 4]}`
  }
  const stars = '⭐'.repeat(parseInt(get('score','Score','pingfen','star')) || 4)
  let top = obj.astro
  if (showWeek) {
    const d = new Date(Date.UTC(Y, M - 1, D)); const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const weekNo = Math.ceil((((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000) + 1) / 7)
    const doy = Math.round((todayMs - new Date(Y, 0, 0).getTime()) / 86400000)
    top = `第${weekNo}周 · 第${doy}天`
  }
  let tw = ''
  if (!showWeek && twMatch) {
    const s = new Date(twMatch[1].replace(/-/g, '/'))
    if (!isNaN(s.getTime())) {
      const diff = Math.floor((todayMs - new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime()) / 86400000)
      tw = diff >= 0 ? `教学第${Math.floor(diff / 7) + 1}周` : '未开学'
    }
  }
  return { Y, M, D, week: '日一二三四五六'[now.getDay()], obj, yi, ji, chong, stars, top, tw,
    shichen: '子丑寅卯辰巳午未申酉戌亥'[Math.floor((now.getHours() + 1) % 24 / 2)] + '时',
    terms: terms.slice(0, isLarge ? 6 : 4) }
}

type Data = Awaited<ReturnType<typeof loadData>>

function Badge({ icon, text }: { icon: string; text: string }) {
  return (
    <HStack spacing={4} padding={{ vertical: 4, horizontal: 8 }}
      glassEffect={classic ? undefined : { glass: UIGlass.regular().interactive(false).tint(tintHex.gold), shape: 'capsule' }}
      background={classic ? { style: T.bg, shape: 'capsule' } : undefined}>
      <Image systemName={icon} font={10} foregroundStyle={T.gold} />
      <Text font={10} fontWeight="bold" foregroundStyle={T.muted} minScaleFactor={0.8}>{text}</Text>
    </HStack>
  )
}

function Row({ icon, label, text, color, tint, card, size }: any) {
  if (!text) return null
  const inner = (
    <HStack spacing={6} alignment="top" frame={{ maxWidth: 'infinity', alignment: 'leading' }}>
      <HStack spacing={4} frame={{ width: card ? 58 : 46, alignment: 'leading' }}>
        <Image systemName={icon} font={size} foregroundStyle={color} />
        <Text font={size} fontWeight="heavy" foregroundStyle={color}>{label}</Text>
      </HStack>
      <Text font={size} fontWeight="medium" foregroundStyle={T.sub} lineSpacing={2}>{text}</Text>
      <Spacer />
    </HStack>
  )
  if (!card) return inner
  return (
    <ZStack alignment="topLeading" frame={{ maxWidth: 'infinity', alignment: 'leading' }}>
      <RoundedRectangle cornerRadius={16} fill={{ light: 'rgba(255,255,255,0.28)', dark: 'rgba(255,255,255,0.06)' }} />
      <VStack padding={{ vertical: 10, horizontal: 12 }} frame={{ maxWidth: 'infinity', alignment: 'leading' }}
        glassEffect={glass(16, tintHex[tint as keyof typeof tintHex])}>
        {inner}
      </VStack>
    </ZStack>
  )
}

function View({ d }: { d: Data }) {
  const lunar = `${d.obj.gz}(${d.obj.ani})年 ${d.obj.cn} ${d.shichen}${d.obj.term ? ` · 今日${d.obj.term}` : ''}`
  const rows = (card: boolean, size: number) => (
    <VStack spacing={card ? 10 : 6} alignment="leading" frame={{ maxWidth: 'infinity', alignment: 'leading' }}>
      <Row icon="checkmark.circle.fill" label="宜" text={d.yi} color={T.yi} tint="yi" card={card} size={size} />
      <Row icon="xmark.circle.fill" label="忌" text={d.ji} color={T.ji} tint="ji" card={card} size={size} />
      <Row icon="shield.lefthalf.filled" label="冲煞" text={`${d.chong}  |  运势 ${d.stars}`} color={T.gold} tint="gold" card={card} size={size} />
      <Row icon="leaf.arrow.circlepath" label="节气" text={d.terms.join('，')} color={T.term} tint="term" card={card} size={size} />
    </VStack>
  )
  const content = isSmall ? (
    <VStack spacing={6} alignment="leading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity', alignment: 'topLeading' }}>
      <HStack spacing={6} alignment="top">
        <Text font={34} fontWeight="heavy" monospacedDigit foregroundStyle={T.main}>{String(d.D)}</Text>
        <VStack spacing={2} alignment="leading" padding={{ top: 4 }}>
          <Text font={11} fontWeight="heavy" foregroundStyle={T.muted}>{`${d.M}月`}</Text>
          <Text font={11} fontWeight="heavy" foregroundStyle={T.muted}>{`周${d.week}`}</Text>
        </VStack>
        <Spacer />
        <Badge icon={showWeek ? 'list.number' : 'sparkles'} text={d.top} />
      </HStack>
      <Text font={11} fontWeight="bold" foregroundStyle={T.gold} minScaleFactor={0.75}>{lunar}</Text>
      {d.yi ? <HStack spacing={5}><Image systemName="checkmark.circle.fill" font={10} foregroundStyle={T.yi} /><Text font={10} foregroundStyle={T.sub} minScaleFactor={0.7}>{d.yi}</Text></HStack> : null}
      {d.ji ? <HStack spacing={5}><Image systemName="xmark.circle.fill" font={10} foregroundStyle={T.ji} /><Text font={10} foregroundStyle={T.sub} minScaleFactor={0.7}>{d.ji}</Text></HStack> : null}
      <Spacer />
      <HStack spacing={5}><Image systemName="shield.lefthalf.filled" font={10} foregroundStyle={T.gold} /><Text font={9} foregroundStyle={T.muted} minScaleFactor={0.75}>{d.chong}</Text></HStack>
      <HStack spacing={5}><Image systemName="leaf.arrow.circlepath" font={10} foregroundStyle={T.term} /><Text font={9} foregroundStyle={T.term}>{d.terms[0] || ''}</Text></HStack>
    </VStack>
  ) : (
    <VStack spacing={isLarge ? 12 : 10} alignment="leading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity', alignment: 'topLeading' }}>
      <HStack spacing={6}>
        <Image systemName="calendar" font={isLarge ? 17 : 15} foregroundStyle={T.main} />
        <Text font={isLarge ? 17 : 15} fontWeight="heavy" monospacedDigit foregroundStyle={T.main} minScaleFactor={0.65}>
          {`${d.Y}年${d.M}月${d.D}日 星期${d.week}`}
        </Text>
        <Spacer />
        {d.tw ? <Badge icon="book.closed" text={d.tw} /> : null}
        <Badge icon={showWeek ? 'list.number' : 'sparkles'} text={d.top} />
      </HStack>
      {isLarge && !classic ? (
        <VStack padding={{ vertical: 8, horizontal: 12 }} frame={{ maxWidth: 'infinity', alignment: 'leading' }}
          glassEffect={glass(16, tintHex.gold)}>
          <Text font={13} fontWeight="bold" foregroundStyle={T.gold} minScaleFactor={0.85}>{lunar}</Text>
        </VStack>
      ) : (
        <Text font={isLarge ? 13 : 12} fontWeight="bold" foregroundStyle={T.gold}>{lunar}</Text>
      )}
      {rows(isLarge && !classic, isLarge ? 13 : 11)}
      <Spacer />
    </VStack>
  )
  // 面板：液态玻璃底 + 顶部高光渐变 + 细亮边（ZStack 三层）
  return (
    <GlassEffectContainer>
      <ZStack alignment="topLeading" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <RoundedRectangle cornerRadius={24}
          fill={classic ? T.bg : { gradient: [
            { color: 'rgba(255,255,255,0.38)', location: 0 },
            { color: 'rgba(255,255,255,0.05)', location: 0.45 },
            { color: 'rgba(255,255,255,0)', location: 1 },
          ], startPoint: { x: 0.1, y: 0 }, endPoint: { x: 0.9, y: 1 } }} />
        <VStack padding={16} frame={{ maxWidth: 'infinity', maxHeight: 'infinity', alignment: 'topLeading' }}
          glassEffect={glass(24)} clipShape={shape(24)}>
          {content}
        </VStack>
        <RoundedRectangle cornerRadius={24} stroke={T.rim} />
      </ZStack>
    </GlassEffectContainer>
  )
}

async function main() {
  const data = await loadData()
  const nextHour = new Date(); nextHour.setMinutes(0, 0, 0); nextHour.setHours(nextHour.getHours() + 1)
  Widget.present(<View d={data} />, { policy: 'after', date: nextHour })
  Script.exit()
}
main()
