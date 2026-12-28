/**
 * SGCC 国家电网电量小组件 —— Scripting 移植版。
 *
 * 移植（Scripting 版）：SylvanRoe · telegram: @Air_QT
 *维护：jpcnmm · telegram: @jpcnmm
 *
 * 原作者（原 Scriptable 脚本）声明：
 * @author: 脑瓜
 * @feedback: https://t.me/Scriptable_CN
 * telegram: @anker1209
 * version: 2.3.4
 * update: 2026/10/14
 * 原创UI，修改套用请注明来源
 * 数据接口：网上国网 App 3.2.3 官方直连（SM2/SM3/SM4 + Turing 设备令牌），
 * 移植自 Scriptable SGCC.js v2.3.4，无需 wsgw 重写与代理工具。
 *
 * 附：原脚本头部（Scriptable 专用，Scripting 中不生效，仅留档）——
 *   // Variables used by Scriptable.
 *   // These must be at the very top of the file. Do not edit.
 *   // icon-color: teal; icon-glyph: project-diagram;
 *
 * 免责声明：
 *   1. 本仓库中涉及任何解锁和解密分析的脚本仅用于资源共享和学习研究，不能保证其合法性、准确性、完整性和有效性，请根据情况自行判断。
 *   2. 本仓库内的任何内容禁止在中华人民共和国境内平台公开传播。
 *   3. 请勿将本仓库内的任何内容用于商业或非法目的，否则后果自负。
 *   4. 如果任何单位或个人认为该项目的脚本可能涉嫌侵犯其权利，则应及时通知并提供身份证明、所有权证明，我将在收到认证文件后删除相关脚本。
 *   5. 对任何本仓库中包含的脚本在使用中可能出现的问题概不负责，包括但不限于由任何脚本错误导致的任何损失或损害。
 *   6. 您必须在下载后的24小时内从计算机或手机中完全删除以上内容。
 *   7. 以任何方式查看此项目的人或直接或间接使用该项目的任何脚本的使用者都应仔细阅读此声明。保留随时更改或补充此免责声明的权利。一旦使用并复制了任何本仓库相关脚本或其他内容，则视为您已接受此免责声明。
 *
 * 补充说明：
 *   本仓库内的脚本不允许商业用途，但可以用于学习和研究，转载请保留原作者署名。
 */
import {
  Script,
  Widget,
  VStack,
  HStack,
  ZStack,
  Text,
  Image,
  Spacer,
  Rectangle,
  UnevenRoundedRectangle,
  RoundedRectangle,
  Circle,
  type DynamicShapeStyle,
  type ShapeStyle,
} from 'scripting'
import { getBillData } from './lib/api'
import { loadSettings } from './lib/store'
import {
  recentDays,
  describeCacheAge,
  shortTime,
  resolveAccountIndex,
  formatDayLabel,
} from './lib/calc'
import { applyStylePreset, type BillViewModel, type SGCCSettings, type MetricKey, type RowDisplayMode } from './lib/types'

let settings = loadSettings()  // 原始设置; 样式按尺寸在 WidgetView 里解析 (小/中/大各一套)

/** 小组件尺寸: 大/中/小 + 锁屏, 按 Widget.family 分发布局 (本地修正, 同步保留) */
type Family = 'systemSmall' | 'systemMedium' | 'systemLarge' | 'systemExtraLarge' | 'accessoryCircular' | 'accessoryRectangular' | 'accessoryInline'
const FAMILY = (Widget.family || 'systemMedium') as Family

/** 深浅色自适应 */
// 本地修正，同步保留: 系统液态玻璃, 根/左栏走 regularMaterial (Clear/Tinted 下系统换玻璃), 不再实色盖住
const bg = 'regularMaterial' as const
const labelColor: DynamicShapeStyle = { light: '#5F5F66', dark: '#A7A7AE' }
const valueColor: DynamicShapeStyle = { light: '#1C1C1E', dark: '#F2F2F7' }
const dividerColor: DynamicShapeStyle = { light: '#00000014', dark: '#FFFFFF14' }
const sepGray: DynamicShapeStyle = { light: 'rgba(120,120,120,0.35)', dark: 'rgba(180,180,180,0.28)' }
// 本地修正，同步保留: 红绿小字按深浅色分开取色, 浅色压暗/深色提亮, 对比度均 >=4.5:1
const overdueColor: DynamicShapeStyle = { light: '#B42318', dark: '#FF7A6B' }
/** 同比上涨：红 */
const riseColor: DynamicShapeStyle = { light: '#B42318', dark: '#FF7A6B' }
/** 同比下降：绿 */
const fallColor: DynamicShapeStyle = { light: '#137333', dark: '#5BD97A' }
// 超出百分比和度数数字与上涨红同口径, 不再用弱化红 (对比不足)
const exceedTextColor: DynamicShapeStyle = { light: '#B42318', dark: '#FF7A6B' }

let chartColor = settings.chartColor as ShapeStyle
let accentColor = settings.accentColor as ShapeStyle

/** 国网 logo 图源（参照原脚本 getLogo 默认图源） */
const LOGO_URL = 'https://raw.githubusercontent.com/anker1209/icon/main/gjdw.png'

/** 组件实际宽度（根据设备自适应） */
const WIDGET_WIDTH = Widget.displaySize?.width ?? 329
/** 左侧面板宽度 */
const PANEL_WIDTH = 124
/** 右面板左右内边距合计 (leading 14 + trailing 20; 此前写 30 使阶梯条恒超宽 4pt) */
const RIGHT_PADDING = 34
/** 右面板内可用宽度 */
const RIGHT_INNER = WIDGET_WIDTH - PANEL_WIDTH - RIGHT_PADDING
/** 阶梯条宽度 = 右面板内可用宽度 */
const BAR_WIDTH = RIGHT_INNER

/** 把 #rrggbb 颜色向白色混合 amount（0~1），返回更浅的 6 位 hex */
function lightenHex(hex: string, amount: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex
  const c = (i: number) => parseInt(hex.slice(i + 1, i + 3), 16)
  const mix = (v: number) => Math.round(v + (255 - v) * amount)
  const to2 = (v: number) => v.toString(16).padStart(2, '0')
  return `#${to2(mix(c(0)))}${to2(mix(c(2)))}${to2(mix(c(4)))}`
}

/** 把 #rrggbb 颜色向黑色混合 amount（0~1），返回更深的 6 位 hex */
function darkenHex(hex: string, amount: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex
  const c = (i: number) => parseInt(hex.slice(i + 1, i + 3), 16)
  const mix = (v: number) => Math.round(v * (1 - amount))
  const to2 = (v: number) => v.toString(16).padStart(2, '0')
  return `#${to2(mix(c(0)))}${to2(mix(c(2)))}${to2(mix(c(4)))}`
}

// 阶梯条配色：三组颜色，对应三个区域
// 区域1：0→step2（第一阶梯），区域2：step2→step3（第二阶梯），区域3：超出step3（第三阶梯+超出段）
let chartHex = settings.chartColor
// 色调混合：将 hex 颜色向目标色混合指定比例
function blendHex(hex: string, target: string, ratio: number): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex) || !/^#[0-9a-fA-F]{6}$/.test(target)) return hex
  const c = (s: string, i: number) => parseInt(s.slice(i + 1, i + 3), 16)
  const mix = (a: number, b: number) => Math.round(a + (b - a) * ratio)
  const to2 = (v: number) => v.toString(16).padStart(2, '0')
  return `#${to2(mix(c(hex, 0), c(target, 0)))}${to2(mix(c(hex, 2), c(target, 2)))}${to2(mix(c(hex, 4), c(target, 4)))}`
}
// 三组颜色：绿→黄→橙，纯色不混合基色，颜色鲜明
let zone1Color = '#248A3D' as ShapeStyle  // 区域1（第一阶梯，绿色；压暗保浅色对比）
const zone2Color = '#9A7600' as ShapeStyle  // 区域2（第二阶梯，暗黄色）
const zone3Color = '#B35400' as ShapeStyle  // 区域3（第三阶梯+超出，暗橙色）
// 各区域剩余段底槽: 浅色只提亮约一半、深色压暗, 保证底槽在两种背景上都看得见
// (此前统一提亮 0.6, 浅色下与背景对比仅约 1.4:1, 近乎隐形)
const trackOf = (hex: string): DynamicShapeStyle => ({
  light: lightenHex(hex, 0.45),
  dark: darkenHex(hex, 0.3),
})
let zone1Remain: DynamicShapeStyle = trackOf(zone1Color as string)
const zone2Remain: DynamicShapeStyle = trackOf(zone2Color as string)
const zone3Remain: DynamicShapeStyle = trackOf(zone3Color as string)
// 图表色派生: 柱体/纯色阶梯浅色压暗保对比, 近日用电文字再压一档达 4.5:1
let chartFillColor: DynamicShapeStyle = { light: darkenHex(chartHex, 0.22), dark: lightenHex(chartHex, 0.08) }
let chartTextColor: DynamicShapeStyle = { light: darkenHex(chartHex, 0.38), dark: lightenHex(chartHex, 0.18) }
let pureTrackColor: DynamicShapeStyle = { light: lightenHex(chartHex, 0.3), dark: darkenHex(chartHex, 0.32) }
let chartTickColor: DynamicShapeStyle = { light: darkenHex(chartHex, 0.12), dark: lightenHex(chartHex, 0.28) }

