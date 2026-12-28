/**
 * SGCC 国家电网 —— 数据类型定义
 * 数据来源：网上国网 App 3.2.3 官方直连接口（SM2/SM3/SM4 + Turing 设备令牌），
 * 返回结构与旧 wsgw 重写接口保持一致，业务层无需改动。
 */

/** 接口原始结构（只声明我们实际用到的字段） */
export interface RawUserInfo {
  consNo_dst?: string
  consName_dst?: string
}

export interface RawDayEleItem {
  day: string
  dayElePq: string
  /** 尖时段电量 */
  thisTPq?: string
  /** 峰时段电量 */
  thisPPq?: string
  /** 平时段电量 */
  thisNPq?: string
  /** 谷时段电量 */
  thisVPq?: string
  /** 深谷时段电量 */
  thisDVPq?: string
  /** 当日金额 */
  thisAmt?: string
}

export interface RawMonthEleItem {
  month: string
  monthEleNum: string
  monthEleCost: string
}

export interface RawEleBill {
  date?: string
  sumMoney?: string | number
  /** 存在该字段代表是后付费账户 */
  accountBalance?: string | number
}

export interface RawAccount {
  userInfo?: RawUserInfo
  arrearsOfFees?: boolean
  eleBill?: RawEleBill
  dayElecQuantity31?: {
    sevenEleList?: RawDayEleItem[]
  }
  monthElecQuantity?: {
    mothEleList?: RawMonthEleItem[]
    dataInfo?: {
      totalEleNum?: string | number
      totalEleCost?: string | number
    }
  }
  stepElecQuantity?: Array<{
    electricParticulars?: {
      totalYearPq?: string | number
      /** 第一档上限（度） */
      step1Cap?: number
      /** 第二档上限（度，= step1Cap + secondRefPq） */
      step2Cap?: number
      /** 当前档位 1/2/3 */
      levelStdCode?: number
    }
  }>
  /** 本月实时累计电量（日用电接口 totalPq） */
  monthTotal?: string | number
}

/** 归一化后的按日用电 */
export interface DayEle {
  /** 形如 20260821 */
  label: string
  elePq: number
  /** 尖时段电量（度），无数据为 0 */
  t?: number
  /** 峰时段电量（度） */
  p?: number
  /** 平时段电量（度） */
  n?: number
  /** 谷时段电量（度） */
  v?: number
  /** 深谷时段电量（度） */
  dv?: number
  /** 当日电费（元），无数据为 0 */
  amt?: number
}

/** 归一化后的按月用电 */
export interface MonthEle {
  /** 形如 202608 */
  label: string
  elePq: number
  cost: number
}

/** 供小组件直接消费的视图模型 */
export interface BillViewModel {
  /** 户名 */
  consName: string
  /** 户号 */
  consNo: string
  /** 是否欠费 */
  isOverdue: boolean
  /** 是否后付费账户 */
  isPostPaid: boolean
  /** 账户余额 / 待缴金额 */
  remainFee: number
  /** 上期（最近一个完整月）电费 */
  monthFee: number
  /** 上期电量 */
  monthUsage: number
  /** 年度累计电费 */
  yearFee: number
  /** 年度累计电量 */
  yearUsage: number
  /** 本月累计电量 */
  currentMonthEle: number
  /** 最近一天用电量 */
  dayFee: number
  /** 近 31 日用电明细（时间升序） */
  dayElePq: DayEle[]
  /** 近 12 月用电明细（时间升序） */
  monthElePq: MonthEle[]
  /** 数据更新时间，形如 2026-08-22 17:30:00 */
  update: string
  /** 数据是否来自缓存 */
  fromCache: boolean
  /** 缓存写入距今的分钟数，无缓存为 -1 */
  cacheAgeMinutes: number
  /** 阶梯用电状态 */
  step: StepInfo
  /** 本月电费（峰谷分时 + 阶梯累进） */
  forecast: MonthForecast
}

