/**
 * SGCC 国家电网电量小组件 —— 设置页（Scripting 移植版）。
 *
 * 移植（Scripting 版）：SylvanRoe · telegram: @Air_QT
 * 维护：jpcnmm · telegram: @jpcnmm
 *
 * 原作者（原 Scriptable 脚本）声明：
 * @author: 脑瓜
 * @feedback: https://t.me/Scriptable_CN
 * telegram: @anker1209
 * version: 2.3.3
 * update: 2026/08/11
 * 原创UI，修改套用请注明来源
 * 数据接口：网上国网 App 3.2.3 官方直连（SM2/SM3/SM4 + Turing 设备令牌），
 * 移植自 Scriptable SGCC.js v2.3.4，无需 wsgw 重写与代理工具。
 */
import {
  Script,
  Navigation,
  NavigationStack,
  Text,
  Button,
  Toggle,
  Picker,
  TextField,
  ColorPicker,
  SecureField,
  HStack,
  VStack,
  Rectangle,
  Spacer,
  Image,
  Widget,
  ScrollView,
  Tab,
  TabView,
  ZStack,
  useEffect,
  useState,
  useObservable,
  Device,
  RoundedRectangle,
  type Color,
} from 'scripting'
import { loadSettings, saveSettings, resetSettings } from './lib/store'
import { getBillData, listAccounts, sendSmsCode } from './lib/api'
import { importFromBoxJS } from './lib/boxjs'
import { clearCache, writeCache, CACHE_DIR } from './lib/cache'
import { DEFAULT_SETTINGS, type BillViewModel, type SGCCSettings, type MetricKey, type RowDisplayMode } from './lib/types'
import { SGCCWidgetView, sgccDemoViewModel, refreshPreviewSettings, type SGCCFamily } from './widget'
import { Block, Chip, Grid, Group, InfoRow, NavTile, Page, PickerRow, SmallButton, Stage, ActionRow, NavRow } from './kit'

/* ------------------------------------------------------------------ */
/* Genesis 设计符号（极简卡片世界观）                                  */
/* ------------------------------------------------------------------ */
const G = {
  bg: 'systemGroupedBackground',
  card: 'regularMaterial',
  text: 'label',
  sub: 'secondaryLabel',
  hairline: 'separator',
  accent: '#6366F1',
  accentDark: '#4F46E5',
  danger: '#EF4444',
} as const

type Account = { index: number; consNo: string; consName: string }

/** 脚本版本号（与 script.json 保持一致） */
const SCRIPT_VERSION = '1.3.8'
const HAS_GLASS = Number((Device.systemVersion || '0').split('.')[0]) >= 26

type PatchFn = <K extends keyof SGCCSettings>(key: K, value: SGCCSettings[K]) => void

type Node = JSX.Element | string | number | null

/* ------------------------------------------------------------------ */
/* Genesis 基础组件库                                                  */
/* ------------------------------------------------------------------ */

/** 页面主背景 + 滚动容器 */
function GPage({ children, nav, large, bar }: { children: any; nav?: string; large?: boolean; bar?: any }) {
  return (
    <ScrollView
      navigationTitle={nav ?? ''}
      navigationBarTitleDisplayMode={large ? 'large' : nav ? 'inline' : 'automatic'}
      background={<Rectangle fill="systemGroupedBackground" ignoresSafeArea />}
      toolbar={bar}
    >
      <VStack alignment="leading" spacing={0} padding={{ horizontal: 16, vertical: 16 }}>
        {children}
      </VStack>
    </ScrollView>
  )
}

/** 卡片：系统液态玻璃 (iOS 26+ glassEffect), 低版本 regularMaterial; 本地修正，同步保留 */
function GCard({ children, padding = 16 }: { children: any; padding?: number }) {
  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={padding}
      {...(HAS_GLASS ? { glassEffect: { type: 'rect', cornerRadius: 12 } } : { background: <RoundedRectangle cornerRadius={12} style="continuous" fill="regularMaterial" /> })}
      frame={{ maxWidth: 'infinity' }}
    >
      {children}
    </VStack>
  )
}

/** 卡片组标题（灰色小字） */
function GLabel({ children }: { children: any }) {
  return (
    <Text font={11} fontWeight="semibold" foregroundStyle={G.sub}>
      {children}
    </Text>
  )
}

/** 卡片组标题行：标题 + 可选操作（排版在卡片上方，非卡片内） */
function GSectionHeader({ title }: { title: string }) {
  return (
    <VStack alignment="leading" spacing={0} padding={{ bottom: 8 }} frame={{ maxWidth: 'infinity' }}>
      <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
        <GLabel>{title}</GLabel>
        <Spacer />
      </HStack>
    </VStack>
  )
}

/** 细分隔线 */
function GHairline() {
  return <Rectangle fill={G.hairline} frame={{ height: 1 }} />
}

/** 卡片内字段说明（灰色小字） */
function GNote({ children }: { children: any }) {
  return (
    <Text font={12} foregroundStyle={G.sub}>
      {children}
    </Text>
  )
}

/** 主填充按钮（Genesis：accent 填充 + 白字 + 6 圆角 + semibold） */
function GFillButton({
  title,
  action,
  disabled = false,
  danger = false,
  icon,
}: {
  title: string
  action: () => void
  disabled?: boolean
  danger?: boolean
  icon?: string
}) {
  const color = danger ? G.danger : G.accent
  return (
    <Button
      action={action}
      disabled={disabled}
      frame={{ maxWidth: 'infinity' }}
    >
      <HStack
        alignment="center"
        spacing={8}
        padding={{ vertical: 12, horizontal: 16 }}
        frame={{ maxWidth: 'infinity' }}
        background={{ style: disabled ? G.sub : color, shape: { type: 'rect', cornerRadius: 6 } }}
      >
        {icon ? (
          <Image systemName={icon} imageScale="small" foregroundStyle="white" />
        ) : null}
        <Text font={14} fontWeight="semibold" foregroundStyle="white">
          {title}
        </Text>
      </HStack>
    </Button>
  )
}

