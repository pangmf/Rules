// almanac / ui.tsx
// 小组件视图 (小/中/大 + 锁屏), widget.tsx 与 index.tsx 预览共用
// 系统液态玻璃: 根走 widgetBackground regularMaterial, Clear/Tinted 下系统自动换玻璃;
// 内嵌卡片只用半透明语义色填充, 不用实色底盖住玻璃

import { VStack, HStack, ZStack, Text, Image, Spacer, Capsule, Rectangle, RoundedRectangle } from 'scripting'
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
        background={<RoundedRectangle cornerRadius={22} style="continuous" fill="regularMaterial" />}
        clipShape={{ type: 'rect', cornerRadius: 22 }}
        overlay={<RoundedRectangle cornerRadius={22} style="continuous" stroke={{ shapeStyle: { light: 'rgba(0,0,0,0.08)', dark: 'rgba(255,255,255,0.1)' } as DynamicShapeStyle, strokeStyle: { lineWidth: 0.5 } }} />}
      >
        {content}
      </ZStack>
    )
  }
  // 背景层单独铺满: widgetBackground 只画在根视图 bounds 内, 系统内容边距会留一圈黑边;
  // Rectangle + ignoresSafeArea 把材质扩到小组件边缘, 内容位置不变。材质与 SGCC/三网等
  // 其他脚本统一 regularMaterial; widgetBackground 在 Clear/Tinted/透明模式自动跳过。
  return (
    <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
      <Rectangle fill="clear" widgetBackground="regularMaterial" ignoresSafeArea />
      {content}
    </ZStack>
  )
}

/** 金色玻璃胶囊角标 (星座 / 周次 / 教学周) */
function Badge(props: { data: AlmanacData; size: number }) {
  const d = props.data
  return (
    <HStack
      spacing={3}
      padding={{ horizontal: 8, vertical: 3 }}
      background={<Capsule fill={dyn(TINT.gold)} />}
    >
      {d.teachingWeek ? <Image systemName="book.closed" font={props.size} foregroundStyle="label" /> : null}
      {d.teachingWeek ? <Text font={props.size} fontWeight="bold" foregroundStyle="label" lineLimit={1}>{d.teachingWeek}</Text> : null}
      {d.teachingWeek ? <Text font={props.size} fontWeight="bold" foregroundStyle="tertiaryLabel">·</Text> : null}
      <Image systemName={d.topIcon} font={props.size + 1} foregroundStyle={dyn(GOLD)} />
      <Text font={props.size} fontWeight="bold" foregroundStyle="label" lineLimit={1} minScaleFactor={0.8}>{d.topText}</Text>
    </HStack>
  )
}

type RowConfig = { fz: number; cfz: number; icz: number; lw: number; maxW: number }

/** 宜/忌/冲煞/节气一行: 标签列 + 折行文本; 大号整组一张语义玻璃卡 */
function InfoRow(props: {
  raw: string; icon: string; color: Pair; label: string; tint: TintKey
  config: RowConfig; card?: boolean
}) {
  const { config } = props
  if (!props.raw) return null
  const lines = splitTextToLines(props.raw, config.maxW)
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
      padding={{ horizontal: 9, vertical: 5 }}
      frame={{ maxWidth: 'infinity', alignment: 'leading' }}
      background={<RoundedRectangle cornerRadius={15} style="continuous" fill={dyn(TINT[props.tint])} />}
    >
      {body}
    </VStack>
  )
}

function rows(d: AlmanacData, config: RowConfig, card: boolean) {
  return (
    <VStack alignment="leading" spacing={card ? 6 : 5} frame={{ maxWidth: 'infinity', alignment: 'leading' }}>
      <InfoRow raw={d.yi} icon="checkmark.circle.fill" color={YI} label="宜" tint="yi" config={config} card={card} />
      <InfoRow raw={d.ji} icon="xmark.circle.fill" color={JI} label="忌" tint="ji" config={config} card={card} />
      <InfoRow raw={`${d.chongsha}  |  运势: ${d.stars}`} icon="shield.lefthalf.filled" color={GOLD} label="冲煞" tint="gold" config={config} card={card} />
      <InfoRow raw={(card ? d.upcomingTermsLarge : d.upcomingTerms).join('，')} icon="leaf.arrow.circlepath" color={TERM} label="节气" tint="term" config={config} card={card} />
    </VStack>
  )
}

