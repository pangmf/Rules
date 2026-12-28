// oil-price / ui.tsx
// 系统液态玻璃: 小组件根走 widgetBackground="regularMaterial" (Clear/Tinted 下系统自动换玻璃),
// 内嵌卡只用半透明语义色填充 + 发丝描边, 不用实色底 / 自定义背景盖住玻璃。
// App 内卡片 iOS 26+ glassEffect, 低版本 regularMaterial (同 sanwang/kit.tsx)。
// 进度条用 Capsule 硬停点渐变 (同 sanwang/ui.tsx 的 Bar); 走势图用 Canvas 画线
// (express/styles/show.tsx 有 Canvas 先例; Image 的 imageUrl 只见 http 图, data URI 不可靠, 不用原版 SVG)。

import {
  AccessoryWidgetBackground, Button, Canvas, Capsule, Circle, HStack, Image, Rectangle,
  RoundedRectangle, ScrollView, Spacer, Text, VStack, Widget, ZStack,
} from 'scripting'
import type { Color } from 'scripting'

import { FUELS, fmtTs, tankInfo, tint, type Fuel, type OilView } from './core'

export type Family = 'systemSmall' | 'systemMedium' | 'systemLarge' | 'systemExtraLarge' | 'accessoryInline' | 'accessoryCircular' | 'accessoryRectangular'

const GOLD = '#FFB340'
const UP = '#FF453A'
const DOWN = '#30D158'
const CARD_FILL = 'rgba(120, 120, 128, 0.12)'
const CARD_STROKE = 'rgba(120, 120, 128, 0.18)'
const TRACK = 'rgba(120, 120, 128, 0.22)'

const toneColor = (tone: 'up' | 'down' | 'flat'): Color => (tone === 'up' ? UP : tone === 'down' ? DOWN : 'secondaryLabel')

function fmtDelta(off: number | undefined): { text: string; color: Color } {
  if (off == null || !Number.isFinite(off) || off === 0) return { text: '持平', color: 'secondaryLabel' }
  return { text: `${off > 0 ? '▲' : '▼'}${Math.abs(off).toFixed(2)}`, color: off > 0 ? UP : DOWN }
}

// ────────────────────────────────────────────────────────────
// 小部件
// ────────────────────────────────────────────────────────────

/** 调价倒计时进度条: Capsule 硬停点渐变, 不需要量宽度 */
function ProgressBar(props: { progress: number; color: string; width: number }) {
  const p = Math.max(0.005, Math.min(0.995, props.progress))
  const grad = {
    stops: [
      { color: props.color, location: 0 },
      { color: props.color, location: p },
      { color: TRACK, location: p },
      { color: TRACK, location: 1 },
    ],
    startPoint: 'leading',
    endPoint: 'trailing',
  }
  return <Capsule fill={{ light: grad, dark: grad } as any} frame={{ width: props.width, height: 5 }} />
}

/** 历史走势小图: Canvas 折线 + 淡色面积 */
function Sparkline(props: { series: number[]; color: string; width: number; height: number }) {
  const nums = (props.series || []).map(Number).filter(Number.isFinite).slice(-12)
  if (nums.length < 2) return <Rectangle fill="clear" frame={{ width: props.width, height: props.height }} />
  const { width: w, height: h, color } = props
  return (
    <Canvas
      opaque={false}
      frame={{ width: w, height: h }}
      draw={(ctx: any) => {
        const pad = 2
        const min = Math.min(...nums)
        const max = Math.max(...nums)
        const range = max - min || 1
        const pts = nums.map((n, i) => ({
          x: pad + (w - pad * 2) * (i / (nums.length - 1)),
          y: pad + (h - pad * 2) * (1 - (n - min) / range),
        }))
        ctx.beginPath()
        ctx.moveTo(pts[0].x, pts[0].y)
        for (const pt of pts.slice(1)) ctx.lineTo(pt.x, pt.y)
        ctx.lineTo(w - pad, h)
        ctx.lineTo(pad, h)
        ctx.fillStyle = tint(color, 0.18)
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(pts[0].x, pts[0].y)
        for (const pt of pts.slice(1)) ctx.lineTo(pt.x, pt.y)
        ctx.strokeStyle = color
        ctx.lineWidth = 1.8
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.stroke()
      }}
    />
  )
}