/** 次级按钮（Genesis：透明底 + 1px 描边 + 6 圆角 + medium 字重） */
function GSecondaryButton({
  title,
  action,
  disabled = false,
}: {
  title: string
  action: () => void
  disabled?: boolean
}) {
  return (
    <Button action={action} disabled={disabled} frame={{ maxWidth: 'infinity' }}>
      <HStack
        alignment="center"
        spacing={8}
        padding={{ vertical: 12, horizontal: 16 }}
        frame={{ maxWidth: 'infinity' }}
        background={{ style: 'clear', shape: { type: 'rect', cornerRadius: 6 } }}
        border={{ style: 'separator', width: 1 }}
      >
        <Text font={14} fontWeight="medium" foregroundStyle={disabled ? G.sub : G.accent}>
          {title}
        </Text>
      </HStack>
    </Button>
  )
}

/** 设置行：左文案 + 右侧控件，统一 44pt 标准行高（与系统 Toggle/ColorPicker 对齐） */
function GRow({ label, children }: { label: any; children: any }) {
  return (
    <HStack
      alignment="center"
      spacing={12}
      padding={{ vertical: 0 }}
      frame={{ maxWidth: 'infinity', minHeight: 44 }}
    >
      <Text font={14} foregroundStyle={G.text}>
        {label}
      </Text>
      <Spacer />
      {children}
    </HStack>
  )
}

/** 导航入口行（Genesis 卡片内，44pt 标准行高） */
function GNavRow({ icon, title, onPress }: { icon: string; title: string; onPress: () => void }) {
  return (
    <Button action={onPress} frame={{ maxWidth: 'infinity' }}>
      <HStack
        alignment="center"
        spacing={12}
        padding={{ vertical: 8 }}
        frame={{ maxWidth: 'infinity', minHeight: 32 }}
      >
        <Image systemName={icon} imageScale="medium" foregroundStyle={G.accent} frame={{ width: 24, height: 24 }} />
        <Text font={14} fontWeight="medium" foregroundStyle={G.text}>
          {title}
        </Text>
        <Spacer />
        <Image systemName="chevron.right" imageScale="small" foregroundStyle={G.sub} frame={{ width: 16, height: 16 }} />
      </HStack>
    </Button>
  )
}

/* ------------------------------------------------------------------ */
/* 指标选项与行模式（原逻辑保留）                                    */
/* ------------------------------------------------------------------ */

const ROW_MODES = [
  { tag: 0, value: 'group1' as const, label: '组合一' },
  { tag: 1, value: 'group2' as const, label: '组合二' },
  { tag: 2, value: 'group3' as const, label: '组合三' },
  { tag: 3, value: 'step' as const, label: '阶梯电量' },
]

const METRIC_OPTIONS = [
  // 费用类：账单金额相关（常用在前）
  { tag: 9, value: 'monthForecast' as const, label: '本月电费' },
  { tag: 0, value: 'monthFee' as const, label: '上期电费' },
  { tag: 2, value: 'yearFee' as const, label: '年度电费' },
  { tag: 6, value: 'remainFee' as const, label: '电费余额' },
  // 电量类：用电度数相关
  { tag: 4, value: 'currentMonthEle' as const, label: '本月电量' },
  { tag: 1, value: 'monthUsage' as const, label: '上月电量' },
  { tag: 3, value: 'yearUsage' as const, label: '年度电量' },
  // 图表类：可视化数据
  { tag: 7, value: 'dayChart' as const, label: '日用电图表' },
  { tag: 5, value: 'dayFee' as const, label: '近日用电' },
  // 其他
  { tag: 8, value: 'none' as const, label: '不显示' },
]

const rowModeTag = (mode: RowDisplayMode) => ROW_MODES.find(r => r.value === mode)?.tag ?? 0
const metricKeyTag = (key: MetricKey) => METRIC_OPTIONS.find(m => m.value === key)?.tag ?? 0

function rowModePickers(settings: SGCCSettings, patch: PatchFn): JSX.Element[] {
  const rows: Array<{ rowNum: 1 | 2 | 3; label: string }> = [
    { rowNum: 1, label: '第一栏' },
    { rowNum: 2, label: '第二栏' },
    { rowNum: 3, label: '第三栏' },
  ]
  return rows.map(({ rowNum, label }) => {
    const displayKey = rowNum === 1 ? 'row1Display' : rowNum === 2 ? 'row2Display' : 'row3Display'
    const mode = settings[displayKey]
    return (
      <GRow key={`row${rowNum}-mode`} label={label}>
        <Picker
          title=""
          value={rowModeTag(mode)}
          onChanged={(v: number) => {
            const m = ROW_MODES.find(r => r.tag === v)
            if (m) patch(displayKey, m.value)
          }}
          pickerStyle="menu"
        >
          {ROW_MODES.map(r => (
            <Text key={r.tag} tag={r.tag}>{r.label}</Text>
          ))}
        </Picker>
      </GRow>
    )
  })
}

