// almanac / ui.tsx
// 小组件视图 (小/中/大 + 锁屏), widget.tsx 与 index.tsx 预览共用
// 系统液态玻璃: 根走 widgetBackground regularMaterial, Clear/Tinted 下系统自动换玻璃;
// 内嵌卡片只用半透明语义色填充, 不用实色底盖住玻璃

import { VStack, HStack, ZStack, Text, Image, Spacer, Capsule, Rectangle, RoundedRectangle, Widget } from 'scripting'
import type { DynamicShapeStyle } from 'scripting'

import { splitTextToLines, type AlmanacData } from './core'

export type Family = 'systemSmall' | 'systemMedium' | 'systemLarge' | 'accessoryCircular' | 'accessoryRectangular' | 'accessoryInline'

// 原版 PAL / RGB 配色, 深浅两态
type Pair = { light: string; dark: string }
const dyn = (p: Pair) => p as DynamicShapeStyle
const GOLD: Pair = { light: '#9A6B12', dark: '#E3B557' }
const YI: Pair = { light: '#2E8045', dark: '#32D74B' }
const JI: Pair = { light: '#CA3B32', dark: '#FF453A' }
const TERM: Pair = { light: '#2F6B57', dark: '#7FC8A9' }
// 右侧内容: 参照三网组件「话费余额」标签 (Label 11pt regular, th.t2 次级灰)
const BODY: Pair = { light: '#6E6E73', dark: '#98989F' }
// 内嵌玻璃卡填充: 语义色 alpha 0.12
const TINT = {
  yi: { light: 'rgba(46,128,69,0.12)', dark: 'rgba(50,215,75,0.12)' },
  ji: { light: 'rgba(202,59,50,0.12)', dark: 'rgba(255,69,58,0.12)' },
  gold: { light: 'rgba(176,128,26,0.12)', dark: 'rgba(227,181,87,0.12)' },
  term: { light: 'rgba(98,140,123,0.12)', dark: 'rgba(115,164,145,0.12)' },
} satisfies Record<string, Pair>
type TintKey = keyof typeof TINT

/** 根: 小组件走系统材质, App 预览垫 regularMaterial 圆角卡 */
function Root(props: { inApp?: boolean; padding: number; spacing: number; children?: any }) {
  const content = (
    <VStack
      alignment="leading"
      spacing={props.spacing}
      padding={props.padding}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity', alignment: 'topLeading' }}
      clipped
    >
      {props.children}
    </VStack>
  )
  if (props.inApp) {
    return (
      <ZStack
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
        background={<RoundedRectangle cornerRadius={22} fill="regularMaterial" />}
        clipShape={{ type: 'rect', cornerRadius: 22 }}
        overlay={<RoundedRectangle cornerRadius={22} stroke={{ shapeStyle: { light: 'rgba(0,0,0,0.08)', dark: 'rgba(255,255,255,0.1)' } as DynamicShapeStyle, strokeStyle: { lineWidth: 0.5 } }} />}
      >
        {content}
      </ZStack>
    )
  }
  // 本地修正，同步保留: widgetBackground 只画在系统内容边距内, 小/中/大号
  // 四周留黑边 (真机实测). 背景层 Rectangle regularMaterial 负 padding -24
  // 扩过内容边距 + ignoresSafeArea 铺满整个小组件, 根不 clipped (clipped
  // 会把扩边层裁回边距内); 系统容器圆角负责裁边. 透明/模糊/模拟透明
  // 模式系统已画底衬, 跳过背景层不盖液态玻璃。
  const sysBackdrop = Widget.isTransparentMode || Widget.isBlurMode || Widget.isTransparentBackground
  return (
    <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} widgetBackground="regularMaterial">
      {sysBackdrop ? null : (
        <Rectangle fill="regularMaterial" frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} padding={-24} ignoresSafeArea allowsHitTesting={false} />
      )}
      {content}
    </ZStack>
  )
}