type CardOpts = { label: number; price: number; delta: number; padV: number; padH: number; gap: number; radius: number; height?: number; width?: number; spark?: boolean; hideMine?: boolean }

function PriceCard(props: { view: OilView; fuel: Fuel; opts: CardOpts }) {
  const { view, fuel, opts: o } = props
  const f = view.data?.fuels[fuel.key]
  const d = fmtDelta(f?.offset)
  const mine = fuel.id === view.my.id
  return (
    <VStack
      alignment="center"
      spacing={o.gap}
      padding={{ vertical: o.padV, horizontal: o.padH }}
      frame={o.width ? { width: o.width, height: o.height } : o.height ? { maxWidth: 'infinity', height: o.height } : { maxWidth: 'infinity', maxHeight: 'infinity' }}
      background={<RoundedRectangle cornerRadius={o.radius} style="continuous" fill={tint(fuel.hex, 0.13)} />}
      overlay={
        <RoundedRectangle
          cornerRadius={o.radius}
          style="continuous"
          stroke={{ shapeStyle: mine ? tint(fuel.hex, 0.55) : CARD_STROKE, strokeStyle: { lineWidth: mine ? 1.2 : 0.5 } }}
        />
      }
    >
      <HStack spacing={3}>
        <Circle fill={fuel.hex} frame={{ width: 5, height: 5 }} />
        <Text font={o.label} fontWeight="semibold" foregroundStyle={fuel.hex} lineLimit={1}>{fuel.label}</Text>
        {mine && !o.hideMine ? <Text font={8} fontWeight="medium" foregroundStyle="secondaryLabel" lineLimit={1}>常用</Text> : null}
      </HStack>
      <Text font={o.price} fontWeight="bold" fontDesign="rounded" monospacedDigit foregroundStyle="label" lineLimit={1} minScaleFactor={0.8}>
        {f && Number.isFinite(f.price) ? f.price.toFixed(2) : '--'}
      </Text>
      <Text font={o.delta} fontWeight="semibold" monospacedDigit foregroundStyle={d.color} lineLimit={1}>{d.text}</Text>
      {o.spark ? <Sparkline series={f?.series ?? []} color={fuel.hex} width={80} height={16} /> : null}
    </VStack>
  )
}

/** 中性玻璃信息卡 (倒计时 / 加满) */
function InfoCard(props: { radius: number; padV: number; padH: number; spacing: number; children?: any }) {
  return (
    <VStack
      alignment="leading"
      spacing={props.spacing}
      padding={{ vertical: props.padV, horizontal: props.padH }}
      frame={{ maxWidth: 'infinity', alignment: 'leading' }}
      background={<RoundedRectangle cornerRadius={props.radius} style="continuous" fill={CARD_FILL} />}
      overlay={<RoundedRectangle cornerRadius={props.radius} style="continuous" stroke={{ shapeStyle: CARD_STROKE, strokeStyle: { lineWidth: 0.5 } }} />}
    >
      {props.children}
    </VStack>
  )
}

function Header(props: { view: OilView; size?: number }) {
  const { view } = props
  const size = props.size ?? 13
  return (
    <HStack spacing={4} frame={{ maxWidth: 'infinity' }}>
      <Image systemName="fuelpump.fill" font={size - 1} foregroundStyle={GOLD} />
      <Text font={size} fontWeight="semibold" foregroundStyle="label" lineLimit={1}>{view.title}</Text>
      <Spacer minLength={4} />
      <Text font={10} monospacedDigit foregroundStyle={view.error ? GOLD : 'secondaryLabel'} lineLimit={1}>
        {`${view.error ? '缓存 · ' : ''}更新 ${view.data ? fmtTs(view.data.updatedAt) : '--'}`}
      </Text>
    </HStack>
  )
}