/** 数值 + 单位的一组展示 */
function Metric({
  label,
  value,
  unit,
  align = 'leading',
  highlight = false,
}: {
  label: string
  value: string
  unit: string
  align?: 'leading' | 'trailing'
  highlight?: boolean
}) {
  return (
    <VStack alignment={align} spacing={1}>
      <Text font={11} fontWeight="semibold" foregroundStyle={labelColor}>
        {label}
      </Text>
      <HStack alignment="firstTextBaseline" spacing={1.5}>
        {/* 本地修正，同步保留: 大数值 (如年度电费 12345.67) 无缩放会挤爆右栏双指标, 限 1 行可缩 */}
        <Text
          font={17}
          fontWeight="medium"
          fontDesign="rounded"
          foregroundStyle={highlight ? overdueColor : valueColor}
          lineLimit={1}
          minScaleFactor={0.75}
        >
          {value}
        </Text>
        <Text font={9} fontWeight="semibold" foregroundStyle={labelColor}>
          {unit}
        </Text>
      </HStack>
    </VStack>
  )
}

/** 近日用电柱状图（参照原 Scriptable 脚本 chartBar 方法）
 *  原脚本画布参数：柱宽 8、间距 10、高 50、圆角 4，经 scale≈0.63 缩放后
 *  → 柱宽 ≈5pt、间距 ≈6pt、高 ≈31pt、圆角 ≈2pt
 *  柱子间距固定不变，图表宽度 = n×5 + (n-1)×6，随选择天数自然增长
 *  桌面组件不执行 VStack/ZStack 的 frame width，但执行 Rectangle 的 frame width
 *  和 HStack spacing，因此实际宽度由柱宽 + 固定间距撑开 */
const BAR_W = 5        // 单根柱子宽度（pt）
const BAR_GAP = 6     // 柱子间距（pt），固定不变
const CHART_H = 31    // 柱状图最大柱高（pt），盒高由内容自然撑开
const CORNER_R = 2    // 圆角半径 = BAR_W / 2

/** 显示度数时的数值标签字号 */
const VALUE_FONT = 10
/** 显示度数时数值标签与柱顶的间距 */
const VALUE_GAP = 1

/** 柱底日期区间小字字号 */
const DATE_FONT = 9
/** 日期文字（MM.DD）单元格宽度（bold 字重需更宽，避免被截断） */
const DateCellW = 30
/** 日期行与柱底的间距 */
const DATE_GAP = 2

function DayChart({ data, days, chartH = CHART_H, maxWidth, fillWidth = false }: { data: BillViewModel['dayElePq']; days?: number; chartH?: number; maxWidth?: number; fillWidth?: boolean }) {
  const bars = recentDays(data, days ?? settings.dayAmount)
  const n = bars.length
  // 是否在柱顶标注度数：需开启且天数 ≤ 7
  const showValues = settings.showChartValues && n <= 7
  // 是否在柱底显示日期区间
  const showRange = settings.showChartDateRange
  const budget = Math.max(maxWidth ?? RIGHT_INNER, 40)
  if (n === 0) {
    return (
      <Text font={11} fontWeight="semibold" foregroundStyle={labelColor} frame={{ width: budget }}>
        暂无用电数据
      </Text>
    )
  }
  // 本地修正，同步保留: 图表按可用宽度自适应 —— 天数多 (12/14 天) 或显示度数时
  // 先收间距、再收单项宽, 保证不挤爆对侧指标; 大号 fillWidth 时反向撑满可用宽。
  let gap = showValues ? 3 : BAR_GAP
  let itemW = showValues ? 16 : BAR_W
  let barW = BAR_W
  const naturalW = n * itemW + (n - 1) * gap
  if (fillWidth && naturalW < budget && n > 1) {
    barW = Math.min(9, Math.max(BAR_W, budget / (n * 1.7)))
    itemW = Math.max(itemW, barW)
    gap = Math.min(12, Math.max(gap, (budget - n * itemW) / (n - 1)))
    if (n * itemW + (n - 1) * gap < budget) {
      itemW = Math.min(12, (budget - (n - 1) * gap) / n)
      barW = Math.min(9, itemW)
    }
  } else if (naturalW > budget && n > 1) {
    gap = Math.max(2, Math.min(gap, (budget - n * itemW) / (n - 1)))
    if (n * itemW + (n - 1) * gap > budget) {
      itemW = (budget - (n - 1) * gap) / n
      barW = Math.min(BAR_W, itemW)
    }
  }
  // 日期区间两端标签各需约 28pt: 图表太窄时先把间距撑到能容纳两端标签
  if (showRange && n > 1 && budget >= 60 && n * itemW + (n - 1) * gap < 60) {
    gap = (60 - n * itemW) / (n - 1)
  }
  const chartWidth = n * itemW + (n - 1) * gap
  const dateLabelW = Math.min(28, chartWidth / 2)

  const max = Math.max(...bars.map(b => b.elePq), 0.01)
  const barMaxH = chartH
  const first = bars[0].label
  const last = bars[n - 1].label
  const fmt = (l: string) =>
    first.slice(0, 4) === last.slice(0, 4) ? formatDayLabel(l).replace('-', '.') : l
  const firstText = fmt(first)
  const lastText = fmt(last)

  return (
    <ZStack alignment="bottomLeading" frame={{ width: chartWidth }}>
      <VStack alignment="leading" spacing={0}>
        <HStack alignment="bottom" spacing={gap}>
          {bars.map((item) => {
            const ratio = item.elePq / max
            const h = Math.max(ratio * barMaxH, 2)
            return (
              <VStack key={item.label} alignment="center" spacing={VALUE_GAP} frame={{ width: itemW }}>
                {showValues ? (
                  <Text font={showRange || itemW < 14 ? 9 : VALUE_FONT} fontWeight="semibold" foregroundStyle={labelColor} lineLimit={1} minScaleFactor={0.7} frame={{ width: itemW, alignment: 'center' }}>
                    {Math.round(item.elePq)}
                  </Text>
                ) : null}
                <Rectangle
                  fill={chartFillColor}
                  frame={{ width: barW, height: h }}
                  clipShape={{ type: 'rect', cornerRadius: Math.min(CORNER_R, barW / 2) }}
                />
              </VStack>
            )
          })}
        </HStack>
        {/* 柱底日期: 首标签左对齐、末标签右对齐向内展开, 不再向图表外溢出 */}
        {showRange ? (
          <HStack spacing={gap} padding={{ top: DATE_GAP }}>
            {bars.map((item, idx) => {
              const isFirst = idx === 0
              const isLast = idx === n - 1 && n > 1
              return (
                <VStack key={item.label} alignment={isLast ? 'trailing' : 'leading'} frame={{ width: itemW, height: DATE_FONT + 2 }}>
                  {(isFirst || isLast) && (
                    <Text
                      font={DATE_FONT}
                      fontWeight="bold"
                      foregroundStyle={labelColor}
                      lineLimit={1}
                      minScaleFactor={0.8}
                      frame={{ width: dateLabelW, alignment: isLast ? 'trailing' : 'leading' }}
                    >
                      {isFirst ? firstText : lastText}
                    </Text>
                  )}
                </VStack>
              )
            })}
          </HStack>
        ) : null}
      </VStack>
    </ZStack>
  )
}