/** 小号: 大日期 + 农历行 + 宜忌单行 + 冲煞 + 下一节气 */
function SmallView(props: { data: AlmanacData; inApp?: boolean }) {
  const d = props.data
  const oneLine = (icon: string, color: Pair, text: string, size: number) => text ? (
    <HStack spacing={5} alignment="firstTextBaseline">
      <Image systemName={icon} font={10} foregroundStyle={dyn(color)} />
      <Text font={size} fontWeight="regular" foregroundStyle={dyn(BODY)} lineLimit={1} minScaleFactor={0.75}>{text.replace(/\s+/g, ' ')}</Text>
    </HStack>
  ) : null
  return (
    <Root inApp={props.inApp} padding={12} spacing={5}>
      <HStack spacing={5}>
        <Text font={30} fontWeight="bold" foregroundStyle="label" lineLimit={1} minScaleFactor={0.5}>{String(d.day)}</Text>
        <VStack alignment="leading" spacing={0} padding={{ top: 3 }}>
          <Text font={11} fontWeight="bold" foregroundStyle="secondaryLabel">{`${d.month}月`}</Text>
          <Text font={11} fontWeight="bold" foregroundStyle="secondaryLabel">{`周${d.weekday}`}</Text>
        </VStack>
        <Spacer minLength={4} />
        {/* 周次文本较长, 小号保持普通行避免溢出; 星座用金色胶囊 */}
        {d.mode === 'week' ? (
          <HStack spacing={3}>
            <Image systemName={d.topIcon} font={10} foregroundStyle={dyn(GOLD)} />
            <Text font={10} fontWeight="bold" foregroundStyle="label" lineLimit={1} minScaleFactor={0.8}>{d.topText}</Text>
          </HStack>
        ) : <Badge data={d} size={9} />}
      </HStack>
      <Text font={11} fontWeight="bold" foregroundStyle={dyn(GOLD)} lineLimit={1} minScaleFactor={0.75}>{d.lunarLine}</Text>
      {oneLine('checkmark.circle.fill', YI, d.yi, 11)}
      {oneLine('xmark.circle.fill', JI, d.ji, 11)}
      <Spacer minLength={2} />
      {oneLine('shield.lefthalf.filled', GOLD, d.chongsha, 10)}
      {oneLine('leaf.arrow.circlepath', TERM, d.upcomingTerms[0] || '', 10)}
    </Root>
  )
}

/** 中号: 日期头 + 角标 + 农历行 + 四行 (内容直接置于玻璃面板, 行不叠卡防撑高) */
function MediumView(props: { data: AlmanacData; inApp?: boolean }) {
  const d = props.data
  return (
    <Root inApp={props.inApp} padding={12} spacing={5}>
      <HStack spacing={5}>
        <Image systemName="calendar" font={17} foregroundStyle="label" />
        <Text font={16} fontWeight="bold" foregroundStyle="label" lineLimit={1} minScaleFactor={0.65}>{d.dateLine}</Text>
        <Spacer minLength={4} />
        <Badge data={d} size={11} />
      </HStack>
      <Text font={14} fontWeight="bold" foregroundStyle={dyn(GOLD)} lineLimit={1} minScaleFactor={0.8}>{d.lunarLine}</Text>
      {rows(d, { fz: 13, cfz: 11, icz: 14, lw: 56, maxW: 50 }, false)}
      <Spacer minLength={0} />
    </Root>
  )
}

/** 大号: 日期头 + 金色农历玻璃条 + 四张语义玻璃卡 */
function LargeView(props: { data: AlmanacData; inApp?: boolean }) {
  const d = props.data
  return (
    <Root inApp={props.inApp} padding={14} spacing={8}>
      <HStack spacing={5}>
        <Image systemName="calendar" font={19} foregroundStyle="label" />
        <Text font={18} fontWeight="bold" foregroundStyle="label" lineLimit={1} minScaleFactor={0.65}>{d.dateLine}</Text>
        <Spacer minLength={4} />
        <Badge data={d} size={12} />
      </HStack>
      <VStack
        padding={{ horizontal: 9, vertical: 5 }}
        frame={{ maxWidth: 'infinity', alignment: 'leading' }}
        background={<RoundedRectangle cornerRadius={15} style="continuous" fill={dyn(TINT.gold)} />}
      >
        <Text font={15} fontWeight="bold" foregroundStyle={dyn(GOLD)} lineLimit={1} minScaleFactor={0.85}>{d.lunarLine}</Text>
      </VStack>
      {rows(d, { fz: 14, cfz: 12, icz: 15, lw: 60, maxW: 42 }, true)}
      <Spacer minLength={0} />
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