function CountdownRow(props: { view: OilView; barWidth: number; short?: boolean }) {
  const w = props.view.win
  const c = w ? (w.urgent ? UP : GOLD) : 'secondaryLabel'
  return (
    <HStack spacing={5}>
      <Image systemName="clock.fill" font={10} foregroundStyle={c as Color} />
      <Text font={10} fontWeight="semibold" foregroundStyle="label" lineLimit={1}>
        {w ? `下轮 ${props.short ? w.shortDate : w.dateStr}` : '下轮调价 待公布'}
      </Text>
      {w ? <ProgressBar progress={w.progress} color={w.urgent ? UP : GOLD} width={props.barWidth} /> : null}
      {w ? <Text font={10} fontWeight="semibold" foregroundStyle={c as Color} lineLimit={1}>{`${w.countdown}后`}</Text> : null}
    </HStack>
  )
}

function TrendRow(props: { view: OilView; short?: boolean }) {
  const t = props.view.trend
  if (!t) return <Text font={10} foregroundStyle="secondaryLabel"> </Text>
  return (
    <HStack spacing={3}>
      <Text font={10} fontWeight="medium" foregroundStyle="secondaryLabel" lineLimit={1}>{t.label === '预测' ? '下轮预测' : '较上次'}</Text>
      <Text font={10} fontWeight="bold" monospacedDigit foregroundStyle={toneColor(t.tone)} lineLimit={1}>
        {props.short ? t.text.replace(' 元/升', '').replace(' ', '') : t.text}
      </Text>
    </HStack>
  )
}

function TankRow(props: { view: OilView; preferPred?: boolean }) {
  const { view } = props
  const tk = tankInfo(view)
  if (!tk) return <Text font={10} foregroundStyle="secondaryLabel"> </Text>
  const pr = view.data?.pred
  if (props.preferPred && pr?.kind === 'updown' && pr.minV !== undefined && pr.maxV !== undefined) {
    const lo = (pr.minV * view.tank).toFixed(1)
    const hi = (pr.maxV * view.tank).toFixed(1)
    return (
      <HStack spacing={4}>
        <Image systemName="drop.fill" font={10} foregroundStyle={view.my.hex} />
        <Text font={10} fontWeight="medium" monospacedDigit foregroundStyle="label" lineLimit={1}>{`${view.my.label}加满 ${view.tank}L ¥${tk.full.toFixed(1)}`}</Text>
        <Text font={10} fontWeight="medium" monospacedDigit foregroundStyle={pr.up ? UP : DOWN} lineLimit={1} minScaleFactor={0.8}>
          {`· 下轮预计${pr.up ? '多花' : '省'} ¥${lo === hi ? lo : `${lo}-${hi}`}`}
        </Text>
      </HStack>
    )
  }
  const diff = tk.diff ? `${tk.diff > 0 ? '多花' : '省'} ¥${Math.abs(tk.diff).toFixed(1)}` : '与上次持平'
  return (
    <HStack spacing={4}>
      <Image systemName="drop.fill" font={10} foregroundStyle={view.my.hex} />
      <Text font={10} fontWeight="medium" monospacedDigit foregroundStyle="label" lineLimit={1}>{`${view.my.label}加满 ${view.tank}L ¥${tk.full.toFixed(1)}`}</Text>
      <Text font={10} fontWeight="medium" monospacedDigit foregroundStyle={tk.diff > 0 ? UP : tk.diff < 0 ? DOWN : 'secondaryLabel'} lineLimit={1} minScaleFactor={0.8}>
        {`· 本轮${diff}`}
      </Text>
    </HStack>
  )
}