/** 月度用电柱状图 (大号下半专用): 上半已含近日图表时改显近 12 月, 避免同图重复 */
function MonthChart({ vm, chartH, maxWidth }: { vm: BillViewModel; chartH: number; maxWidth: number }) {
  const bars = [...vm.monthElePq]
    .sort((a, b) => (a.label < b.label ? -1 : a.label > b.label ? 1 : 0))
    .slice(-12)
  const n = bars.length
  const avg = n > 0 ? bars.reduce((sum, b) => sum + b.elePq, 0) / n : 0
  const max = Math.max(...bars.map(b => b.elePq), 0.01)
  let barW = Math.min(10, Math.max(6, maxWidth / Math.max(n * 1.8, 1)))
  let gap = n > 1 ? Math.min(12, Math.max(4, (maxWidth - n * barW) / (n - 1))) : 0
  if (n > 1 && n * barW + (n - 1) * gap < maxWidth && gap >= 12) {
    barW = Math.min(12, (maxWidth - (n - 1) * gap) / n)
  }
  const chartWidth = n > 0 ? n * barW + (n - 1) * gap : maxWidth
  const fmtMonth = (l: string) => (l.length === 6 ? `${l.slice(2, 4)}.${l.slice(4, 6)}` : l)
  return (
    <HStack alignment="bottom" spacing={0} frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading" spacing={1}>
        <Text font={11} fontWeight="semibold" foregroundStyle={labelColor} lineLimit={1}>
          月度用电
        </Text>
        <HStack alignment="firstTextBaseline" spacing={1}>
          <Text font={18} fontWeight="semibold" fontDesign="rounded" foregroundStyle={chartTextColor} lineLimit={1} minScaleFactor={0.75}>
            {avg.toFixed(0)}
          </Text>
          <Text font={10} fontWeight="semibold" foregroundStyle={labelColor}>
            度/月
          </Text>
        </HStack>
      </VStack>
      <Spacer minLength={8} />
      <VStack alignment="leading" spacing={0} frame={{ width: chartWidth }}>
        <HStack alignment="bottom" spacing={gap}>
          {bars.map((item) => (
            <Rectangle
              key={item.label}
              fill={chartFillColor}
              frame={{ width: barW, height: Math.max((item.elePq / max) * chartH, 2) }}
              clipShape={{ type: 'rect', cornerRadius: Math.min(3, barW / 2) }}
            />
          ))}
        </HStack>
        <HStack spacing={gap} padding={{ top: DATE_GAP }}>
          {bars.map((item, idx) => {
            const isFirst = idx === 0
            const isLast = idx === n - 1 && n > 1
            return (
              <VStack key={item.label} alignment={isLast ? 'trailing' : 'leading'} frame={{ width: barW, height: DATE_FONT + 2 }}>
                {(isFirst || isLast) && (
                  <Text font={DATE_FONT} fontWeight="bold" foregroundStyle={labelColor} lineLimit={1} minScaleFactor={0.8} frame={{ width: Math.min(30, chartWidth / 2), alignment: isLast ? 'trailing' : 'leading' }}>
                    {fmtMonth(item.label)}
                  </Text>
                )}
              </VStack>
            )
          })}
        </HStack>
      </VStack>
    </HStack>
  )
}

/**
 * 阶梯用电可视化：
 * - 横向长条：深绿已用 + 浅绿总范围
 * - 垂直刻度竖线把条分成 3 段电价区间
 * - 圆形滑块定位当前用电位置
 * - 上方文字标注 "阶梯电量" + "第N阶梯·xx%"
 */