/** 本月电费 */
export interface MonthForecast {
  /** 可预测（有峰谷数据且当月已过天数足够） */
  valid: boolean
  /** 是否有真实峰谷分时数据（false 时界面应隐藏峰谷比例） */
  hasTou: boolean
  /** 本月已用电量（度） */
  usedPq: number
  /** 本月已过天数 */
  daysPassed: number
  /** 本月总天数 */
  daysTotal: number
  /** 峰时段已用量（度） */
  peakPq: number
  /** 谷时段已用量（度） */
  valleyPq: number
  /** 平时段已用量（度） */
  normalPq: number
  /** 尖时段已用量（度） */
  sharpPq: number
  /** 峰电量占比（0-1） */
  peakRatio: number
  /** 谷电量占比（0-1） */
  valleyRatio: number
  /** 本月已产生电费（元，按峰谷分时 + 阶梯累进计算） */
  usedFee: number
  /** 本月累计电费（= usedFee，不做剩余天数外推） */
  forecastFee: number
  /** 本月已用电量（= usedPq，保留字段兼容） */
  forecastPq: number
  /** 与上月同期相比的电费差额（正=增加，负=减少；无上月数据时为 0） */
  feeDiff: number
  /** 上月同期电费（按电量线性比例推算；无上月数据时为 0） */
  lastMonthSamePeriodFee: number
  /** 与上月同期相比的电量差额（度，正=增多，负=减少；无上月数据时为 0） */
  pqDiff: number
  /** 上月同期电量（按比例推算；无上月数据时为 0） */
  lastMonthSamePeriodPq: number
  /** 预测所用当前阶梯档位 1/2/3 */
  level: 1 | 2 | 3
  /** 年累计电量（阶梯口径） */
  yearAccuPq: number
  /** 第一档上限（度） */
  step1Cap: number
  /** 第二档上限（度） */
  step2Cap: number
  /** 距下一档还差多少度，已在第三档时为 0 */
  remainToNext: number
}

/** 阶梯用电状态 */
export interface StepInfo {
  /** 当前档位 1/2/3 */
  level: 1 | 2 | 3
  /** 累计用电量（按计算口径） */
  usage: number
  /** 已用电量百分比（全量模式=占 maxScale，阶梯模式=当前阶梯内进度） */
  percent: number
  /** 距下一档还剩多少度，已在第三档时为 0；超出第三档时为负数 */
  remain: number
  /** 本档位上限，第三档为 step3 */
  threshold: number
  /** 实际使用的第二档阈值（度）；横条刻度与文字共用，避免设置覆盖后不一致 */
  step2: number
  /** 实际使用的第三档阈值（度） */
  step3: number
  /** 是否超出第三档 */
  isOverLimit: boolean
  /** 超出第三档的度数（不超出时为 0） */
  exceed: number
  /** 超出百分比（超出度数占 step3 的比例，不超出时为 0） */
  exceedPercent: number
  /** 进度条缩放上限：不超出时=step3，超出时=usage（动态扩展） */
  maxScale: number
}

/** 右侧面板可选择的指标项 */
export type MetricKey =
  | 'monthFee'
  | 'monthUsage'
  | 'yearFee'
  | 'yearUsage'
  | 'currentMonthEle'
  | 'dayFee'
  | 'remainFee'
  | 'dayChart'
  | 'monthForecast'
  | 'step'
  | 'none'

/** 自定义组合可选指标 (全部指标, 样式库自定义编辑器用; 本地修正, 同步保留) */
export const METRIC_OPTIONS: [MetricKey, string][] = [
  ['monthForecast', '本月电费'], ['currentMonthEle', '本月电量'],
  ['monthFee', '上期电费'], ['monthUsage', '上月电量'],
  ['yearFee', '年度电费'], ['yearUsage', '年度电量'],
  ['remainFee', '电费余额'], ['dayFee', '近日用电'],
  ['dayChart', '近日用电图表'], ['step', '阶梯电量'], ['none', '不显示'],
]

/** 每行显示模式：组合一/二/三 或 阶梯电量 */
export type RowDisplayMode = 'group1' | 'group2' | 'group3' | 'step'