function groupContentPickers(settings: SGCCSettings, patch: PatchFn): JSX.Element[] {
  const groups: Array<{ gn: 1 | 2 | 3; label: string }> = [
    { gn: 1, label: '组合一' },
    { gn: 2, label: '组合二' },
    { gn: 3, label: '组合三' },
  ]
  const items: JSX.Element[] = []
  for (const { gn, label } of groups) {
    const leftKey = `group${gn}Left` as 'group1Left' | 'group2Left' | 'group3Left'
    const rightKey = `group${gn}Right` as 'group1Right' | 'group2Right' | 'group3Right'
    items.push(
      <GRow key={`group${gn}-left`} label={`${label} · 左栏`}>
        <Picker
          title=""
          value={metricKeyTag(settings[leftKey])}
          onChanged={(v: number) => {
            const m = METRIC_OPTIONS.find(o => o.tag === v)
            if (m) patch(leftKey, m.value)
          }}
          pickerStyle="menu"
        >
          {METRIC_OPTIONS.map(o => (
            <Text key={o.tag} tag={o.tag}>{o.label}</Text>
          ))}
        </Picker>
      </GRow>,
      <GRow key={`group${gn}-right`} label={`${label} · 右栏`}>
        <Picker
          title=""
          value={metricKeyTag(settings[rightKey])}
          onChanged={(v: number) => {
            const m = METRIC_OPTIONS.find(o => o.tag === v)
            if (m) patch(rightKey, m.value)
          }}
          pickerStyle="menu"
        >
          {METRIC_OPTIONS.map(o => (
            <Text key={o.tag} tag={o.tag}>{o.label}</Text>
          ))}
        </Picker>
      </GRow>,
    )
  }
  return items
}

/* ------------------------------------------------------------------ */
/* 电价行（原逻辑保留）                                              */
/* ------------------------------------------------------------------ */

function PriceRow({ label, peak, valley, peakPh, valleyPh, onPeak, onValley }: {
  label: string
  peak: number
  valley: number
  peakPh: string
  valleyPh: string
  onPeak: (v: number) => void
  onValley: (v: number) => void
}) {
  return (
    <HStack spacing={8} padding={{ vertical: 0 }} frame={{ maxWidth: 'infinity', minHeight: 44 }}>
      <Text font={14} foregroundStyle={G.text}>{label}</Text>
      <Spacer />
      <HStack spacing={8}>
        <Text font={13} foregroundStyle={G.sub}>峰</Text>
        <TextField
          title=""
          prompt={peakPh}
          value={peak > 0 ? String(peak) : ''}
          onChanged={v => onPeak(parseFloat(v) || 0)}
          frame={{ width: 92, height: 36 }}
        />
      </HStack>
      <HStack spacing={8}>
        <Text font={13} foregroundStyle={G.sub}>谷</Text>
        <TextField
          title=""
          prompt={valleyPh}
          value={valley > 0 ? String(valley) : ''}
          onChanged={v => onValley(parseFloat(v) || 0)}
          frame={{ width: 92, height: 36 }}
        />
      </HStack>
    </HStack>
  )
}

function FlatRow({ label, value, ph, onChange }: {
  label: string
  value: number
  ph: string
  onChange: (v: number) => void
}) {
  return (
    <HStack spacing={8} padding={{ vertical: 0 }} frame={{ maxWidth: 'infinity', minHeight: 44 }}>
      <Text font={14} foregroundStyle={G.text}>{label}</Text>
      <Spacer />
      <TextField
        title=""
        prompt={ph}
        value={value > 0 ? String(value) : ''}
        onChanged={v => onChange(parseFloat(v) || 0)}
        frame={{ width: 120, height: 36 }}
      />
    </HStack>
  )
}

/* ------------------------------------------------------------------ */
/* 二级页：显示设置                                                  */
/* ------------------------------------------------------------------ */

interface DisplaySettingsProps {
  settings: SGCCSettings
  patch: PatchFn
}