function StepRow({ step, yearUsage, barStyle, barWidth = BAR_WIDTH }: { step: BillViewModel['step']; yearUsage: number; barStyle: '三色' | '纯色'; barWidth?: number }) {
  const { step2, step3, isOverLimit, maxScale } = step

  const BAR_HEIGHT = 8
  const TICK_WIDTH = 2
  const TICK_HEIGHT = 12
  const SLIDER_SIZE = 12

  // 进度条缩放上限：不超出时=step3，超出时=usage（动态扩展）
  const scale = maxScale

  // 各段宽度
  const seg1W = (step2 / scale) * barWidth   // 第一档段宽
  const seg2W = ((step3 - step2) / scale) * barWidth  // 第二档段宽
  const seg3W = ((step3 - 0) / scale) * barWidth - seg1W - seg2W // 第三档段宽（不超出时到 barWidth）
  const exceedW = isOverLimit ? ((step.usage - step3) / scale) * barWidth : 0 // 超出段宽

  // 已用比例
  const usageRatio = Math.max(0, Math.min(step.usage / scale, 1))
  const usedWidth = Math.max(usageRatio * barWidth, 2)

  // 刻度竖线 X 位置
  const tick2X = (step2 / scale) * barWidth
  const tick3X = (step3 / scale) * barWidth

  // 滑块 X
  const sliderX = Math.max(
    0,
    Math.min(barWidth - SLIDER_SIZE, usedWidth - SLIDER_SIZE / 2),
  )

  const tierText = ['一', '二', '三'][step.level - 1]
  const overColor: DynamicShapeStyle = exceedTextColor

  return (
    <VStack alignment="leading" spacing={2}>
      {/* 上方文字标注：左=当前阶梯+百分比，右=剩余/超出度数 */}
      <HStack alignment="firstTextBaseline">
        {isOverLimit ? (
          <HStack alignment="firstTextBaseline" spacing={0}>
            <Text font={11} fontWeight="semibold" foregroundStyle={labelColor}>
              第三阶梯·
            </Text>
            <Text font={11} fontWeight="semibold" foregroundStyle={overColor}>
              {`${step.exceedPercent.toFixed(1)}%`}
            </Text>
          </HStack>
        ) : (
          <Text font={11} fontWeight="semibold" foregroundStyle={labelColor}>
            {`第${tierText}阶梯·${step.percent.toFixed(2)}%`}
          </Text>
        )}
        <Spacer minLength={4} />
        {isOverLimit ? (
          <HStack alignment="firstTextBaseline" spacing={2}>
            <Text font={11} fontWeight="semibold" foregroundStyle={labelColor}>
              超出
            </Text>
            <Text font={11} fontWeight="semibold" foregroundStyle={overColor}>
              {step.exceed.toFixed(0)}
            </Text>
            <Text font={11} fontWeight="semibold" foregroundStyle={labelColor}>
              度
            </Text>
          </HStack>
        ) : (
          <Text font={11} fontWeight="semibold" foregroundStyle={labelColor}>
            {`剩余 ${step.remain.toFixed(0)} 度`}
          </Text>
        )}
      </HStack>

      {/* 横向阶梯条 */}
      {barStyle === '纯色' ? (
        // 纯色模式：原始单色进度条
        <ZStack alignment="leading">
          <Rectangle
            fill={pureTrackColor}
            frame={{ width: barWidth, height: BAR_HEIGHT }}
            clipShape={{ type: 'rect', cornerRadius: BAR_HEIGHT / 2 }}
            offset={{ x: 0, y: 0 }}
          />
          <Rectangle
            fill={chartFillColor}
            frame={{ width: usedWidth, height: BAR_HEIGHT }}
            clipShape={{ type: 'rect', cornerRadius: BAR_HEIGHT / 2 }}
            offset={{ x: 0, y: 0 }}
          />
          <Rectangle
            fill={chartTickColor}
            frame={{ width: TICK_WIDTH, height: TICK_HEIGHT }}
            clipShape={{ type: 'rect', cornerRadius: TICK_WIDTH / 2 }}
            offset={{ x: Math.max(0, tick2X - TICK_WIDTH / 2), y: (SLIDER_SIZE - TICK_HEIGHT) / 2 }}
          />
          {/* 纯色模式刻度 2：第三阶梯起点（已处于第三档时才显示） */}
          {(step.level >= 3 || isOverLimit) && (
            <Rectangle
              fill={chartTickColor}
              frame={{ width: TICK_WIDTH, height: TICK_HEIGHT }}
              clipShape={{ type: 'rect', cornerRadius: TICK_WIDTH / 2 }}
              offset={{ x: Math.max(0, tick3X - TICK_WIDTH), y: (SLIDER_SIZE - TICK_HEIGHT) / 2 }}
            />
          )}
          <Circle
            fill={isOverLimit ? zone3Color : chartTickColor}
            frame={{ width: SLIDER_SIZE, height: SLIDER_SIZE }}
            offset={{ x: sliderX, y: 0 }}
          />
        </ZStack>
      ) : (
        // 三色模式：三段渐变色 + 已用覆盖 + 刻度 + 滑块
        <ZStack alignment="leading">
          {/* 底槽段1：第一档（左端圆角） */}
          <UnevenRoundedRectangle
            fill={zone1Remain}
            topLeadingRadius={BAR_HEIGHT / 2}
            bottomLeadingRadius={BAR_HEIGHT / 2}
            topTrailingRadius={0}
            bottomTrailingRadius={0}
            frame={{ width: seg1W, height: BAR_HEIGHT }}
            offset={{ x: 0, y: 0 }}
          />
          {/* 底槽段2：第二档（未超档时进度条右端止于此，右端画圆角） */}
          {!isOverLimit ? (
            <UnevenRoundedRectangle
              fill={zone2Remain}
              topLeadingRadius={0}
              bottomLeadingRadius={0}
              topTrailingRadius={BAR_HEIGHT / 2}
              bottomTrailingRadius={BAR_HEIGHT / 2}
              frame={{ width: seg2W, height: BAR_HEIGHT }}
              offset={{ x: seg1W, y: 0 }}
            />
          ) : (
            <Rectangle
              fill={zone2Remain}
              frame={{ width: seg2W, height: BAR_HEIGHT }}
              offset={{ x: seg1W, y: 0 }}
            />
          )}
          {/* 底槽段3：第三档（右端圆角，超出时不圆角由超出段处理） */}
          {isOverLimit ? (
            <Rectangle
              fill={zone3Remain}
              frame={{ width: seg3W, height: BAR_HEIGHT }}
              offset={{ x: seg1W + seg2W, y: 0 }}
            />
          ) : (
            <UnevenRoundedRectangle
              fill={zone3Remain}
              topLeadingRadius={0}
              bottomLeadingRadius={0}
              topTrailingRadius={BAR_HEIGHT / 2}
              bottomTrailingRadius={BAR_HEIGHT / 2}
              frame={{ width: seg3W, height: BAR_HEIGHT }}
              offset={{ x: seg1W + seg2W, y: 0 }}
            />
          )}
          {/* 超出段底槽（超出时才显示，右端圆角） */}
          {isOverLimit && (
            <UnevenRoundedRectangle
              fill={zone3Remain}
              topLeadingRadius={0}
              bottomLeadingRadius={0}
              topTrailingRadius={BAR_HEIGHT / 2}
              bottomTrailingRadius={BAR_HEIGHT / 2}
              frame={{ width: exceedW, height: BAR_HEIGHT }}
              offset={{ x: seg1W + seg2W + seg3W, y: 0 }}
            />
          )}
          {/* 已用段1：第一档已用（左端圆角） */}
          <UnevenRoundedRectangle
            fill={zone1Color}
            topLeadingRadius={BAR_HEIGHT / 2}
            bottomLeadingRadius={BAR_HEIGHT / 2}
            topTrailingRadius={0}
            bottomTrailingRadius={0}
            frame={{ width: Math.min(usedWidth, seg1W), height: BAR_HEIGHT }}
            offset={{ x: 0, y: 0 }}
          />
          {/* 已用段2：第二档已用 */}
          {usedWidth > seg1W && (
            <Rectangle
              fill={zone2Color}
              frame={{ width: Math.min(usedWidth - seg1W, seg2W), height: BAR_HEIGHT }}
              offset={{ x: seg1W, y: 0 }}
            />
          )}
          {/* 已用段3：第三档已用（不超出时右端圆角） */}
          {usedWidth > seg1W + seg2W && !isOverLimit && (
            <UnevenRoundedRectangle
              fill={zone3Color}
              topLeadingRadius={0}
              bottomLeadingRadius={0}
              topTrailingRadius={BAR_HEIGHT / 2}
              bottomTrailingRadius={BAR_HEIGHT / 2}
              frame={{ width: Math.min(usedWidth - seg1W - seg2W, seg3W), height: BAR_HEIGHT }}
              offset={{ x: seg1W + seg2W, y: 0 }}
            />
          )}
          {/* 已用段3：第三档已用（超出时直角） */}
          {usedWidth > seg1W + seg2W && isOverLimit && (
            <Rectangle
              fill={zone3Color}
              frame={{ width: Math.min(usedWidth - seg1W - seg2W, seg3W), height: BAR_HEIGHT }}
              offset={{ x: seg1W + seg2W, y: 0 }}
            />
          )}
          {/* 已用超出段（右端圆角） */}
          {isOverLimit && usedWidth > seg1W + seg2W + seg3W && (
            <UnevenRoundedRectangle
              fill={zone3Color}
              topLeadingRadius={0}
              bottomLeadingRadius={0}
              topTrailingRadius={BAR_HEIGHT / 2}
              bottomTrailingRadius={BAR_HEIGHT / 2}
              frame={{ width: Math.min(usedWidth - seg1W - seg2W - seg3W, exceedW), height: BAR_HEIGHT }}
              offset={{ x: seg1W + seg2W + seg3W, y: 0 }}
            />
          )}
          {/* 刻度 1：第二阶梯起点 */}
          <Rectangle
            fill={zone2Color}
            frame={{ width: TICK_WIDTH, height: TICK_HEIGHT }}
            clipShape={{ type: 'rect', cornerRadius: TICK_WIDTH / 2 }}
            offset={{ x: Math.max(0, tick2X - TICK_WIDTH / 2), y: (SLIDER_SIZE - TICK_HEIGHT) / 2 }}
          />
          {/* 三色模式刻度 2：第三阶梯起点（处于第一/第二阶梯时不显示） */}
          {(step.level >= 3 || isOverLimit) && (
            <Rectangle
              fill={zone3Color}
              frame={{ width: TICK_WIDTH, height: TICK_HEIGHT }}
              clipShape={{ type: 'rect', cornerRadius: TICK_WIDTH / 2 }}
              offset={{ x: Math.max(0, tick3X - TICK_WIDTH), y: (SLIDER_SIZE - TICK_HEIGHT) / 2 }}
            />
          )}
          {/* 圆形滑块 */}
          <Circle
            fill={isOverLimit ? zone3Color : step.level === 1 ? zone1Color : step.level === 2 ? zone2Color : zone3Color}
            frame={{ width: SLIDER_SIZE, height: SLIDER_SIZE }}
            offset={{ x: sliderX, y: 0 }}
          />
        </ZStack>
      )}

      {/* 年度电量标注：位于滑块正下方，与滑块中心对齐，左右边缘限位防溢出 */}
      {(() => {
        const LABEL_W = 45
        const sliderCenter = sliderX + SLIDER_SIZE / 2
        let labelX = sliderCenter - LABEL_W / 2
        labelX = Math.max(0, Math.min(labelX, barWidth - LABEL_W))
        return (
          <HStack
            spacing={1}
            alignment="firstTextBaseline"
            frame={{ width: LABEL_W, alignment: 'center' as const }}
            offset={{ x: labelX, y: -1 }}
          >
            <Text font={11} fontWeight="bold" foregroundStyle={labelColor}>
              {yearUsage.toFixed(0)}
            </Text>
            <Text font={11} fontWeight="regular" foregroundStyle={labelColor}>
              度
            </Text>
          </HStack>
        )
      })()}
    </VStack>
  )
}

/** 近日用电：大号数值 + 度，与柱状图并排时视觉醒目 */
function DayFeeMetric({ vm, settings, align = 'leading' }: { vm: BillViewModel; settings: SGCCSettings; align?: 'leading' | 'trailing' }) {
  return (
    <VStack alignment={align} spacing={1}>
      <Text font={11} fontWeight="semibold" foregroundStyle={labelColor} lineLimit={1}>
        近日用电
      </Text>
      <HStack alignment="firstTextBaseline" spacing={1}>
        <Text
          font={18}
          fontWeight="semibold"
          fontDesign="rounded"
          foregroundStyle={chartTextColor}
          lineLimit={1}
          minScaleFactor={0.75}
        >
          {vm.dayFee.toFixed(st.dayFeeDecimals)}
        </Text>
        <Text font={10} fontWeight="semibold" foregroundStyle={labelColor}>
          度
        </Text>
      </HStack>
    </VStack>
  )
}