/** 组件可配置项 */
export interface SGCCSettings {
  /** 网上国网 App 登录手机号（官方直连接口） */
  phone: string
  /** 网上国网 App 登录密码（官方直连接口） */
  password: string
  /** 国网新设备验证的 6 位短信验证码 */
  smsCode: string
  /** 账户下标，多户时选择第几户 */
  accountIndex: number
  /** 数据刷新间隔（分钟），可选 240/360/480/720/1440，默认 480（8 小时） */
  interval: number
  /** 近日用电柱状图显示的天数 */
  dayAmount: number
  /** 柱状图颜色 */
  chartColor: string
  /** 主题强调色 */
  accentColor: string
  /** 是否显示户名（关闭则显示"国家电网"） */
  showConsName: boolean
  /** 后付费用户左栏显示余额（关闭则显示上期电费） */
  showBalanceForPostPaid: boolean
  /** 柱状图标注用电度数（仅 7 天以下生效，启用后柱子间距翻倍） */
  showChartValues: boolean
  /** 近日用电柱状图底部显示日期区间（MM.DD~MM.DD），默认关闭 */
  showChartDateRange: boolean
  /** 国网 logo 边长（像素），默认 48 */
  logoSize: number
  /** 近日用电保留小数位数（0-2） */
  dayFeeDecimals: number

  /** 阶梯百分比计算方式：全量 = 占第三档比例，阶梯 = 当前阶梯内进度 */
  stepPercentMode: '全量' | '阶梯'
  /** 阶梯进度条样式：三色 = 三段渐变色，纯色 = 原始单色 */
  stepBarStyle: '三色' | '纯色'
  /** 电价方案：普通阶梯（单电价）或峰谷阶梯（分时电价） */
  pricePlan: '普通阶梯' | '峰谷阶梯'

  /* ── 自定义电价（元/度）。为 0 时用浙江默认值 ── */
  /** 峰谷方案：第一档峰价 */
  price1Peak: number
  /** 峰谷方案：第一档谷价 */
  price1Valley: number
  /** 峰谷方案：第二档峰价 */
  price2Peak: number
  /** 峰谷方案：第二档谷价 */
  price2Valley: number
  /** 峰谷方案：第三档峰价 */
  price3Peak: number
  /** 峰谷方案：第三档谷价 */
  price3Valley: number
  /** 普通阶梯方案：第一档电价 */
  price1Flat: number
  /** 普通阶梯方案：第二档电价 */
  price2Flat: number
  /** 普通阶梯方案：第三档电价 */
  price3Flat: number

  /** 中号组件第一栏显示模式 */
  row1Display: RowDisplayMode
  /** 中号组件第二栏显示模式 */
  row2Display: RowDisplayMode
  /** 中号组件第三栏显示模式 */
  row3Display: RowDisplayMode
  /** 组合一左侧内容 */
  group1Left: MetricKey
  /** 组合一右侧内容 */
  group1Right: MetricKey
  /** 组合二左侧内容 */
  group2Left: MetricKey
  /** 组合二右侧内容 */
  group2Right: MetricKey
  /** 组合三左侧内容 */
  group3Left: MetricKey
  /** 组合三右侧内容 */
  group3Right: MetricKey
  /** 阶梯计量口径：按月 / 双月 / 按年累计 */
  stepMode: '月' | '双月' | '年'
  /** 阶梯第二档阈值（度）。0 表示按月份自动 */
  step2: number
  /** 阶梯第三档阈值（度）。0 表示按月份自动 */
  step3: number
  /** 自定义户名，按账户下标存放（index -> 户名）。桌面小组件参数可复用它们区分多户 */
  accNames: string[]
  /** 中号预设样式 id（'custom' = 用上面的三栏/组合字段自定义；本地修正，同步保留） */
  stylePreset: string
  /** 小号预设样式 id（'custom' = 用 smallLeft/smallRight 自定义） */
  stylePresetSmall: string
  /** 小号底部左侧指标 */
  smallLeft: MetricKey
  /** 小号底部右侧指标 */
  smallRight: MetricKey
  /** 大号预设样式 id（'follow' 跟随中号 / 'custom' 用 large* 字段自定义） */
  stylePresetLarge: string
  /** 大号上半三栏/组合（自定义时用） */
  largeRow1Display: RowDisplayMode
  largeRow2Display: RowDisplayMode
  largeRow3Display: RowDisplayMode
  largeGroup1Left: MetricKey
  largeGroup1Right: MetricKey
  largeGroup2Left: MetricKey
  largeGroup2Right: MetricKey
  largeGroup3Left: MetricKey
  largeGroup3Right: MetricKey
  /** 大号下半指标块：auto 自动 / metrics 四指标 / step 阶梯条 */
  largeLowerBlock: 'auto' | 'metrics' | 'step'
  /** 大号下半图表：auto 自动 / day 近日用电 / month 月度用电 */
  largeLowerChart: 'auto' | 'day' | 'month'
}