// ────────────────────────────────────────────────────────────
// 根视图: 桌面走系统材质, App 预览自己画 regularMaterial 底 + 圆角
// ────────────────────────────────────────────────────────────
function Root(props: { inApp?: boolean; padding: number | { horizontal: number; vertical: number }; spacing: number; children?: any }) {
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
        overlay={<RoundedRectangle cornerRadius={22} stroke={{ shapeStyle: 'separator', strokeStyle: { lineWidth: 0.5 } }} />}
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

function Small(props: { view: OilView; inApp?: boolean }) {
  const { view } = props
  // 小号卡窄, 「常用」二字挤截油号, 隐藏文字只留描边标识
  // 本地修正，同步保留: 小号四卡内容高 54.5>分配 46.4, 降 label9/price13/delta8/padV3 → 约 44
  const o: CardOpts = { label: 9, price: 13, delta: 8, padV: 3, padH: 3, gap: 1, radius: 10, hideMine: true }
  return (
    <Root inApp={props.inApp} padding={11} spacing={6}>
      <HStack spacing={4} frame={{ maxWidth: 'infinity' }}>
        <Image systemName="fuelpump.fill" font={11} foregroundStyle={GOLD} />
        <Text font={12} fontWeight="semibold" foregroundStyle="label" lineLimit={1}>{view.title}</Text>
        <Spacer minLength={4} />
        <Text font={9} monospacedDigit foregroundStyle={view.error ? GOLD : 'secondaryLabel'} lineLimit={1}>
          {view.data ? fmtTs(view.data.updatedAt).slice(6) : ''}
        </Text>
      </HStack>
      <VStack spacing={5} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <HStack spacing={5} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
          {FUELS.slice(0, 2).map(f => <PriceCard key={f.id} view={view} fuel={f} opts={o} />)}
        </HStack>
        <HStack spacing={5} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
          {FUELS.slice(2).map(f => <PriceCard key={f.id} view={view} fuel={f} opts={o} />)}
        </HStack>
      </VStack>
      <HStack spacing={3}>
        <Image systemName="clock.fill" font={9} foregroundStyle={view.win?.urgent ? UP : GOLD} />
        <Text font={9} fontWeight="semibold" foregroundStyle={view.win?.urgent ? UP : 'secondaryLabel'} lineLimit={1} minScaleFactor={0.8}>
          {view.win ? `${view.win.shortDate} 调价 · ${view.win.countdown}后` : '下轮调价 待公布'}
        </Text>
      </HStack>
    </Root>
  )
}

function Medium(props: { view: OilView; inApp?: boolean }) {
  const { view } = props
  // 四框固定等宽: maxWidth infinity 会按内容理想宽分配 (92常用/98五位价更宽), 故写死
  // 338 - 左右 padding 24 - 间距 18 = 296, 每框 74
  const o: CardOpts = { label: 10, price: 19, delta: 10, padV: 7, padH: 4, gap: 2, radius: 12, height: 66, width: 74 }
  return (
    <Root inApp={props.inApp} padding={{ horizontal: 12, vertical: 10 }} spacing={6}>
      <Header view={view} />
      <HStack spacing={6} frame={{ maxWidth: 'infinity' }}>
        {FUELS.map(f => <PriceCard key={f.id} view={view} fuel={f} opts={o} />)}
      </HStack>
      {/* 本地修正，同步保留: 中号余量仅 2.7pt, 信息卡 padV 6→5 省 2pt */}
      <InfoCard radius={12} padV={5} padH={9} spacing={4}>
        <HStack spacing={4} frame={{ maxWidth: 'infinity' }}>
          <CountdownRow view={view} barWidth={40} short />
          <Spacer minLength={4} />
          <TrendRow view={view} short />
        </HStack>
        <TankRow view={view} preferPred />
      </InfoCard>
    </Root>
  )
}

function Large(props: { view: OilView; inApp?: boolean }) {
  const { view } = props
  const o: CardOpts = { label: 11, price: 21, delta: 10, padV: 5, padH: 6, gap: 2, radius: 14, height: 88, spark: true }
  const tk = tankInfo(view)
  const pr = view.data?.pred
  return (
    <Root inApp={props.inApp} padding={14} spacing={8}>
      <Header view={view} size={14} />
      <HStack spacing={8} frame={{ maxWidth: 'infinity' }}>
        {FUELS.slice(0, 2).map(f => <PriceCard key={f.id} view={view} fuel={f} opts={o} />)}
      </HStack>
      <HStack spacing={8} frame={{ maxWidth: 'infinity' }}>
        {FUELS.slice(2).map(f => <PriceCard key={f.id} view={view} fuel={f} opts={o} />)}
      </HStack>
      <InfoCard radius={14} padV={8} padH={12} spacing={5}>
        <CountdownRow view={view} barWidth={90} />
        <HStack spacing={4} frame={{ maxWidth: 'infinity' }}>
          <TrendRow view={view} />
          <Spacer minLength={4} />
          <Image systemName="drop.fill" font={9} foregroundStyle={view.my.hex} />
          <Text font={10} fontWeight="medium" foregroundStyle="secondaryLabel" lineLimit={1}>{`加满 ${view.tank}L`}</Text>
        </HStack>
        <HStack spacing={4} frame={{ maxWidth: 'infinity' }}>
          {FUELS.map(fu => {
            const f = view.data?.fuels[fu.key]
            return (
              <VStack key={fu.id} alignment="center" spacing={1} frame={{ maxWidth: 'infinity' }}>
                <Text font={9} fontWeight="semibold" foregroundStyle={fu.hex} lineLimit={1}>{fu.label}</Text>
                <Text font={12} fontWeight="bold" fontDesign="rounded" monospacedDigit foregroundStyle="label" lineLimit={1} minScaleFactor={0.8}>
                  {f && Number.isFinite(f.price) ? `¥${(f.price * view.tank).toFixed(0)}` : '--'}
                </Text>
              </VStack>
            )
          })}
        </HStack>
        <HStack spacing={3}>
          <Image systemName="drop.fill" font={9} foregroundStyle={view.my.hex} />
          <Text font={10} fontWeight="medium" foregroundStyle="label" lineLimit={1}>{view.my.label}</Text>
          {tk ? (
            <Text font={10} fontWeight="medium" monospacedDigit foregroundStyle={tk.diff > 0 ? UP : tk.diff < 0 ? DOWN : 'secondaryLabel'} lineLimit={1}>
              {tk.diff ? `本轮${tk.diff > 0 ? '多花' : '省'} ¥${Math.abs(tk.diff).toFixed(1)}` : '本轮持平'}
            </Text>
          ) : null}
          {pr?.kind === 'updown' && pr.minV !== undefined && pr.maxV !== undefined ? (
            <Text font={10} fontWeight="medium" monospacedDigit foregroundStyle={pr.up ? UP : DOWN} lineLimit={1}>
              {`· 下轮预计${pr.up ? '多花' : '省'} ¥${(pr.minV * view.tank).toFixed(1) === (pr.maxV * view.tank).toFixed(1) ? (pr.minV * view.tank).toFixed(1) : `${(pr.minV * view.tank).toFixed(1)}-${(pr.maxV * view.tank).toFixed(1)}`}`}
            </Text>
          ) : null}
          <Spacer minLength={0} />
        </HStack>
      </InfoCard>
      <Spacer minLength={0} />
    </Root>
  )
}

function ErrorView(props: { view: OilView; inApp?: boolean; family: Family }) {
  const { view, family } = props
  if (family === 'accessoryInline') return <Text lineLimit={1}>⛽ 油价加载失败</Text>
  if (family === 'accessoryCircular') {
    return (
      <ZStack>
        <AccessoryWidgetBackground />
        <VStack spacing={0}>
          <Image systemName="fuelpump.fill" font={12} />
          <Text font={13} fontWeight="bold" lineLimit={1}>--</Text>
        </VStack>
      </ZStack>
    )
  }
  if (family === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" spacing={2} frame={{ maxWidth: 'infinity', maxHeight: 'infinity', alignment: 'leading' }}>
        <Text font={11} fontWeight="semibold" lineLimit={1}>{view.title}</Text>
        <Text font={10} lineLimit={2}>油价加载失败</Text>
      </VStack>
    )
  }
  return (
    <Root inApp={props.inApp} padding={14} spacing={6}>
      <Header view={view} />
      <Spacer minLength={0} />
      <VStack spacing={4} frame={{ maxWidth: 'infinity' }}>
        <Image systemName="exclamationmark.triangle.fill" font={20} foregroundStyle={GOLD} />
        <Text font={14} fontWeight="semibold" foregroundStyle="label" lineLimit={1}>油价加载失败</Text>
        <Text font={10} foregroundStyle="secondaryLabel" multilineTextAlignment="center" lineLimit={3}>{view.error || ''}</Text>
      </VStack>
      <Spacer minLength={0} />
    </Root>
  )
}