/** 本月电量：电量 + 与上月同期增减（红增绿减） */
function CurrentMonthMetric({ vm, align = 'leading' }: { vm: BillViewModel; align?: 'leading' | 'trailing' }) {
  const f = vm.forecast
  const diff = f.pqDiff
  const hasDiff = f.lastMonthSamePeriodPq > 0 && Math.abs(diff) >= 0.5
  const diffColor: DynamicShapeStyle = diff > 0 ? riseColor : fallColor

  return (
    <VStack alignment={align} spacing={1}>
      <Text font={11} fontWeight="semibold" foregroundStyle={labelColor} lineLimit={1}>
        本月电量
      </Text>
      <HStack alignment="firstTextBaseline" spacing={4}>
        {/* 与上月同期增减：增红减绿，置于数值左侧 */}
        {hasDiff ? (
          <Text font={9} fontWeight="semibold" foregroundStyle={diffColor} lineLimit={1}>
            {`${diff > 0 ? '↑' : '↓'}${Math.abs(diff).toFixed(0)}`}
          </Text>
        ) : null}
        <HStack alignment="firstTextBaseline" spacing={1}>
          <Text font={17} fontWeight="medium" fontDesign="rounded" foregroundStyle={valueColor} lineLimit={1} minScaleFactor={0.75}>
            {vm.currentMonthEle.toFixed(0)}
          </Text>
          <Text font={9} fontWeight="semibold" foregroundStyle={labelColor}>
            度
          </Text>
        </HStack>
      </HStack>
    </VStack>
  )
}

/** 本月电费：累计电费 + 与上月同期增减（红涨绿跌） */
function MonthForecastMetric({ vm, align = 'leading' }: { vm: BillViewModel; align?: 'leading' | 'trailing' }) {
  const f = vm.forecast
  if (!f.valid) {
    return (
      <VStack alignment={align} spacing={1}>
        <Text font={11} fontWeight="semibold" foregroundStyle={labelColor} lineLimit={1}>
          本月电费
        </Text>
        <Text font={13} fontWeight="semibold" foregroundStyle={labelColor} lineLimit={1}>
          暂无数据
        </Text>
      </VStack>
    )
  }

  const diff = f.feeDiff
  const hasDiff = f.lastMonthSamePeriodFee > 0 && Math.abs(diff) >= 0.5
  const diffColor: DynamicShapeStyle = diff > 0 ? riseColor : fallColor

  return (
    <VStack alignment={align} spacing={1}>
      <Text font={11} fontWeight="semibold" foregroundStyle={labelColor} lineLimit={1}>
        本月电费
      </Text>
      <HStack alignment="firstTextBaseline" spacing={4}>
        {/* 与上月同期增减：涨红跌绿，置于金额左侧 */}
        {hasDiff ? (
          <Text font={9} fontWeight="semibold" foregroundStyle={diffColor} lineLimit={1}>
            {`${diff > 0 ? '↑' : '↓'}${Math.abs(diff).toFixed(0)}`}
          </Text>
        ) : null}
        <HStack alignment="firstTextBaseline" spacing={1}>
          <Text font={17} fontWeight="medium" fontDesign="rounded" foregroundStyle={valueColor} lineLimit={1} minScaleFactor={0.75}>
            {f.forecastFee.toFixed(0)}
          </Text>
          <Text font={9} fontWeight="semibold" foregroundStyle={labelColor}>
            元
          </Text>
        </HStack>
      </HStack>
    </VStack>
  )
}

/** 按 MetricKey 渲染对应的内容块 */
function MetricItem({
  vm,
  settings,
  metricKey,
  align = 'leading',
  chartH,
  chartMaxWidth,
}: {
  vm: BillViewModel
  settings: SGCCSettings
  metricKey: MetricKey
  align?: 'leading' | 'trailing'
  chartH?: number
  chartMaxWidth?: number
}) {
  switch (metricKey) {
    case 'monthFee':
      return <Metric label="上期电费" value={vm.monthFee.toFixed(2)} unit="元" align={align} />
    case 'monthUsage':
      return <Metric label="上月电量" value={vm.monthUsage.toFixed(0)} unit="度" align={align} />
    case 'yearFee':
      return <Metric label="年度电费" value={vm.yearFee.toFixed(2)} unit="元" align={align} />
    case 'yearUsage':
      return <Metric label="年度电量" value={vm.yearUsage.toFixed(0)} unit="度" align={align} />
    case 'currentMonthEle':
      return <CurrentMonthMetric vm={vm} align={align} />
    case 'dayFee':
      return <DayFeeMetric vm={vm} settings={settings} align={align} />
    case 'remainFee':
      return (
        <Metric
          label="电费余额"
          value={Math.abs(vm.remainFee).toFixed(2)}
          unit="元"
          align={align}
          highlight={vm.isOverdue}
        />
      )
    case 'dayChart':
      return <DayChart data={vm.dayElePq} chartH={chartH} maxWidth={chartMaxWidth} />
    case 'monthForecast':
      return <MonthForecastMetric vm={vm} align={align} />
    case 'step':
      return <StepRow step={vm.step} yearUsage={vm.yearUsage} barStyle={settings.stepBarStyle} barWidth={chartMaxWidth ?? BAR_WIDTH} />
    case 'none':
      return null
  }
}

/** 组合行：双 VStack 自然宽度 + Spacer 撑两端；图表按对侧指标预留后自适应收窄 */
function GroupRow({
  vm,
  settings,
  groupNum,
  chartH,
}: {
  vm: BillViewModel
  settings: SGCCSettings
  groupNum: 1 | 2 | 3
  chartH?: number
}) {
  const leftKey: MetricKey =
    groupNum === 1 ? settings.group1Left : groupNum === 2 ? settings.group2Left : settings.group3Left
  const rightKey: MetricKey =
    groupNum === 1 ? settings.group1Right : groupNum === 2 ? settings.group2Right : settings.group3Right

  const isWide = (k: MetricKey) => k === 'dayChart' || k === 'step'
  const hasChart = isWide(leftKey) || isWide(rightKey)
  // 图表/阶梯条可用宽 = 右栏内宽 - 对侧指标预留 (近日用电含 3 位整数约 76) - Spacer 最小 8; 两侧都宽则平分
  const otherKey = isWide(leftKey) ? rightKey : leftKey
  const chartMaxWidth = isWide(leftKey) && isWide(rightKey)
    ? (RIGHT_INNER - 8) / 2
    : otherKey === 'none' ? RIGHT_INNER - 8 : RIGHT_INNER - 76 - 8

  if (leftKey === 'none' && rightKey === 'none') {
    return <Spacer minLength={0} />
  }

  return (
    <HStack alignment={hasChart ? 'bottom' : 'firstTextBaseline'} spacing={0} frame={{ maxWidth: 'infinity' }}>
      <VStack alignment="leading">
        <MetricItem vm={vm} settings={settings} metricKey={leftKey} chartH={chartH} chartMaxWidth={chartMaxWidth} />
      </VStack>
      <Spacer minLength={8} />
      <VStack alignment="trailing">
        <MetricItem vm={vm} settings={settings} metricKey={rightKey} align="trailing" chartH={chartH} chartMaxWidth={chartMaxWidth} />
        {hasChart && settings.showChartDateRange && (
          <Rectangle fill="clear" frame={{ width: 1, height: 0 }} />
        )}
      </VStack>
    </HStack>
  )
}

/** 按 rowNum 读取行模式，渲染对应的组合行或阶梯行 */
function RowRenderer({
  vm,
  settings,
  rowNum,
  chartH,
}: {
  vm: BillViewModel
  settings: SGCCSettings
  rowNum: 1 | 2 | 3
  chartH?: number
}) {
  const mode: RowDisplayMode =
    rowNum === 1 ? settings.row1Display : rowNum === 2 ? settings.row2Display : settings.row3Display

  if (mode === 'step') {
    return <StepRow step={vm.step} yearUsage={vm.yearUsage} barStyle={settings.stepBarStyle} />
  }

  const groupNum = mode === 'group1' ? 1 : mode === 'group2' ? 2 : 3
  return <GroupRow vm={vm} settings={settings} groupNum={groupNum} chartH={chartH} />
}