/** 金色玻璃胶囊角标 (星座 / 周次 / 教学周)
 * compact (小/中号): 教学3周·摩羯座 / 第52周 短文案; 大号用全文案。
 * 之前教学周+星座、周次长文案与日期行抢宽, 右上角被挤压截断:
 * 改短文案 + 单个 Text + fixedSize, 胶囊按内容定宽, 日期行先缩小。 */
function Badge(props: { data: AlmanacData; size: number; compact?: boolean; padH?: number; shrink?: boolean }) {
  const d = props.data
  const teach = props.compact ? d.teachingWeekShort : d.teachingWeek
  const top = props.compact ? d.topTextShort : d.topText
  const label = teach ? `${teach} · ${top}` : top
  // 本地修正，同步保留: 小号角标限宽 92 + 文字可收缩, 周次+教学周 fixedSize
  // 总宽超小号内容宽 (136-日期-间距), 之前文字溢出边界
  if (props.shrink) {
    return (
      <HStack
        spacing={3}
        padding={{ horizontal: props.padH ?? 8, vertical: 3 }}
        background={<Capsule fill={dyn(TINT.gold)} />}
        frame={{ maxWidth: 92 }}
      >
        <Image systemName={teach ? 'book.closed' : d.topIcon} font={props.size} foregroundStyle={dyn(GOLD)} />
        <Text font={props.size} fontWeight="bold" foregroundStyle="label" lineLimit={1} minScaleFactor={0.6}>{label}</Text>
      </HStack>
    )
  }
  return (
    <HStack
      spacing={3}
      padding={{ horizontal: props.padH ?? 8, vertical: 3 }}
      background={<Capsule fill={dyn(TINT.gold)} />}
      fixedSize
    >
      <Image systemName={teach ? 'book.closed' : d.topIcon} font={props.size} foregroundStyle={dyn(GOLD)} />
      <Text font={props.size} fontWeight="bold" foregroundStyle="label" lineLimit={1} fixedSize>{label}</Text>
    </HStack>
  )
}

type RowConfig = { fz: number; cfz: number; icz: number; lw: number; maxW: number }

/** 宜/忌/冲煞/节气一行: 标签列 + 折行文本; 大号整组一张语义玻璃卡 */
function InfoRow(props: {
  raw: string; icon: string; color: Pair; label: string; tint: TintKey
  config: RowConfig; card?: boolean; maxLines?: number
}) {
  const { config } = props
  if (!props.raw) return null
  // 本地修正，同步保留: 限行截断省略, 防宜忌长文把中/大号撑出高度预算
  const all = splitTextToLines(props.raw, config.maxW)
  const lines = props.maxLines && all.length > props.maxLines
    ? [...all.slice(0, props.maxLines - 1), `${all[props.maxLines - 1]}…`]
    : all
  const body = (
    // firstTextBaseline: 左标签与右首行共基线; 之前 top 对齐 + 右侧长行被 minScaleFactor
    // 缩小 (节气行最明显), 左右看着不在同一行
    <HStack spacing={4} alignment="firstTextBaseline" frame={{ maxWidth: 'infinity', alignment: 'leading' }}>
      <HStack spacing={2} alignment="firstTextBaseline" frame={{ width: config.lw, alignment: 'leading' }}>
        <Image systemName={props.icon} font={config.icz} foregroundStyle={dyn(props.color)} />
        <Text font={config.fz} fontWeight="bold" foregroundStyle={dyn(props.color)} lineLimit={1}>{props.label}</Text>
      </HStack>
      <VStack alignment="leading" spacing={2} frame={{ maxWidth: 'infinity', alignment: 'leading' }}>
        {lines.map(l => (
          <Text font={config.cfz} fontWeight="regular" foregroundStyle={dyn(BODY)} lineLimit={1} minScaleFactor={0.85}>{l}</Text>
        ))}
      </VStack>
    </HStack>
  )
  if (!props.card) return body
  return (
    <VStack
      padding={{ horizontal: 10, vertical: 5 }}
      frame={{ maxWidth: 'infinity', alignment: 'leading' }}
      background={<RoundedRectangle cornerRadius={15} style="continuous" fill={dyn(TINT[props.tint])} />}
    >
      {body}
    </VStack>
  )
}