export const DEFAULT_SETTINGS: SGCCSettings = {
  phone: '',
  password: '',
  smsCode: '',
  accountIndex: 0,
  interval: 480,
  dayAmount: 7,
  chartColor: '#0db38e',
  accentColor: '#3A9690',
  showConsName: true,
  showBalanceForPostPaid: false,
  showChartValues: false,
  showChartDateRange: false,
  logoSize: 48,
  dayFeeDecimals: 2,
  stepPercentMode: '全量',
  stepBarStyle: '三色',
  pricePlan: '峰谷阶梯',
  price1Peak: 0,
  price1Valley: 0,
  price2Peak: 0,
  price2Valley: 0,
  price3Peak: 0,
  price3Valley: 0,
  price1Flat: 0,
  price2Flat: 0,
  price3Flat: 0,
  row1Display: 'group1',
  row2Display: 'step',
  row3Display: 'group3',
  group1Left: 'yearFee',
  group1Right: 'monthUsage',
  group2Left: 'yearUsage',
  group2Right: 'currentMonthEle',
  group3Left: 'dayChart',
  group3Right: 'dayFee',
  stepMode: '年',
  step2: 0,
  step3: 0,
  accNames: [],
  stylePreset: 'classic',
  stylePresetSmall: 'classic',
  smallLeft: 'currentMonthEle',
  smallRight: 'dayFee',
  stylePresetLarge: 'follow',
  largeRow1Display: 'group1',
  largeRow2Display: 'step',
  largeRow3Display: 'group3',
  largeGroup1Left: 'yearFee',
  largeGroup1Right: 'monthUsage',
  largeGroup2Left: 'yearUsage',
  largeGroup2Right: 'currentMonthEle',
  largeGroup3Left: 'dayChart',
  largeGroup3Right: 'dayFee',
  largeLowerBlock: 'auto',
  largeLowerChart: 'auto',
}

/* ── 预设样式库（本地修正，同步保留）：小/中/大各一套预设 + 自定义组合 ── */
export interface StylePreset {
  id: string; name: string; desc: string; icon: string
  rows: [RowDisplayMode, RowDisplayMode, RowDisplayMode]
  groups: [[MetricKey, MetricKey], [MetricKey, MetricKey], [MetricKey, MetricKey]]
}
export const STYLE_PRESETS: StylePreset[] = [
  { id: 'classic', name: '经典', icon: 'rectangle.3.group.fill', desc: '年度电费/上月电量、阶梯电量、近日用电图表',
    rows: ['group1', 'step', 'group3'],
    groups: [['yearFee', 'monthUsage'], ['yearUsage', 'currentMonthEle'], ['dayChart', 'dayFee']] },
  { id: 'fee', name: '电费优先', icon: 'yensign.circle.fill', desc: '本月电费/余额、上期/年度电费、阶梯电量',
    rows: ['group1', 'group2', 'step'],
    groups: [['monthForecast', 'remainFee'], ['monthFee', 'yearFee'], ['dayChart', 'dayFee']] },
  { id: 'usage', name: '电量优先', icon: 'bolt.fill', desc: '本月/上月电量、年度电量/近日用电、图表',
    rows: ['group1', 'group2', 'group3'],
    groups: [['currentMonthEle', 'monthUsage'], ['yearUsage', 'dayFee'], ['dayChart', 'none']] },
  { id: 'chart', name: '图表', icon: 'chart.bar.fill', desc: '近日用电图表打头，本月与年度随后',
    rows: ['group3', 'group1', 'group2'],
    groups: [['monthForecast', 'currentMonthEle'], ['yearFee', 'yearUsage'], ['dayChart', 'dayFee']] },
  { id: 'step', name: '阶梯', icon: 'stairs', desc: '阶梯电量打头，本月电费电量与图表随后',
    rows: ['step', 'group1', 'group3'],
    groups: [['monthForecast', 'currentMonthEle'], ['yearFee', 'yearUsage'], ['dayChart', 'dayFee']] },
  { id: 'minimal', name: '简洁', icon: 'rectangle.compress.vertical', desc: '只看本月电费电量与余额/近日用电',
    rows: ['group1', 'group2', 'group3'],
    groups: [['monthForecast', 'currentMonthEle'], ['remainFee', 'dayFee'], ['none', 'none']] },
  { id: 'full', name: '年度全览', icon: 'calendar', desc: '年度电费电量、本月电费电量、图表与近日用电',
    rows: ['group1', 'group2', 'group3'],
    groups: [['yearFee', 'yearUsage'], ['monthForecast', 'currentMonthEle'], ['dayChart', 'dayFee']] },
  { id: 'balance', name: '余额', icon: 'wallet.pass.fill', desc: '电费余额/上期电费、本月电费电量、阶梯电量',
    rows: ['group1', 'group2', 'step'],
    groups: [['remainFee', 'monthFee'], ['monthForecast', 'currentMonthEle'], ['dayChart', 'dayFee']] },
  { id: 'last', name: '上期回顾', icon: 'clock.arrow.circlepath', desc: '上期电费/上月电量、年度电费电量、阶梯电量',
    rows: ['group1', 'group2', 'step'],
    groups: [['monthFee', 'monthUsage'], ['yearFee', 'yearUsage'], ['dayChart', 'dayFee']] },
  { id: 'month', name: '本月', icon: 'chart.pie.fill', desc: '本月电费电量、余额/近日用电、近日用电图表',
    rows: ['group1', 'group2', 'group3'],
    groups: [['monthForecast', 'currentMonthEle'], ['remainFee', 'dayFee'], ['dayChart', 'none']] },
]
export const presetById = (id: string) => STYLE_PRESETS.find(p => p.id === id) ?? STYLE_PRESETS[0]