/** 主金额: 待缴优先 > 余额（开关开启时始终显示账户余额）> 上期电费, 各尺寸共用 */
function balanceInfo(vm: BillViewModel, settings: SGCCSettings) {
  const wantBalance = settings.showBalanceForPostPaid && !vm.isOverdue
  return {
    wantBalance,
    label: vm.isOverdue ? '待缴电费' : wantBalance ? '账户余额' : '上期电费',
    amount: vm.isOverdue || wantBalance ? Math.abs(vm.remainFee) : vm.monthFee,
    amountColor: vm.isOverdue ? overdueColor : valueColor,
  }
}

/** 左侧：户名 + 上期电费/账户余额（待缴时优先显示待缴电费） */
function LeftPanel({ vm, settings, logoImage }: { vm: BillViewModel; settings: SGCCSettings; logoImage?: UIImage | null }) {
  const { wantBalance, label, amount, amountColor } = balanceInfo(vm, settings)

  // 不显示户名时，参照原脚本布局：顶部居中显示国网 logo 图标
  const showLogo = !settings.showConsName || !vm.consName
  const title = showLogo ? '' : vm.consName
  // 本地修正，同步保留: Logo 模式封顶 48 并收上下边距, 否则 56 尺寸 + 金额 + 更新时间超中号高
  const logoSize = Math.min(settings.logoSize, 48)

  return (
    <VStack alignment="leading" spacing={0} padding={{ leading: 22, trailing: 12, vertical: showLogo ? 16 : 24 }}>
      {showLogo ? (
        <HStack padding={{ trailing: 10 }}>
          <Spacer minLength={0} />
          {logoImage ? (
            <Image
              image={logoImage}
              resizable
              scaleToFit
              frame={{ width: logoSize, height: logoSize }}
            />
          ) : (
            <Image
              systemName="bolt.circle.fill"
              resizable
              scaleToFit
              frame={{ width: logoSize, height: logoSize }}
              foregroundStyle={accentColor}
            />
          )}
          <Spacer minLength={0} />
        </HStack>
      ) : (
        <HStack spacing={4}>
          <Image
            systemName="bolt.circle.fill"
            resizable
            scaleToFit
            frame={{ width: 16, height: 16 }}
            foregroundStyle={accentColor}
          />
          <Text font={12} fontWeight="semibold" foregroundStyle={valueColor} lineLimit={1} minScaleFactor={0.75}>
            {title}
          </Text>
        </HStack>
      )}

      <Spacer minLength={2} />

      <Text font={10} fontWeight="semibold" foregroundStyle={labelColor}>
        {label}
      </Text>
      <HStack alignment="firstTextBaseline" spacing={2}>
        <Text
          font={(() => {
            const s = amount.toFixed(2);
            const len = s.length;
            if (len <= 5) return 22;
            if (len === 6) return 20;
            return 18;
          })()}
          fontWeight="semibold"
          fontDesign="rounded"
          foregroundStyle={amountColor}
          lineLimit={1}
          minScaleFactor={0.7}
        >
          {amount.toFixed(2)}
        </Text>
        <Text font={11} fontWeight="semibold" foregroundStyle={vm.isOverdue ? overdueColor : labelColor}>
          元
        </Text>
      </HStack>
      {/* 上月电量：仅在显示「上期电费」时展示，与上方金额同栏 */}
      {!vm.isOverdue && !wantBalance ? (
        <Text font={10} fontWeight="semibold" foregroundStyle={labelColor} lineLimit={1}>
          {`${vm.monthUsage.toFixed(0)} 度`}
        </Text>
      ) : null}

      <Spacer minLength={2} />

      <HStack spacing={3}>
        <Image
          systemName={vm.fromCache ? 'clock.arrow.circlepath' : 'checkmark.circle'}
          resizable
          scaleToFit
          frame={{ width: 11, height: 11 }}
          foregroundStyle={labelColor}
        />
        <Text font={11} fontWeight="semibold" foregroundStyle={labelColor} lineLimit={1}>
          {shortTime(vm.update)}
        </Text>
      </HStack>
    </VStack>
  )
}

/** 细实线分隔：填满父容器宽度，默认最细的半透明灰 */
function ThinLine({ color = sepGray, height = 0.5 }: { color?: ShapeStyle | DynamicShapeStyle; height?: number }) {
  return <Rectangle fill={color} frame={{ height }} />
}

/** 右侧三栏 (预设样式库驱动) */
function rowGroup(settings: SGCCSettings, rowNum: 1 | 2 | 3): 1 | 2 | 3 | null {
  const mode: RowDisplayMode =
    rowNum === 1 ? settings.row1Display : rowNum === 2 ? settings.row2Display : settings.row3Display
  return mode === 'step' ? null : mode === 'group1' ? 1 : mode === 'group2' ? 2 : 3
}
function rowKeys(settings: SGCCSettings, rowNum: 1 | 2 | 3): [MetricKey, MetricKey] | null {
  const g = rowGroup(settings, rowNum)
  if (g === null) return null
  return g === 1
    ? [settings.group1Left, settings.group1Right]
    : g === 2
      ? [settings.group2Left, settings.group2Right]
      : [settings.group3Left, settings.group3Right]
}
/** 判断某栏是否含近日用电柱状图 */
function rowHasChart(settings: SGCCSettings, rowNum: 1 | 2 | 3): boolean {
  const keys = rowKeys(settings, rowNum)
  return keys !== null && keys.includes('dayChart')
}
/** 空栏 (如简洁预设第三栏 none/none): 整栏跳过, 不留悬空分隔线 */
function rowIsEmpty(settings: SGCCSettings, rowNum: 1 | 2 | 3): boolean {
  const keys = rowKeys(settings, rowNum)
  return keys !== null && keys[0] === 'none' && keys[1] === 'none'
}

function RightPanel({ vm, settings, height = 158 }: { vm: BillViewModel; settings: SGCCSettings; height?: number }) {
  const visibleRows = ([1, 2, 3] as const).filter(r => !rowIsEmpty(settings, r))
  const chartRow = visibleRows.find(r => rowHasChart(settings, r))
  const chartBarCount = recentDays(vm.dayElePq, settings.dayAmount).length
  const showValues = settings.showChartValues && chartBarCount <= 7
  const showRange = settings.showChartDateRange
  const chartCompact = showValues
  const chartPad = 4
  // 显示度数/日期时图表行更高: 收顶底边距, 并按总高反算柱高, 中号不再纵向溢出
  const edgeTopH = chartRow && (showValues || showRange) ? 10 : 16
  const edgeBottomH = chartRow && (showValues || showRange) ? 8 : 13
  let chartH = CHART_H
  if (chartRow) {
    const otherH = visibleRows
      .filter(r => r !== chartRow)
      .reduce((sum, r) => sum + (rowGroup(settings, r) === null ? 41 : 34), 0)
    // 每道分隔线两侧各一个弹性间隔 (最小 2; 紧贴图表行且显示度数时固定 4)
    let gapReserve = 0
    for (let i = 0; i + 1 < visibleRows.length; i++) {
      gapReserve += chartCompact && visibleRows[i] === chartRow ? chartPad : 2
      gapReserve += chartCompact && visibleRows[i + 1] === chartRow ? chartPad : 2
    }
    const chartRowBudget = height - edgeTopH - edgeBottomH - Math.max(visibleRows.length - 1, 0) - otherH - gapReserve
    chartH = Math.max(16, Math.min(CHART_H, chartRowBudget - 4 - (showValues ? 13 : 0) - (showRange ? 13 : 0)))
  }
  const gapEl = (rowNum: 1 | 2 | 3, key: string) =>
    chartCompact && rowNum === chartRow ? (
      <Rectangle key={key} fill="clear" frame={{ width: 1, height: chartPad }} />
    ) : (
      <Spacer key={key} minLength={2} />
    )
  const elements: any[] = [
    <Rectangle key="edge-top" fill="clear" frame={{ width: 1, height: edgeTopH }} />,
  ]
  visibleRows.forEach((rowNum, idx) => {
    if (idx > 0) {
      elements.push(gapEl(visibleRows[idx - 1], `gap-below-${visibleRows[idx - 1]}`))
      elements.push(<ThinLine key={`line-${rowNum}`} />)
      elements.push(gapEl(rowNum, `gap-above-${rowNum}`))
    }
    elements.push(<RowRenderer key={`row-${rowNum}`} vm={vm} settings={settings} rowNum={rowNum} chartH={chartH} />)
  })
  elements.push(<Rectangle key="edge-bottom" fill="clear" frame={{ width: 1, height: edgeBottomH }} />)
  return (
    <VStack
      alignment="leading"
      spacing={0}
      frame={{ maxHeight: 'infinity' }}
      padding={{ leading: 14, trailing: 20 }}
    >
      {elements}
    </VStack>
  )
}