function rows(d: AlmanacData, config: RowConfig, card: boolean, yiJiMaxLines?: number) {
  return (
    <VStack alignment="leading" spacing={5} frame={{ maxWidth: 'infinity', alignment: 'leading' }}>
      <InfoRow raw={d.yi} icon="checkmark.circle.fill" color={YI} label="宜" tint="yi" config={config} card={card} maxLines={yiJiMaxLines} />
      <InfoRow raw={d.ji} icon="xmark.circle.fill" color={JI} label="忌" tint="ji" config={config} card={card} maxLines={yiJiMaxLines} />
      <InfoRow raw={card ? d.chongsha : `${d.chongsha}  |  运势: ${d.stars}`} icon="shield.lefthalf.filled" color={GOLD} label="冲煞" tint="gold" config={config} card={card} />
      <InfoRow raw={(card ? d.upcomingTermsLarge : d.upcomingTerms).join('，')} icon="leaf.arrow.circlepath" color={TERM} label="节气" tint="term" config={config} card={card} />
    </VStack>
  )
}

/** 小号: 大日期 + 角标 / 农历 / 宜忌两行 / 冲煞运势 / 下一节气, 纵向铺满 */
function SmallView(props: { data: AlmanacData; inApp?: boolean }) {
  const d = props.data
  const labeled = (icon: string, color: Pair, label: string, text: string, lines: number) => text ? (
    <HStack spacing={4} alignment="firstTextBaseline" frame={{ maxWidth: 'infinity', alignment: 'leading' }}>
      <HStack spacing={2} alignment="firstTextBaseline" frame={{ width: 34, alignment: 'leading' }}>
        <Image systemName={icon} font={11} foregroundStyle={dyn(color)} />
        <Text font={11} fontWeight="bold" foregroundStyle={dyn(color)} lineLimit={1}>{label}</Text>
      </HStack>
      {/* 本地修正，同步保留: 去 fixedSize 纵向理想高 + 限宽, 防长宜忌溢出小号边界 */}
      <Text font={11} fontWeight="regular" foregroundStyle={dyn(BODY)} lineLimit={lines} minScaleFactor={0.75} frame={{ maxWidth: 'infinity', alignment: 'leading' }}>{text.replace(/\s+/g, ' ')}</Text>
    </HStack>
  ) : null
  return (
    <Root inApp={props.inApp} padding={11} spacing={4}>
      <HStack spacing={5} alignment="center" frame={{ maxWidth: 'infinity' }}>
        <Text font={32} fontWeight="bold" foregroundStyle="label" lineLimit={1} fixedSize>{String(d.day)}</Text>
        <Spacer minLength={2} />
        {/* 角标与月/周上下叠放右对齐: 教学周+星座横排会挤出小号宽度 */}
        <VStack alignment="trailing" spacing={3}>
          {/* 本地修正，同步保留: 小号角标 8pt + 横 padding 6, 教学周+星座总宽 144.8>136 挤边缘 */}
          <Badge data={d} size={8} compact padH={6} shrink />
          <Text font={11} fontWeight="bold" foregroundStyle="secondaryLabel" lineLimit={1} fixedSize>{`${d.month}月 · 周${d.weekday}`}</Text>
        </VStack>
      </HStack>
      {/* 本地修正，同步保留: 节气日农历行变长, 11pt + minScaleFactor 0.7 防截断 */}
      <Text font={11} fontWeight="bold" foregroundStyle={dyn(GOLD)} lineLimit={1} minScaleFactor={0.7} frame={{ maxWidth: 'infinity', alignment: 'leading' }}>{d.lunarLine}</Text>
      {labeled('checkmark.circle.fill', YI, '宜', d.yi, 1)}
      {labeled('xmark.circle.fill', JI, '忌', d.ji, 2)}
      <Spacer minLength={0} />
      {/* 本地修正，同步保留: 底部行限宽 + 两侧可收缩去 fixedSize, 冲煞+节气总宽超 136 溢出边界 */}
      <HStack spacing={4} alignment="firstTextBaseline" frame={{ maxWidth: 'infinity' }}>
        <Image systemName="shield.lefthalf.filled" font={10} foregroundStyle={dyn(GOLD)} />
        <Text font={10} fontWeight="regular" foregroundStyle={dyn(BODY)} lineLimit={1} minScaleFactor={0.65}>{d.chongsha}</Text>
        <Spacer minLength={2} />
        <Image systemName="leaf.arrow.circlepath" font={10} foregroundStyle={dyn(TERM)} />
        <Text font={10} fontWeight="regular" foregroundStyle={dyn(BODY)} lineLimit={1} minScaleFactor={0.7}>{d.upcomingTerms[0] || ''}</Text>
      </HStack>
    </Root>
  )
}