function DisplaySettingsView({ settings, patch }: DisplaySettingsProps) {
  return (
    <GPage nav="显示设置">
      {/* 显示 */}
      <GSectionHeader title="通用设置" />
      <GCard>
        <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity' }}>
          <GRow label="国网 Logo 尺寸">
            <Picker
              title=""
              value={settings.logoSize}
              onChanged={(v: number) => patch('logoSize', v)}
              pickerStyle="menu"
            >
              {[40, 42, 44, 46, 48, 50, 52, 54, 56].map(n => (
                <Text key={String(n)} tag={n}>{`${n}`}</Text>
              ))}
            </Picker>
          </GRow>
          <GHairline />
          <GRow label="显示户名">
            <Toggle
              title=""
              value={settings.showConsName}
              onChanged={v => patch('showConsName', v)}
            />
          </GRow>
          <GHairline />
          <GRow label="左栏显示余额">
            <Toggle
              title=""
              value={settings.showBalanceForPostPaid}
              onChanged={v => patch('showBalanceForPostPaid', v)}
            />
          </GRow>
          <GHairline />
          <GRow label="主题色">
            <ColorPicker
              title=""
              value={settings.accentColor as Color}
              onChanged={v => patch('accentColor', v as string)}
              supportsOpacity={false}
            />
          </GRow>
        </VStack>
      </GCard>

      {/* 三栏模式 */}
      <VStack alignment="leading" spacing={0} padding={{ top: 20 }} frame={{ maxWidth: 'infinity' }}>
        <GSectionHeader title="三栏模式" />
        <GCard>
          <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity' }}>
            {rowModePickers(settings, patch)}
          </VStack>
        </GCard>
      </VStack>

      {/* 组合内容 */}
      <VStack alignment="leading" spacing={0} padding={{ top: 20 }} frame={{ maxWidth: 'infinity' }}>
        <GSectionHeader title="组合内容" />
        <GCard>
          <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity' }}>
            {groupContentPickers(settings, patch)}
          </VStack>
        </GCard>
      </VStack>

      {/* 柱状图 */}
      <VStack alignment="leading" spacing={0} padding={{ top: 20 }} frame={{ maxWidth: 'infinity' }}>
        <GSectionHeader title="柱状图" />
        <GCard>
          <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity' }}>
            <GRow label="柱状图显示度数（≤7天）">
              <Toggle
                title=""
                value={settings.showChartValues}
                onChanged={v => patch('showChartValues', v)}
              />
            </GRow>
            <GHairline />
            <GRow label="柱状图显示日期区间">
              <Toggle
                title=""
                value={settings.showChartDateRange}
                onChanged={v => patch('showChartDateRange', v)}
              />
            </GRow>
            <GHairline />
            <GRow label="柱状图天数">
              <Picker
                title=""
                value={settings.dayAmount}
                onChanged={(v: number) => patch('dayAmount', v)}
                pickerStyle="menu"
              >
                {[5, 6, 7, 8, 9, 10, 11, 12, 14].map(n => (
                  <Text key={String(n)} tag={n}>{`${n} 天`}</Text>
                ))}
              </Picker>
            </GRow>
            <GHairline />
            <GRow label="近日用电小数位">
              <Picker
                title=""
                value={settings.dayFeeDecimals}
                onChanged={(v: number) => patch('dayFeeDecimals', v)}
                pickerStyle="menu"
              >
                {[0, 1, 2].map(n => (
                  <Text key={String(n)} tag={n}>{n === 0 ? '整数' : `${n} 位`}</Text>
                ))}
              </Picker>
            </GRow>
            <GHairline />
            <GRow label="柱状图颜色">
              <ColorPicker
                title=""
                value={settings.chartColor as Color}
                onChanged={v => patch('chartColor', v as string)}
                supportsOpacity={false}
              />
            </GRow>
          </VStack>
        </GCard>
      </VStack>

      {/* 阶梯电量 */}
      <VStack alignment="leading" spacing={0} padding={{ top: 20 }} frame={{ maxWidth: 'infinity' }}>
        <GSectionHeader title="阶梯电量" />
        <GCard>
          <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity' }}>
            <GRow label="阶梯电量计算周期">
              <Picker
                title=""
                value={settings.stepMode}
                onChanged={(v: string) => patch('stepMode', v as '年' | '月' | '双月')}
                pickerStyle="menu"
              >
                <Text tag="年">年</Text>
                <Text tag="月">月</Text>
                <Text tag="双月">双月</Text>
              </Picker>
            </GRow>
            <GHairline />
            <GRow label="第二档阈值">
              <TextField
                title=""
                prompt="0 = 自动"
                value={settings.step2 > 0 ? String(settings.step2) : ''}
                onChanged={v => patch('step2', parseInt(v, 10) || 0)}
                frame={{ width: 120 }}
              />
            </GRow>
            <GHairline />
            <GRow label="第三档阈值">
              <TextField
                title=""
                prompt="0 = 自动"
                value={settings.step3 > 0 ? String(settings.step3) : ''}
                onChanged={v => patch('step3', parseInt(v, 10) || 0)}
                frame={{ width: 120 }}
              />
            </GRow>
            <GHairline />
            <GRow label="阶梯百分比">
              <Picker
                title=""
                value={settings.stepPercentMode}
                onChanged={(v: string) => patch('stepPercentMode', v as '全量' | '阶梯')}
                pickerStyle="menu"
              >
                <Text tag="全量">全量（占第三档比例）</Text>
                <Text tag="阶梯">阶梯（当前阶梯进度）</Text>
              </Picker>
            </GRow>
            <GHairline />
            <GRow label="进度条样式">
              <Picker
                title=""
                value={settings.stepBarStyle}
                onChanged={(v: string) => patch('stepBarStyle', v as '三色' | '纯色')}
                pickerStyle="menu"
              >
                <Text tag="三色">三色（渐变过渡）</Text>
                <Text tag="纯色">纯色（原始单色）</Text>
              </Picker>
            </GRow>
          </VStack>
        </GCard>
      </VStack>

      {/* 阶梯电价 */}
      <VStack alignment="leading" spacing={0} padding={{ top: 20 }} frame={{ maxWidth: 'infinity' }}>
        <GSectionHeader title="阶梯电价" />
        <GCard>
          <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity' }}>
            <GNote>这组电价仅用于计算小组件的「本月电费」（按本月峰谷用电量 + 当前阶梯档位累进计算）。选当前账户实际执行的电价方案，并可按当地电价改成自定义值（留空用浙江默认）。</GNote>
            <VStack spacing={0} padding={{ top: 10 }} frame={{ maxWidth: 'infinity' }}>
              <GRow label="当前使用方案">
                <Picker
                  title=""
                  value={settings.pricePlan}
                  onChanged={(v: string) => patch('pricePlan', v as '普通阶梯' | '峰谷阶梯')}
                  pickerStyle="menu"
                >
                  <Text tag="峰谷阶梯">峰谷阶梯（分时电价）</Text>
                  <Text tag="普通阶梯">普通阶梯（单一电价）</Text>
                </Picker>
              </GRow>
            </VStack>
            <GHairline />
            {settings.pricePlan === '峰谷阶梯' ? (
              <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity' }}>
                <PriceRow label="第一档" peak={settings.price1Peak} valley={settings.price1Valley} peakPh="0.568" valleyPh="0.288" onPeak={v => patch('price1Peak', v)} onValley={v => patch('price1Valley', v)} />
                <GHairline />
                <PriceRow label="第二档" peak={settings.price2Peak} valley={settings.price2Valley} peakPh="0.618" valleyPh="0.338" onPeak={v => patch('price2Peak', v)} onValley={v => patch('price2Valley', v)} />
                <GHairline />
                <PriceRow label="第三档" peak={settings.price3Peak} valley={settings.price3Valley} peakPh="0.868" valleyPh="0.588" onPeak={v => patch('price3Peak', v)} onValley={v => patch('price3Valley', v)} />
              </VStack>
            ) : (
              <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity' }}>
                <FlatRow label="第一档" value={settings.price1Flat} ph="0.538" onChange={v => patch('price1Flat', v)} />
                <GHairline />
                <FlatRow label="第二档" value={settings.price2Flat} ph="0.588" onChange={v => patch('price2Flat', v)} />
                <GHairline />
                <FlatRow label="第三档" value={settings.price3Flat} ph="0.838" onChange={v => patch('price3Flat', v)} />
              </VStack>
            )}
          </VStack>
        </GCard>
      </VStack>

      <VStack alignment="leading" spacing={0} padding={{ top: 24 }} frame={{ maxWidth: 'infinity' }}>
      </VStack>
    </GPage>
  )
}