/** 小号预设：底部一对指标（主金额固定在上方） */
export interface SmallStylePreset {
  id: string; name: string; desc: string; icon: string
  left: MetricKey; right: MetricKey
}
export const SMALL_STYLE_PRESETS: SmallStylePreset[] = [
  { id: 'classic', name: '经典', icon: 'rectangle.3.group.fill', desc: '本月电量 / 近日用电', left: 'currentMonthEle', right: 'dayFee' },
  { id: 'fee', name: '电费优先', icon: 'yensign.circle.fill', desc: '本月电费 / 电费余额', left: 'monthForecast', right: 'remainFee' },
  { id: 'usage', name: '电量优先', icon: 'bolt.fill', desc: '本月电量 / 上月电量', left: 'currentMonthEle', right: 'monthUsage' },
  { id: 'year', name: '年度', icon: 'calendar', desc: '年度电费 / 年度电量', left: 'yearFee', right: 'yearUsage' },
  { id: 'last', name: '上期回顾', icon: 'clock.arrow.circlepath', desc: '上期电费 / 上月电量', left: 'monthFee', right: 'monthUsage' },
  { id: 'chart', name: '图表', icon: 'chart.bar.fill', desc: '近日用电图表 / 近日用电', left: 'dayChart', right: 'dayFee' },
  { id: 'step', name: '阶梯', icon: 'stairs', desc: '整行阶梯电量进度', left: 'step', right: 'none' },
  { id: 'minimal', name: '简洁', icon: 'rectangle.compress.vertical', desc: '只看本月电费', left: 'monthForecast', right: 'none' },
]
export const smallPresetById = (id: string) => SMALL_STYLE_PRESETS.find(p => p.id === id) ?? SMALL_STYLE_PRESETS[0]