/** 中号: 日期头 + 角标 + 农历行 + 四行 (内容直接置于玻璃面板, 行不叠卡防撑高) */
function MediumView(props: { data: AlmanacData; inApp?: boolean }) {
  const d = props.data
  // 本地修正，同步保留: 周次+教学周长角标 (教学17周 · 第53周) 与日期抢宽,
  // 日期被截成「2026年12月28日 星…」; 长角标时日期/角标同步降一档, 星座模式不变
  const longBadge = !!d.teachingWeekShort
  return (
    <Root inApp={props.inApp} padding={12} spacing={5}>
      <HStack spacing={5}>
        <Image systemName="calendar" font={longBadge ? 15 : 17} foregroundStyle="label" />
        <Text font={longBadge ? 14 : 16} fontWeight="bold" foregroundStyle="label" lineLimit={1} minScaleFactor={0.65}>{d.dateLine}</Text>
        <Spacer minLength={4} />
        <Badge data={d} size={longBadge ? 10 : 11} compact padH={longBadge ? 6 : 8} />
      </HStack>
      <Text font={14} fontWeight="bold" foregroundStyle={dyn(GOLD)} lineLimit={1} minScaleFactor={0.8}>{d.lunarLine}</Text>
      {/* 本地修正，同步保留: 中号宜/忌各限 1 行截断省略, 任一 >10 项折 2 行总高 164-178>158 */}
      {rows(d, { fz: 13, cfz: 11, icz: 14, lw: 56, maxW: 50 }, false, 1)}
      <Spacer minLength={0} />
    </Root>
  )
}