/* ------------------------------------------------------------------ */
/* 二级页：多户配置                                                  */
/* ------------------------------------------------------------------ */

interface MultiConfigProps {
  settings: SGCCSettings
  patchAccName: (index: number, value: string) => void
  addAccount: () => void
  removeAccount: (index: number) => void
}

function MultiConfigView({ settings, patchAccName, addAccount, removeAccount }: MultiConfigProps) {
  // 最少渲染 3 个槽位；用户添加过则按实际户数渲染
  const rowCount = Math.max(3, (settings.accNames ?? []).length)
  return (
    <GPage nav="多户配置">
      <GSectionHeader title="多户配置" />
      <GCard>
        <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity' }}>
          {Array.from({ length: rowCount }, (_, i) => (
            <VStack key={i} alignment="leading" spacing={0} frame={{ maxWidth: 'infinity' }}>
              {i > 0 ? <GHairline /> : null}
              <HStack spacing={10} frame={{ maxWidth: 'infinity' }}>
                <TextField
                  title={`户 ${i + 1} 名称`}
                  prompt="留空显示实际户名"
                  value={settings.accNames[i] ?? ''}
                  onChanged={v => patchAccName(i, v)}
                  frame={{ height: 40 }}
                />
                {i >= 3 ? (
                  <Button
                    action={() => removeAccount(i)}
                    frame={{ width: 40, height: 40 }}
                    disabled={rowCount <= 3}
                  >
                    <Image systemName="minus.circle.fill" foregroundStyle={G.danger} frame={{ width: 22, height: 22 }} />
                  </Button>
                ) : null}
              </HStack>
            </VStack>
          ))}
          <GHairline />
          <VStack alignment="leading" spacing={0} padding={{ top: 12 }} frame={{ maxWidth: 'infinity' }}>
            <GSecondaryButton title="添加账户" action={addAccount} />
          </VStack>
        </VStack>
      </GCard>
      <VStack alignment="leading" spacing={0} padding={{ top: 10 }} frame={{ maxWidth: 'infinity' }}>
        <GNote>账户 1-3 固定保留；添加的账户可随时删除。桌面上放多个小组件时，在每个小组件的「参数」里填对应的户名（或 1/2/3…），该小组件就会固定显示这一户。</GNote>
      </VStack>
      <VStack alignment="leading" spacing={0} padding={{ top: 24 }} frame={{ maxWidth: 'infinity' }}>
      </VStack>
    </GPage>
  )
}

/* ------------------------------------------------------------------ */
/* 主页: 参照三网组件配置页 — 底栏三页                                */
/* 小组件 (尺寸切换/舞台预览/立即刷新/其他尺寸/样式与外观) / 账号 / 设置 */
/* ------------------------------------------------------------------ */

const BOX: Record<string, { width: number; height: number }> = {
  systemSmall: { width: 158, height: 158 },
  systemMedium: { width: 338, height: 158 },
  systemLarge: { width: 338, height: 354 },
  accessoryRectangular: { width: 172, height: 76 },
}
const FAMILY_NAME: Record<string, string> = {
  systemSmall: '小号', systemMedium: '中号', systemLarge: '大号', accessoryRectangular: '锁屏长条',
}
const SIZES: SGCCFamily[] = ['systemSmall', 'systemMedium', 'systemLarge', 'accessoryRectangular']
const GALLERY: Record<string, number> = { systemSmall: 0.8, systemMedium: 0.62, systemLarge: 0.5 }