// ────────────────────────────────────────────────────────────
// 锁屏
// ────────────────────────────────────────────────────────────
function LockInline(props: { view: OilView; inApp?: boolean }) {
  const { view } = props
  const f = view.data?.fuels[view.my.key]
  const price = f && Number.isFinite(f.price) ? f.price.toFixed(2) : '--'
  const d = fmtDelta(f?.offset)
  const when = view.win ? `${view.win.countdown}后调价` : '调价待公布'
  const text = `⛽ ${view.my.label} ${price} ${d.text} · ${when}`
  if (props.inApp) {
    return (
      <Text lineLimit={1} foregroundStyle="#FFFFFF" padding={8} background={<RoundedRectangle cornerRadius={8} fill="#3A3A3C" />}>{text}</Text>
    )
  }
  return <Text lineLimit={1}>{text}</Text>
}

function LockCircular(props: { view: OilView; inApp?: boolean }) {
  const { view } = props
  const f = view.data?.fuels[view.my.key]
  const price = f && Number.isFinite(f.price) ? f.price.toFixed(2) : '--'
  const body = (
    <ZStack>
      <AccessoryWidgetBackground />
      <VStack spacing={0}>
        <Image systemName="fuelpump.fill" font={12} foregroundStyle={props.inApp ? '#FFFFFF' : undefined} />
        <Text font={13} fontWeight="bold" fontDesign="rounded" monospacedDigit lineLimit={1} minScaleFactor={0.6} foregroundStyle={props.inApp ? '#FFFFFF' : undefined}>{price}</Text>
        <Text font={8} fontWeight="medium" lineLimit={1} foregroundStyle={props.inApp ? 'rgba(255,255,255,0.78)' : undefined}>{view.my.label}</Text>
      </VStack>
    </ZStack>
  )
  if (!props.inApp) return body
  return (
    <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background={<RoundedRectangle cornerRadius={38} fill="#3A3A3C" />} clipShape={{ type: 'rect', cornerRadius: 38 }}>
      {body}
    </ZStack>
  )
}