/** 大号: 日期头 + 金色农历玻璃条 + 四张语义玻璃卡 + 底栏三指标, 纵向铺满 */
function LargeView(props: { data: AlmanacData; inApp?: boolean }) {
  const d = props.data
  const pct = Math.round(d.dayOfYear / d.yearDays * 100)
  const stat = (label: string, value: string, valueSize = 13) => (
    <VStack
      alignment="leading" spacing={2}
      padding={{ horizontal: 10, vertical: 5 }}
      frame={{ maxWidth: 'infinity', alignment: 'leading' }}
      background={<RoundedRectangle cornerRadius={15} style="continuous" fill={dyn(TINT.gold)} />}
    >
      <Text font={10} fontWeight="regular" foregroundStyle={dyn(BODY)} lineLimit={1}>{label}</Text>
      <Text font={valueSize} fontWeight="bold" foregroundStyle="label" lineLimit={1} minScaleFactor={0.75}>{value}</Text>
    </VStack>
  )
  // 本地修正，同步保留: 同中号, 周次+教学周长角标时日期/角标降一档防截断
  const longBadge = !!d.teachingWeekShort
  return (
    <Root inApp={props.inApp} padding={14} spacing={6}>
      <HStack spacing={5}>
        <Image systemName="calendar" font={longBadge ? 16 : 19} foregroundStyle="label" />
        <Text font={longBadge ? 15 : 18} fontWeight="bold" foregroundStyle="label" lineLimit={1} minScaleFactor={0.65}>{d.dateLine}</Text>
        <Spacer minLength={4} />
        <Badge data={d} size={longBadge ? 10 : 11} compact padH={longBadge ? 6 : 8} />
      </HStack>
      {/* 本地修正，同步保留: 留白拆到各区块间均分 (3 个 Spacer), 之前单个 Spacer
          全堆在节气卡与底栏之间, 底行与上一行留空太多; 内容撑满时自动收缩 */}
      <Spacer minLength={0} />
      <VStack
        padding={{ horizontal: 10, vertical: 5 }}
        frame={{ maxWidth: 'infinity', alignment: 'leading' }}
        background={<RoundedRectangle cornerRadius={15} style="continuous" fill={dyn(TINT.gold)} />}
      >
        <Text font={16} fontWeight="bold" foregroundStyle={dyn(GOLD)} lineLimit={1} minScaleFactor={0.85}>{d.lunarLine}</Text>
      </VStack>
      <Spacer minLength={0} />
      {/* 本地修正，同步保留: 大号 maxW 36→40 + 宜/忌限 3 行, 原总高超 354 约 30pt */}
      {rows(d, { fz: 14, cfz: 12, icz: 15, lw: 60, maxW: 40 }, true, 3)}
      <Spacer minLength={0} />
      <HStack spacing={8} frame={{ maxWidth: 'infinity' }}>
        {/* 本地修正，同步保留: 星星 12pt (emoji 光学偏大), 本年短文案, 三卡值字号统一 13/星 12 */}
        {stat('运势', d.stars || '—', 12)}
        {stat('本年', `${d.weekNo}周·${pct}%`)}
        {stat('下一节气', d.upcomingTerms[0] || '—')}
      </HStack>
    </Root>
  )
}

/** 锁屏: 只给农历一行 (系统单色渲染) */
function AccessoryView(props: { data: AlmanacData; family: Family; inApp?: boolean }) {
  const d = props.data
  if (props.family === 'accessoryCircular') {
    return (
      <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <VStack spacing={0}>
          <Text font={11} fontWeight="bold" lineLimit={1}>{`${d.month}月`}</Text>
          <Text font={20} fontWeight="bold" lineLimit={1}>{String(d.day)}</Text>
          <Text font={9} lineLimit={1}>{`周${d.weekday}`}</Text>
        </VStack>
      </ZStack>
    )
  }
  return (
    <VStack alignment="leading" spacing={1} frame={{ maxWidth: 'infinity', maxHeight: 'infinity', alignment: 'leading' }}>
      <Text font={12} fontWeight="bold" lineLimit={1} minScaleFactor={0.8}>{d.lunarLine}</Text>
      {props.family === 'accessoryRectangular' && d.yi
        ? <Text font={11} lineLimit={1} minScaleFactor={0.8}>{`宜 ${d.yi.replace(/\s+/g, ' ')}`}</Text>
        : null}
    </VStack>
  )
}

export function AlmanacView(props: { data: AlmanacData; family: Family; inApp?: boolean }) {
  switch (props.family) {
    case 'systemSmall': return <SmallView data={props.data} inApp={props.inApp} />
    case 'systemLarge': return <LargeView data={props.data} inApp={props.inApp} />
    case 'accessoryCircular':
    case 'accessoryRectangular':
    case 'accessoryInline': return <AccessoryView data={props.data} family={props.family} inApp={props.inApp} />
    default: return <MediumView data={props.data} inApp={props.inApp} />
  }
}