const hhmm = (t: number) => {
  const d = new Date(t)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function logoImage() {
  try { return UIImage.fromFile(`${Script.directory}/logo.png`) } catch { return null }
}

/** 按真实尺寸渲染预览; scale < 1 时整体缩小 (同三网 Preview) */
function Preview(props: { family: SGCCFamily; vm: BillViewModel; scale?: number }) {
  const box = BOX[props.family]
  const k = props.scale ?? 1
  const room = props.family.startsWith('system') ? 12 : 0
  return (
    <ZStack frame={{ width: box.width * k, height: (box.height + room) * k }}>
      <VStack frame={{ width: box.width, height: box.height + room }} scaleEffect={k}>
        <SGCCWidgetView vm={props.vm} logoImage={logoImage()} family={props.family} inApp />
      </VStack>
    </ZStack>
  )
}

type Shared = {
  settings: SGCCSettings
  patch: PatchFn
  patchAccName: (index: number, value: string) => void
  addAccount: () => void
  removeAccount: (index: number) => void
  accounts: Account[]
  status: string
  setStatus: (s: string) => void
  loading: boolean
  loadAccountList: () => Promise<void>
  sendSms: () => Promise<void>
  importBoxJS: () => Promise<void>
  vm: BillViewModel
  vmReal: boolean
  refreshPreview: (force?: boolean) => Promise<void>
  resetAll: () => void
  tapVersion: () => void
  devUnlocked: boolean
  probeReport: string
  runProbe: () => Promise<void>
  copyProbe: () => Promise<void>
  saveProbe: () => void
}

function Home() {
  const dismiss = Navigation.useDismiss()
  const [settings, setSettings] = useState<SGCCSettings>(loadSettings)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [probeReport, setProbeReport] = useState('')
  const [tapCount, setTapCount] = useState(0)
  const [devUnlocked, setDevUnlocked] = useState(false)
  const [vm, setVm] = useState<BillViewModel>(() => sgccDemoViewModel())
  const [vmReal, setVmReal] = useState(false)
  const tab = useObservable<number>(0)

  useEffect(() => { refreshPreview() }, [])

  /** 预览数据: 有账号走接口 (force 时绕缓存), 失败/未填账号用演示数据 */
  async function refreshPreview(force = false) {
    const s = loadSettings()
    if (!s.phone || !s.password) { setVm(sgccDemoViewModel()); setVmReal(false); return }
    try {
      const data = await getBillData(force ? { ...s, interval: 0 } : s)
      const customName = s.accNames[s.accountIndex]?.trim()
      setVm(customName ? { ...data, consName: customName } : data)
      setVmReal(true)
    } catch {
      setVm(sgccDemoViewModel())
      setVmReal(false)
    }
  }

  const save = (next: SGCCSettings) => {
    try { saveSettings(next) } catch (e) { console.warn('自动保存失败', e) }
    refreshPreviewSettings()
    Widget.reloadAll()
  }

  const patch: PatchFn = (key, value) => {
    setSettings(prev => {
      const next = { ...prev, [key]: value }
      save(next)
      return next
    })
  }

  const patchAccName = (index: number, value: string) => {
    setSettings(prev => {
      const accNames = [...(prev.accNames ?? [])]
      accNames[index] = value
      const next = { ...prev, accNames }
      save(next)
      return next
    })
  }

  const addAccount = () => {
    setSettings(prev => {
      const next = { ...prev, accNames: [...(prev.accNames ?? []), ''] }
      save(next)
      return next
    })
  }

  const removeAccount = (index: number) => {
    setSettings(prev => {
      const accNames = [...(prev.accNames ?? [])]
      if (index < 0 || index >= accNames.length) return prev
      accNames.splice(index, 1)
      const next = { ...prev, accNames }
      save(next)
      return next
    })
  }

  const loadAccountList = async () => {
    if (loading) return
    setLoading(true)
    setStatus('正在登录国网获取账户…')
    try {
      const list = await listAccounts(loadSettings())
      setAccounts(list)
      setStatus(`已获取 ${list.length} 个账户`)
      await refreshPreview(true)
    } catch (e) {
      setStatus(`获取失败：${e instanceof Error ? e.message : e}`)
    } finally {
      setLoading(false)
    }
  }

  // 触发国网下发新设备验证短信。用当前界面上的手机号/密码（不必先保存）
  const sendSms = async () => {
    if (loading) return
    setLoading(true)
    setStatus('正在请求国网发送短信验证码…')
    try {
      const masked = await sendSmsCode(settings)
      setStatus(`验证码已发送至 ${masked}，收到后填入下方「短信验证码」，再点「获取账户列表」`)
    } catch (e) {
      setStatus(`发送失败：${e instanceof Error ? e.message : e}`)
    } finally {
      setLoading(false)
    }
  }

  // 从 BoxJS 导入签到合集存的国网账号（手机号/密码/验证码 + 设备种子）
  const importBoxJS = async () => {
    if (loading) return
    setLoading(true)
    setStatus('正在从 BoxJS 导入…')
    try {
      const acc = await importFromBoxJS()
      setSettings(prev => {
        const next = { ...prev, phone: acc.phone, password: acc.password, smsCode: acc.smsCode }
        save(next)
        return next
      })
      const masked = `${acc.phone.slice(0, 3)}****${acc.phone.slice(-4)}`
      setStatus(`已从 BoxJS 导入账号 ${masked}${acc.hasDevice ? '（含设备种子，免新设备验证）' : ''}，点「获取账户列表」确认`)
    } catch (e) {
      setStatus(`导入失败：${e instanceof Error ? e.message : e}`)
    } finally {
      setLoading(false)
    }
  }

  const shared: Shared = {
    settings, patch, patchAccName, addAccount, removeAccount,
    accounts, status, setStatus, loading, loadAccountList, sendSms, importBoxJS,
    vm, vmReal, refreshPreview,
    resetAll: () => {
      resetSettings()
      setSettings({ ...DEFAULT_SETTINGS })
      refreshPreviewSettings()
      Widget.reloadAll()
      setStatus('已恢复默认设置')
    },
    tapVersion: () => {
      const next = tapCount + 1
      if (next >= 5) { setDevUnlocked(true); setTapCount(0) } else setTapCount(next)
    },
    devUnlocked, probeReport,
    runProbe: async () => {
      if (loading) return
      setLoading(true)
      setStatus('正在请求国网接口…')
      try {
        const { probeRawFields } = await import('./lib/probe')
        setProbeReport(await probeRawFields(settings))
        setStatus('探测完成，结果见下方')
      } catch (e) {
        setStatus('探测失败：' + (e instanceof Error ? e.message : String(e)))
      } finally {
        setLoading(false)
      }
    },
    copyProbe: async () => {
      try {
        await Pasteboard.setString(probeReport)
        setStatus('已复制到剪贴板')
      } catch (e) {
        setStatus('复制失败：' + (e instanceof Error ? e.message : String(e)))
      }
    },
    saveProbe: () => {
      try {
        writeCache('probe-report.txt', probeReport)
        setStatus('已保存：' + CACHE_DIR + '/probe-report.txt')
      } catch (e) {
        setStatus('保存失败：' + (e instanceof Error ? e.message : String(e)))
      }
    },
  }
  const close = <Button title="关闭" action={dismiss} />

  return (
    <TabView selection={tab}>
      <Tab title="小组件" systemImage="square.grid.2x2.fill" value={0}>
        <NavigationStack><WidgetTab shared={shared} close={close} toAccounts={() => tab.setValue(1)} /></NavigationStack>
      </Tab>
      <Tab title="账号" systemImage="person.crop.circle.fill" value={1}>
        <NavigationStack><AccountsTab shared={shared} close={close} /></NavigationStack>
      </Tab>
      <Tab title="设置" systemImage="gearshape.fill" value={2}>
        <NavigationStack><SettingsTab shared={shared} close={close} /></NavigationStack>
      </Tab>
    </TabView>
  )
}

// ─────────────────────────────────────────────────────────────
// 小组件页: 尺寸切换 + 舞台预览 + 立即刷新 + 其他尺寸 + 样式/外观
// ─────────────────────────────────────────────────────────────
function WidgetTab(props: { shared: Shared; close: any; toAccounts: () => void }) {
  const { shared } = props
  const [family, setFamily] = useState<SGCCFamily>('systemMedium')
  const [refreshText, setRefreshText] = useState('')
  const more = SIZES.filter(f => f !== family)
  const hasAccount = !!(shared.settings.phone && shared.settings.password)

  async function refreshNow() {
    setRefreshText('刷新中...')
    await shared.refreshPreview(true)
    Widget.reloadAll()
    setRefreshText(`已刷新 ${hhmm(Date.now())}`)
  }

  return (
    <Page title="小组件" large bar={{ cancellationAction: props.close }}>
      {!hasAccount ? (
        <Group>
          <HStack spacing={12} padding={{ horizontal: 14, vertical: 11 }}>
            <Chip icon="person.crop.circle.badge.plus" />
            <VStack alignment="leading" spacing={2}>
              <Text font={15} foregroundStyle="label">还没有填国网账号</Text>
              <Text font={12} foregroundStyle="secondaryLabel">下面是演示数据; 到「账号」填手机号与密码</Text>
            </VStack>
            <Spacer />
            <SmallButton title="去填写" action={props.toAccounts} />
          </HStack>
        </Group>
      ) : null}
      <VStack spacing={14} frame={{ maxWidth: 'infinity' }}>
        <Picker title="尺寸" value={family} onChanged={(v: any) => setFamily(v as SGCCFamily)} pickerStyle="segmented">
          <Text tag="systemSmall">小</Text>
          <Text tag="systemMedium">中</Text>
          <Text tag="systemLarge">大</Text>
          <Text tag="accessoryRectangular">锁屏</Text>
        </Picker>
        <Stage>
          <Preview family={family} vm={shared.vm} scale={family === 'systemLarge' ? 0.92 : 1} />
          <Text font={12} foregroundStyle="secondaryLabel">
            {`网上国网 · ${FAMILY_NAME[family]}${shared.vmReal ? '' : ' · 演示数据'}`}
          </Text>
          <SmallButton icon="arrow.clockwise" title={refreshText || '立即刷新'} disabled={refreshText === '刷新中...'} action={refreshNow} />
        </Stage>
      </VStack>
      <Block title="其他尺寸">
        <ScrollView axes="horizontal" scrollIndicator="hidden">
          <HStack spacing={12} alignment="top">
            {more.map(f => (
              <Button action={() => setFamily(f)} buttonStyle="plain">
                <VStack spacing={6}>
                  <Preview family={f} vm={shared.vm} scale={GALLERY[f] ?? 1} />
                  <Text font={12} foregroundStyle="secondaryLabel" lineLimit={1}>{FAMILY_NAME[f]}</Text>
                </VStack>
              </Button>
            ))}
          </HStack>
        </ScrollView>
      </Block>
      <VStack alignment="leading" spacing={8}>
        <Grid>
          <NavTile icon="square.grid.2x2" title="换个样式" value="三栏组合" destination={<DisplaySettingsView settings={shared.settings} patch={shared.patch} />} />
          <NavTile icon="paintpalette" title="外观" value="素净" destination={<AppearancePage shared={shared} />} />
        </Grid>
        <Text font={12} foregroundStyle="secondaryLabel" padding={{ horizontal: 20 }}>
          加到桌面: 长按桌面空白处 → + → 搜 Scripting → 选「网上国网」; 多户时在每个小组件参数里填户名或 1/2/3, 参数填 demo 看演示数据。
        </Text>
      </VStack>
    </Page>
  )
}

/** 外观: 系统液态玻璃素净 + 主题色/柱状图颜色 (与显示设置同一份) */
function AppearancePage(props: { shared: Shared }) {
  const { shared } = props
  const [family, setFamily] = useState<SGCCFamily>('systemMedium')
  return (
    <Page title="外观">
      <Stage>
        <Preview family={family} vm={shared.vm} scale={family === 'systemLarge' ? 0.8 : 1} />
        <Text font={12} foregroundStyle="secondaryLabel">{`网上国网 · ${FAMILY_NAME[family]}`}</Text>
      </Stage>
      <Picker title="尺寸" value={family} onChanged={(v: any) => setFamily(v as SGCCFamily)} pickerStyle="segmented">
        <Text tag="systemSmall">小</Text>
        <Text tag="systemMedium">中</Text>
        <Text tag="systemLarge">大</Text>
      </Picker>
      <Group title="外观" note="素净: 背景走系统材质 regularMaterial, 跟随深浅色; 桌面 Clear/Tinted 模式下系统自动换液态玻璃, 不盖自定义背景。">
        <InfoRow icon="paintpalette" title="外观" value="素净" />
        <HStack spacing={14} padding={{ horizontal: 14, vertical: 11 }} frame={{ maxWidth: 'infinity', minHeight: 48 }}>
          <Chip icon="paintbrush" />
          <Text font={16} foregroundStyle="label">主题色</Text>
          <Spacer minLength={8} />
          <ColorPicker title="" value={shared.settings.accentColor as Color} onChanged={v => shared.patch('accentColor', v as string)} supportsOpacity={false} />
        </HStack>
        <HStack spacing={14} padding={{ horizontal: 14, vertical: 11 }} frame={{ maxWidth: 'infinity', minHeight: 48 }}>
          <Chip icon="chart.bar" />
          <Text font={16} foregroundStyle="label">柱状图颜色</Text>
          <Spacer minLength={8} />
          <ColorPicker title="" value={shared.settings.chartColor as Color} onChanged={v => shared.patch('chartColor', v as string)} supportsOpacity={false} />
        </HStack>
      </Group>
    </Page>
  )
}

// ─────────────────────────────────────────────────────────────
// 账号页: 国网官方接口 + 账户
// ─────────────────────────────────────────────────────────────
function AccountsTab(props: { shared: Shared; close: any }) {
  const { shared } = props
  const { settings, patch } = shared
  return (
    <Page title="账号" large bar={{ cancellationAction: props.close }}>
      <Group title="国网官方接口" note="直连国网 App 官方接口，无需代理重写。可点「从 BoxJS 导入账号」直接导入签到合集里存的手机号密码（保持 Loon 开启），或手动填写，再点「获取账户列表」。首次登录新设备时国网会要求短信验证：点「发送短信验证码」，收到后填入验证码，重新获取即可。账号密码仅保存在本机钥匙串（Keychain），改动即时自动保存。">
        <HStack spacing={14} padding={{ horizontal: 14, vertical: 11 }} frame={{ maxWidth: 'infinity', minHeight: 48 }}>
          <Chip icon="iphone" />
          <TextField title="手机号" prompt="网上国网 App 登录手机号" value={settings.phone} onChanged={v => patch('phone', v)} />
        </HStack>
        <HStack spacing={14} padding={{ horizontal: 14, vertical: 11 }} frame={{ maxWidth: 'infinity', minHeight: 48 }}>
          <Chip icon="lock" />
          <SecureField title="登录密码" prompt="网上国网 App 登录密码" value={settings.password} onChanged={v => patch('password', v)} />
        </HStack>
        <HStack spacing={14} padding={{ horizontal: 14, vertical: 11 }} frame={{ maxWidth: 'infinity', minHeight: 48 }}>
          <Chip icon="message" />
          <TextField title="短信验证码" prompt="新设备验证时填入 6 位验证码" value={settings.smsCode} onChanged={v => patch('smsCode', v)} />
        </HStack>
        <ActionRow icon="square.and.arrow.down" title={shared.loading ? '导入中…' : '从 BoxJS 导入账号'} disabled={shared.loading} action={shared.importBoxJS} />
        <ActionRow icon="paperplane" title={shared.loading ? '发送中…' : '发送短信验证码'} disabled={shared.loading} action={shared.sendSms} />
      </Group>
      <Group title="账户" note={shared.status || undefined}>
        <ActionRow icon="person.crop.circle" title={shared.loading ? '获取中…' : '获取账户列表'} disabled={shared.loading} action={shared.loadAccountList} />
        {shared.accounts.length > 0 ? (
          <PickerRow
            icon="person"
            title="当前账户"
            value={settings.accountIndex}
            options={shared.accounts.map(a => [a.index, a.consName || `账户 ${a.index + 1}`] as [number, string])}
            onChanged={v => { patch('accountIndex', v); shared.refreshPreview() }}
          />
        ) : (
          <InfoRow icon="person" title="账户下标" value={String(settings.accountIndex)} />
        )}
        <NavRow
          icon="person.2"
          title="多户配置"
          destination={<MultiConfigView settings={settings} patchAccName={shared.patchAccName} addAccount={shared.addAccount} removeAccount={shared.removeAccount} />}
        />
      </Group>
    </Page>
  )
}

// ─────────────────────────────────────────────────────────────
// 设置页: 数据 / 显示 / 关于 / 恢复默认 / 开发者工具
// ─────────────────────────────────────────────────────────────
function SettingsTab(props: { shared: Shared; close: any }) {
  const { shared } = props
  const { settings, patch } = shared
  return (
    <Page title="设置" large bar={{ cancellationAction: props.close }}>
      <Group title="数据" note="刷新间隔越短越耗流量。数据来自国网 App 官方直连接口。「清除缓存」会同时清空登录会话，下次刷新需重新登录。">
        <PickerRow
          icon="clock"
          title="刷新间隔"
          value={settings.interval}
          options={[240, 360, 480, 720, 1440].map(n => [n, `${n / 60} 小时`] as [number, string])}
          onChanged={v => patch('interval', v)}
        />
        <ActionRow
          icon="trash"
          color="systemRed"
          title="清除缓存"
          destructive
          action={() => { clearCache(); shared.setStatus('缓存已清除') }}
        />
      </Group>
      <Group title="显示">
        <NavRow icon="slider.horizontal.3" title="显示配置" destination={<DisplaySettingsView settings={settings} patch={patch} />} />
      </Group>
      <Group title="关于" note={shared.status || undefined}>
        <InfoRow icon="info.circle" title="版本" value={SCRIPT_VERSION} />
      </Group>
      <Group>
        <ActionRow icon="arrow.counterclockwise" color="systemRed" title="恢复默认设置" destructive action={shared.resetAll} />
      </Group>
      <VStack alignment="center" spacing={0} frame={{ maxWidth: 'infinity' }}>
        <Text font="caption" foregroundStyle={G.sub} onTapGesture={shared.tapVersion}>
          {`国网组件 · 版本 ${SCRIPT_VERSION}（连点 5 次解锁诊断）`}
        </Text>
      </VStack>
      {shared.devUnlocked ? (
        <Group title="开发者工具" note={shared.probeReport || shared.status || undefined}>
          <ActionRow icon="waveform.path.ecg" title={shared.loading ? '探测中…' : '导出接口原始字段'} disabled={shared.loading} action={shared.runProbe} />
          {shared.probeReport ? <ActionRow icon="doc.on.doc" title="复制报告到剪贴板" action={shared.copyProbe} /> : null}
          {shared.probeReport ? <ActionRow icon="square.and.arrow.down" title="保存报告到文件" action={shared.saveProbe} /> : null}
        </Group>
      ) : null}
    </Page>
  )
}

async function run() {
  await Navigation.present({ element: <Home />, modalPresentationStyle: 'fullScreen', swipeBackBehavior: 'dismiss' })
  Script.exit()
}

export { Home, DisplaySettingsView, MultiConfigView }

run()