function LockRectangular(props: { view: OilView; inApp?: boolean }) {
  const { view } = props
  const prices = FUELS.slice(0, 3)
    .map(fu => {
      const x = view.data?.fuels[fu.key]
      return `${fu.label.replace('号', '')} ${x && Number.isFinite(x.price) ? x.price.toFixed(2) : '--'}`
    })
    .join('  ')
  const fg = props.inApp ? '#FFFFFF' : undefined
  const dim = props.inApp ? 'rgba(255,255,255,0.78)' : undefined
  const body = (
    <VStack
      alignment="leading"
      spacing={2}
      padding={props.inApp ? { horizontal: 10 } : 0}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity', alignment: 'leading' }}
    >
      <HStack spacing={4}>
        <Image systemName="fuelpump.fill" font={11} foregroundStyle={fg} />
        <Text font={11} fontWeight="semibold" lineLimit={1} foregroundStyle={fg}>{view.title}</Text>
      </HStack>
      <Text font={11} fontWeight="medium" monospacedDigit lineLimit={1} minScaleFactor={0.85} foregroundStyle={fg}>{prices}</Text>
      <Text font={10} fontWeight="medium" lineLimit={1} minScaleFactor={0.85} foregroundStyle={dim}>
        {view.win ? `${view.win.dateStr} 调价 · ${view.win.countdown}后` : '下轮调价 待公布'}
      </Text>
    </VStack>
  )
  if (!props.inApp) return body
  return (
    <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} background={<RoundedRectangle cornerRadius={14} fill="#3A3A3C" />} clipShape={{ type: 'rect', cornerRadius: 14 }}>
      {body}
    </ZStack>
  )
}