/** 本地修正，同步保留: widgetBackground 直接挂根 ZStack (同油价/三网已验证写法),
 *  系统把材质铺满整个小组件含内容边距; 之前挂子 Rectangle + ignoresSafeArea
 *  在小组件环境不扩边, 四周留黑边。Clear/Tinted 下系统自动换液态玻璃。 */
function Root({ children }: { children?: any }) {
  return <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }} widgetBackground={bg}>{children}</ZStack>
}

/** 中号: 原三栏布局不变 */
function MediumView({ vm, logoImage, inApp, settings: st }: { vm: BillViewModel; logoImage?: UIImage | null; inApp?: boolean; settings: SGCCSettings }) {
  const height = inApp ? 158 : Math.max(145, Math.min(170, Widget.displaySize?.height ?? 158))
  return (
    <HStack spacing={0}>
      <VStack spacing={0} frame={{ width: PANEL_WIDTH }}>
        <LeftPanel vm={vm} settings={st} logoImage={logoImage} />
      </VStack>
      <RightPanel vm={vm} settings={st} height={height} />
    </HStack>
  )
}

/** 小号: 户名 + 主金额 + 本月电量/近日用电 + 更新时间 */
function SmallView({ vm, settings: st }: { vm: BillViewModel; settings: SGCCSettings }) {
  const { label, amount, amountColor } = balanceInfo(vm, st)
  const title = st.showConsName && vm.consName ? vm.consName : '网上国网'
  const wide = (k: MetricKey) => k === 'dayChart' || k === 'step'
  const leftW = st.smallRight === 'none' ? 130 : wide(st.smallLeft) && wide(st.smallRight) ? 62 : wide(st.smallLeft) ? 64 : undefined
  const rightW = st.smallLeft === 'none' ? 130 : wide(st.smallLeft) && wide(st.smallRight) ? 62 : wide(st.smallRight) ? 64 : undefined
  return (
    <VStack
      alignment="leading"
      spacing={4}
      padding={14}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity', alignment: 'topLeading' }}
    >
      <HStack spacing={4}>
        <Image systemName="bolt.circle.fill" resizable scaleToFit frame={{ width: 15, height: 15 }} foregroundStyle={accentColor} />
        <Text font={12} fontWeight="semibold" foregroundStyle={valueColor} lineLimit={1} minScaleFactor={0.75}>
          {title}
        </Text>
        <Spacer minLength={0} />
      </HStack>
      <VStack alignment="leading" spacing={1}>
        <Text font={10} fontWeight="semibold" foregroundStyle={labelColor}>
          {label}
        </Text>
        <HStack alignment="firstTextBaseline" spacing={2}>
          <Text font={26} fontWeight="semibold" fontDesign="rounded" foregroundStyle={amountColor} lineLimit={1} minScaleFactor={0.7}>
            {amount.toFixed(2)}
          </Text>
          <Text font={11} fontWeight="semibold" foregroundStyle={vm.isOverdue ? overdueColor : labelColor}>
            元
          </Text>
        </HStack>
      </VStack>
      <Spacer minLength={2} />
      <HStack alignment="bottom" spacing={0} frame={{ maxWidth: 'infinity' }}>
        <MetricItem vm={vm} settings={st} metricKey={st.smallLeft} chartH={26} chartMaxWidth={leftW} />
        <Spacer minLength={4} />
        <MetricItem vm={vm} settings={st} metricKey={st.smallRight} align="trailing" chartH={26} chartMaxWidth={rightW} />
      </HStack>
      <HStack spacing={3}>
        <Image
          systemName={vm.fromCache ? 'clock.arrow.circlepath' : 'checkmark.circle'}
          resizable
          scaleToFit
          frame={{ width: 10, height: 10 }}
          foregroundStyle={labelColor}
        />
        <Text font={10} fontWeight="semibold" foregroundStyle={labelColor} lineLimit={1}>
          {shortTime(vm.update)}
        </Text>
      </HStack>
    </VStack>
  )
}

/** 大号: 上半中号三栏 + 下半阶梯/年度指标 + 大柱图 (上半已有近日图时改月度图, 不重复);
 *  柱高按总高反算撑满下半, 不再留约 58pt 空白 */
function LargeView({ vm, logoImage, inApp, settings: st }: { vm: BillViewModel; logoImage?: UIImage | null; inApp?: boolean; settings: SGCCSettings }) {
  const hasStepRow = [st.row1Display, st.row2Display, st.row3Display].includes('step')
  const hasChartRow = ([1, 2, 3] as const).some(r => rowHasChart(st, r))
  // 本地修正，同步保留: lowerMetrics 此前未定义, 大号渲染抛 ReferenceError 整块不显示;
  // 上半已有阶梯行时下半改四指标, 否则下半阶梯条 (同原设计)
  const lowerMetrics = hasStepRow
  const useMonthChart = hasChartRow && vm.monthElePq.length > 1
  const width = inApp ? 338 : WIDGET_WIDTH
  const height = inApp ? 354 : Math.max(330, Math.min(390, Widget.displaySize?.height ?? 354))
  const upperH = 172
  const blockH = lowerMetrics ? 34 : 41
  // 下半: padding 14+16 + 两段 spacing 14 + block + 图表行 = height - 上半 - 分隔线
  const chartRowH = Math.max(64, Math.min(104, height - upperH - 0.5 - 30 - 28 - blockH))
  const innerW = Math.max(width - 40, 120)
  const chartBudget = innerW - 76 - 8
  return (
    <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
      <HStack spacing={0} frame={{ maxWidth: 'infinity', height: upperH }}>
        <VStack spacing={0} frame={{ width: PANEL_WIDTH }}>
          <LeftPanel vm={vm} settings={st} logoImage={logoImage} />
        </VStack>
        <RightPanel vm={vm} settings={st} height={upperH} />
      </HStack>
      <VStack padding={{ horizontal: 20 }} frame={{ maxWidth: 'infinity' }}>
        <ThinLine />
      </VStack>
      <VStack alignment="leading" spacing={14} padding={{ horizontal: 20, top: 14, bottom: 16 }} frame={{ maxWidth: 'infinity' }}>
        {lowerMetrics ? (
          <HStack alignment="firstTextBaseline" spacing={0} frame={{ maxWidth: 'infinity' }}>
            <Metric label="年度电费" value={vm.yearFee.toFixed(2)} unit="元" />
            <Spacer minLength={4} />
            <Metric label="年度电量" value={vm.yearUsage.toFixed(0)} unit="度" align="trailing" />
            <Spacer minLength={4} />
            <Metric label="上期电费" value={vm.monthFee.toFixed(2)} unit="元" align="trailing" />
            <Spacer minLength={4} />
            <Metric label="上月电量" value={vm.monthUsage.toFixed(0)} unit="度" align="trailing" />
          </HStack>
        ) : (
          <StepRow step={vm.step} yearUsage={vm.yearUsage} barStyle={st.stepBarStyle} barWidth={innerW} />
        )}
        <Spacer minLength={0} />
        {useMonthChart ? (
          <MonthChart vm={vm} chartH={chartRowH - 13} maxWidth={chartBudget} />
        ) : (
          <HStack alignment="bottom" spacing={0} frame={{ maxWidth: 'infinity' }}>
            <DayFeeMetric vm={vm} settings={st} />
            <Spacer minLength={8} />
            <DayChart
              data={vm.dayElePq}
              days={Math.max(st.dayAmount, 14)}
              chartH={chartRowH - (st.showChartDateRange ? 13 : 0)}
              maxWidth={chartBudget}
              fillWidth
            />
          </HStack>
        )}
      </VStack>
    </VStack>
  )
}