/** 大号预设：上半三栏组合 + 下半指标块/图表 */
export interface LargeStylePreset extends StylePreset {
  lowerBlock: 'auto' | 'metrics' | 'step'
  lowerChart: 'auto' | 'day' | 'month'
}
export const LARGE_STYLE_PRESETS: LargeStylePreset[] = [
  { id: 'classic', name: '经典', icon: 'rectangle.3.group.fill', desc: '上半经典三栏，下半四指标 + 月度用电图',
    rows: ['group1', 'step', 'group3'],
    groups: [['yearFee', 'monthUsage'], ['yearUsage', 'currentMonthEle'], ['dayChart', 'dayFee']],
    lowerBlock: 'metrics', lowerChart: 'month' },
  { id: 'fee', name: '电费优先', icon: 'yensign.circle.fill', desc: '上半电费组合，下半阶梯条 + 近日用电图',
    rows: ['group1', 'group2', 'step'],
    groups: [['monthForecast', 'remainFee'], ['monthFee', 'yearFee'], ['dayChart', 'dayFee']],
    lowerBlock: 'step', lowerChart: 'day' },
  { id: 'usage', name: '电量优先', icon: 'bolt.fill', desc: '上半电量组合，下半阶梯条 + 月度用电图',
    rows: ['group1', 'group2', 'group3'],
    groups: [['currentMonthEle', 'monthUsage'], ['yearUsage', 'dayFee'], ['dayChart', 'none']],
    lowerBlock: 'step', lowerChart: 'month' },
  { id: 'chart', name: '图表', icon: 'chart.bar.fill', desc: '上半图表打头，下半四指标 + 近日用电大图',
    rows: ['group3', 'group1', 'group2'],
    groups: [['monthForecast', 'currentMonthEle'], ['yearFee', 'yearUsage'], ['dayChart', 'dayFee']],
    lowerBlock: 'metrics', lowerChart: 'day' },
  { id: 'step', name: '阶梯', icon: 'stairs', desc: '上半阶梯打头，下半四指标 + 月度用电图',
    rows: ['step', 'group1', 'group3'],
    groups: [['monthForecast', 'currentMonthEle'], ['yearFee', 'yearUsage'], ['dayChart', 'dayFee']],
    lowerBlock: 'metrics', lowerChart: 'month' },
  { id: 'full', name: '年度全览', icon: 'calendar', desc: '上半年度/本月全指标，下半阶梯条 + 月度用电图',
    rows: ['group1', 'group2', 'group3'],
    groups: [['yearFee', 'yearUsage'], ['monthForecast', 'currentMonthEle'], ['dayChart', 'dayFee']],
    lowerBlock: 'step', lowerChart: 'month' },
  { id: 'minimal', name: '简洁', icon: 'rectangle.compress.vertical', desc: '上半只看本月与余额，下半四指标 + 近日用电图',
    rows: ['group1', 'group2', 'group3'],
    groups: [['monthForecast', 'currentMonthEle'], ['remainFee', 'dayFee'], ['none', 'none']],
    lowerBlock: 'metrics', lowerChart: 'day' },
]
export const largePresetById = (id: string) => LARGE_STYLE_PRESETS.find(p => p.id === id) ?? LARGE_STYLE_PRESETS[0]

function withRowsGroups(s: SGCCSettings, p: StylePreset): SGCCSettings {
  return { ...s, row1Display: p.rows[0], row2Display: p.rows[1], row3Display: p.rows[2],
    group1Left: p.groups[0][0], group1Right: p.groups[0][1],
    group2Left: p.groups[1][0], group2Right: p.groups[1][1],
    group3Left: p.groups[2][0], group3Right: p.groups[2][1] }
}

/** 按尺寸把所选预设/自定义组合套到设置上（返回副本，不改存档；旧存档自动迁移） */
export function applyStylePreset(s: SGCCSettings, family: string = 'systemMedium'): SGCCSettings {
  if (family === 'systemSmall') {
    if (s.stylePresetSmall === 'custom') return s
    const p = smallPresetById(s.stylePresetSmall)
    return { ...s, smallLeft: p.left, smallRight: p.right }
  }
  if (family === 'systemLarge' || family === 'systemExtraLarge') {
    if (s.stylePresetLarge === 'follow' || !s.stylePresetLarge) {
      return { ...applyStylePreset(s, 'systemMedium'), largeLowerBlock: 'auto', largeLowerChart: 'auto' }
    }
    if (s.stylePresetLarge === 'custom') {
      return { ...s,
        row1Display: s.largeRow1Display, row2Display: s.largeRow2Display, row3Display: s.largeRow3Display,
        group1Left: s.largeGroup1Left, group1Right: s.largeGroup1Right,
        group2Left: s.largeGroup2Left, group2Right: s.largeGroup2Right,
        group3Left: s.largeGroup3Left, group3Right: s.largeGroup3Right }
    }
    const p = largePresetById(s.stylePresetLarge)
    return { ...withRowsGroups(s, p), largeLowerBlock: p.lowerBlock, largeLowerChart: p.lowerChart }
  }
  if (s.stylePreset === 'custom') return s
  return withRowsGroups(s, presetById(s.stylePreset))
}