/** 按尺寸画小组件; App 预览传 inApp, 桌面不传 */
export function OilWidgetView(props: { view: OilView; family: Family; inApp?: boolean }) {
  const { view, family, inApp } = props
  if (!view.data) return <ErrorView view={view} family={family} inApp={inApp} />
  if (family === 'accessoryInline') return <LockInline view={view} inApp={inApp} />
  if (family === 'accessoryCircular') return <LockCircular view={view} inApp={inApp} />
  if (family === 'accessoryRectangular') return <LockRectangular view={view} inApp={inApp} />
  if (family === 'systemSmall') return <Small view={view} inApp={inApp} />
  if (family === 'systemLarge' || family === 'systemExtraLarge') return <Large view={view} inApp={inApp} />
  return <Medium view={view} inApp={inApp} />
}

// ────────────────────────────────────────────────────────────
// App 页面 (设置页): 系统底色 + 液态玻璃卡片, 同 sanwang/kit.tsx
// ────────────────────────────────────────────────────────────
const HAS_GLASS = Number((Device.systemVersion || '0').split('.')[0]) >= 26
const RADIUS = HAS_GLASS ? 26 : 12
const MARGIN = HAS_GLASS ? 20 : 16

export function AppPage(props: { title: string; bar?: any; children?: any }) {
  return (
    <ScrollView
      navigationTitle={props.title}
      navigationBarTitleDisplayMode="large"
      toolbar={props.bar}
      background={<Rectangle fill="systemGroupedBackground" ignoresSafeArea />}
    >
      <VStack alignment="leading" spacing={22} padding={{ horizontal: MARGIN, vertical: 12 }}>{props.children}</VStack>
    </ScrollView>
  )
}

export function GlassCard(props: { inner?: number; children?: any }) {
  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={props.inner ?? 0}
      frame={{ maxWidth: 'infinity', alignment: 'topLeading' }}
      {...(HAS_GLASS
        ? { glassEffect: { type: 'rect', cornerRadius: RADIUS } }
        : { background: <RoundedRectangle cornerRadius={RADIUS} style="continuous" fill="regularMaterial" /> })}
    >
      {props.children}
    </VStack>
  )
}

/** 小标题 + 一张卡片 + 说明; 行之间自动加分隔线 */
export function SectionBlock(props: { title?: string; note?: string; children?: any }) {
  const rows = (Array.isArray(props.children) ? props.children : [props.children]).flat().filter(Boolean)
  return (
    <VStack alignment="leading" spacing={8}>
      {props.title ? <Text font={13} foregroundStyle="secondaryLabel" padding={{ leading: MARGIN }}>{props.title}</Text> : null}
      <GlassCard>
        {rows.flatMap((row: any, i: number) => (i ? [<Rectangle fill="separator" frame={{ height: 0.5 }} padding={{ leading: 56 }} />, row] : [row]))}
      </GlassCard>
      {props.note ? <Text font={12} foregroundStyle="secondaryLabel" padding={{ horizontal: MARGIN }}>{props.note}</Text> : null}
    </VStack>
  )
}

export function AppButton(props: { title: string; icon?: string; action: () => void; disabled?: boolean }) {
  return (
    <Button
      title={props.title}
      systemImage={props.icon}
      buttonStyle={HAS_GLASS ? 'glass' : 'bordered'}
      controlSize="small"
      disabled={props.disabled}
      action={props.action}
    />
  )
}