/** 锁屏: 只给主金额 + 本月/近日 (系统单色渲染) */
function AccessoryView({ vm, family = FAMILY, settings: st }: { vm: BillViewModel; family?: Family; settings: SGCCSettings }) {
  const { label, amount } = balanceInfo(vm, st)
  if (family === 'accessoryCircular') {
    return (
      <VStack spacing={0} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <Image systemName="bolt.fill" font={11} />
        <Text font={16} fontWeight="bold" fontDesign="rounded" lineLimit={1} minScaleFactor={0.7}>
          {amount.toFixed(0)}
        </Text>
        <Text font={9} lineLimit={1}>{`${label}·元`}</Text>
      </VStack>
    )
  }
  if (family === 'accessoryInline') {
    return (
      <Text font={12} lineLimit={1} minScaleFactor={0.85}>
        {`${label} ${amount.toFixed(2)}元 · 本月 ${vm.currentMonthEle.toFixed(0)}度`}
      </Text>
    )
  }
  return (
    <HStack spacing={6} frame={{ maxWidth: 'infinity', maxHeight: 'infinity', alignment: 'leading' }}>
      <Image systemName="bolt.circle.fill" font={20} />
      <VStack alignment="leading" spacing={1}>
        <Text font={13} fontWeight="bold" lineLimit={1} minScaleFactor={0.8}>
          {`${label} ${amount.toFixed(2)}元`}
        </Text>
        <Text font={11} lineLimit={1} minScaleFactor={0.8}>
          {`本月 ${vm.currentMonthEle.toFixed(0)}度 · 近日 ${vm.dayFee.toFixed(st.dayFeeDecimals)}度`}
        </Text>
      </VStack>
    </HStack>
  )
}

function WidgetView({ vm, logoImage, family = FAMILY, inApp, settingsOverride }: { vm: BillViewModel; logoImage?: UIImage | null; family?: Family; inApp?: boolean; settingsOverride?: SGCCSettings }) {
  // 按尺寸解析样式: 预览传当前设置即实时生效, 不等存档/刷新 (本地修正, 同步保留)
  const st = applyStylePreset(settingsOverride ?? settings, family)
  if (family.startsWith('accessory')) return <AccessoryView vm={vm} family={family} settings={st} />
  const body = family === 'systemSmall' ? (
    <SmallView vm={vm} settings={st} />
  ) : family === 'systemLarge' || family === 'systemExtraLarge' ? (
    <LargeView vm={vm} logoImage={logoImage} inApp={inApp} settings={st} />
  ) : (
    <MediumView vm={vm} logoImage={logoImage} inApp={inApp} settings={st} />
  )
  // App 内预览: widgetBackground 不生效, 垫 regularMaterial 圆角卡 (同黄历 inApp)
  if (inApp) {
    return (
      <ZStack
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
        background={<RoundedRectangle cornerRadius={22} style="continuous" fill="regularMaterial" />}
        clipShape={{ type: 'rect', cornerRadius: 22 }}
      >
        {body}
      </ZStack>
    )
  }
  return <Root>{body}</Root>
}

function ErrorView({ message }: { message: string }) {
  return (
    <Root><VStack spacing={6} padding={{ horizontal: 20, vertical: 16 }} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
      <Image
        systemName="exclamationmark.triangle.fill"
        resizable
        scaleToFit
        frame={{ width: 30, height: 30 }}
        foregroundStyle="#FF9500"
      />
      <Text font={13} fontWeight="semibold" foregroundStyle={valueColor}>
        数据加载失败
      </Text>
      <Text font={10} foregroundStyle={labelColor} multilineTextAlignment="center" lineLimit={2}>
        {message}
      </Text>
      <Text font={9} foregroundStyle={labelColor}>
        请检查 wsgw 重写与网络
      </Text>
    </VStack></Root>
  )
}

/** 演示数据：小组件参数填 demo 时使用，便于在无网络/未配重写时预览布局 */
function demoViewModel(): BillViewModel {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const days = Array.from({ length: 10 }, (_, i) => ({
    label: `${y}${m}${String(i + 12).padStart(2, '0')}`,
    elePq: Number((6 + Math.sin(i * 1.1) * 4 + i * 0.35).toFixed(2)),
  }))
  return {
    consNo: '1234****',
    consName: '演示户名',
    isOverdue: false,
    isPostPaid: true,
    remainFee: 88.35,
    yearFee: 968.4,
    yearUsage: 515,
    monthFee: 198.25,
    monthUsage: 305,
    currentMonthEle: 37.5,
    dayFee: days[days.length - 1].elePq,
    dayElePq: days,
    monthElePq: Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1)
      return {
        label: `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`,
        elePq: Math.round(220 + Math.sin(i * 0.9) * 90 + i * 6),
        cost: 0,
      }
    }),
    update: '演示数据',
    fromCache: false,
    cacheAgeMinutes: 0,
    step: {
      level: 1,
      usage: 515,
      percent: 10.73,
      remain: 2005,
      threshold: 2520,
      step2: 2520,
      step3: 4800,
      isOverLimit: false,
      exceed: 0,
      exceedPercent: 0,
      maxScale: 4800,
    },
    forecast: {
      valid: true,
      hasTou: true,
      usedPq: 37.5,
      daysPassed: 20,
      daysTotal: 30,
      peakPq: 26.3,
      valleyPq: 11.2,
      normalPq: 0,
      sharpPq: 0,
      peakRatio: 0.7,
      valleyRatio: 0.3,
      usedFee: 21.95,
      forecastFee: 56.25,
      forecastPq: 56.25,
      feeDiff: 4.25,
      lastMonthSamePeriodFee: 52,
      pqDiff: 6.5,
      lastMonthSamePeriodPq: 31,
      level: 1,
      yearAccuPq: 515,
      step1Cap: 2760,
      step2Cap: 4800,
      remainToNext: 2245,
    },
  }
}

async function main() {
  const param = (Widget.parameter ?? '').trim().toLowerCase()

  // 获取国网 logo：优先读项目内置 logo.png（不依赖网络），失败再试网络图源，仍失败才回退到 SF Symbol
  let logoImage: UIImage | null = null
  try {
    logoImage = UIImage.fromFile(`${Script.directory}/logo.png`)
  } catch {
    // 本地内置图缺失时走网络
  }
  if (!logoImage) {
    try {
      logoImage = await UIImage.fromURL(LOGO_URL)
    } catch (e) {
      console.log(`国网 logo 加载失败：${e instanceof Error ? e.message : e}`)
    }
  }

  // 参数为 demo：不联网，仅用于预览布局
  if (param === 'demo') {
    Widget.present(<WidgetView vm={demoViewModel()} logoImage={logoImage} />, {
      policy: 'after',
      date: new Date(Date.now() + settings.interval * 60 * 1000),
    })
    return
  }

  // 参数决定本小组件显示哪一户：优先匹配自定义户名，其次数字 1/2/3，否则用设置里的当前账户
  const accountIndex = resolveAccountIndex(Widget.parameter ?? '', settings)

  try {
    const raw = await getBillData(settings, accountIndex)
    // 套用自定义户名（未设置则沿用数据里的实际户名）
    const customName = settings.accNames[accountIndex]?.trim()
    const vm = customName ? { ...raw, consName: customName } : raw
    Widget.present(<WidgetView vm={vm} logoImage={logoImage} />, {
      policy: 'after',
      date: new Date(Date.now() + settings.interval * 60 * 1000),
    })
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    console.error(`小组件渲染失败：${message}`)
    Widget.present(<ErrorView message={message} />, {
      policy: 'after',
      date: new Date(Date.now() + 30 * 60 * 1000),
    })
  }
}

/** App 内预览 (配置页小组件页用): 重新读设置后按指定尺寸渲染; 本地修正，同步保留 */
export function refreshPreviewSettings() {
  settings = loadSettings()
  chartColor = settings.chartColor as ShapeStyle
  accentColor = settings.accentColor as ShapeStyle
  chartHex = settings.chartColor
  zone1Color = '#248A3D' as ShapeStyle
  zone1Remain = trackOf(zone1Color as string)
  chartFillColor = { light: darkenHex(chartHex, 0.22), dark: lightenHex(chartHex, 0.08) }
  chartTextColor = { light: darkenHex(chartHex, 0.38), dark: lightenHex(chartHex, 0.18) }
  pureTrackColor = { light: lightenHex(chartHex, 0.3), dark: darkenHex(chartHex, 0.32) }
  chartTickColor = { light: darkenHex(chartHex, 0.12), dark: lightenHex(chartHex, 0.28) }
}

export { WidgetView as SGCCWidgetView, demoViewModel as sgccDemoViewModel }
export type { Family as SGCCFamily }

// 配置页 (index) import 本文件只为预览, 不能跑小组件 main
if (Script.env !== 'index') main()
