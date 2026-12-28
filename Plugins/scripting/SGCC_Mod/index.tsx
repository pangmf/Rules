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
import { DEFAULT_SETTINGS, STYLE_PRESETS, SMALL_STYLE_PRESETS, LARGE_STYLE_PRESETS, METRIC_OPTIONS, presetById, smallPresetById, largePresetById, applyStylePreset, type BillViewModel, type MetricKey, type RowDisplayMode, type SGCCSettings } from './lib/types'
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
const SCRIPT_VERSION = '1.3.14'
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
function Preview(props: { family: SGCCFamily; vm: BillViewModel; scale?: number; settings?: SGCCSettings }) {
  const box = BOX[props.family]
  const k = props.scale ?? 1
  const room = props.family.startsWith('system') ? 12 : 0
  return (
    <ZStack frame={{ width: box.width * k, height: (box.height + room) * k }}>
      <VStack frame={{ width: box.width, height: box.height + room }} scaleEffect={k}>
        <SGCCWidgetView vm={props.vm} logoImage={logoImage()} family={props.family} inApp settingsOverride={props.settings} />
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


/** 账户显示名: 国网返回的 consName 有时是长 ID 串, 直接进 Picker 会溢出整行; 异常名回退「账户 N」+ 户号尾号 */
function accountLabel(a: Account): string {
  const name = (a.consName || '').trim()
  const tail = /^\d{4,}$/.test(a.consNo || '') ? ` ·${a.consNo.slice(-4)}` : ''
  if (!name || name.length > 12 || /[:：]/.test(name) || /^[0-9a-f-]{12,}$/i.test(name)) return `账户 ${a.index + 1}${tail}`
  return name
}

/** 样式库: 小/中/大各一套预设, 每张卡片内直接预览该样式, 点选舞台即时更新;
 *  也可自定义组合 (全部指标可选) 实时预览 (本地修正, 同步保留) */
const ROW_OPTIONS: [RowDisplayMode, string][] = [
  ['group1', '组合一'], ['group2', '组合二'], ['group3', '组合三'], ['step', '阶梯电量'],
]
type StyleSize = 'systemSmall' | 'systemMedium' | 'systemLarge'

function StyleLibrary(props: { shared: Shared }) {
  const { shared } = props
  const st = shared.settings
  const [sample, setSample] = useState(!shared.vmReal)
  const [size, setSize] = useState<StyleSize>('systemMedium')
  const vm = sample ? sgccDemoViewModel() : shared.vm
  const curId = size === 'systemSmall' ? st.stylePresetSmall : size === 'systemLarge' ? st.stylePresetLarge : st.stylePreset
  const presets: { id: string; name: string; desc: string; icon: string }[] =
    size === 'systemSmall' ? SMALL_STYLE_PRESETS : size === 'systemLarge' ? LARGE_STYLE_PRESETS : STYLE_PRESETS
  const miniScale = size === 'systemSmall' ? 0.78 : size === 'systemLarge' ? 0.44 : 0.6
  const stageScale = size === 'systemLarge' ? 0.86 : 1

  /** 某预设对应的预览设置 (不落盘, 卡片直接预览) */
  const variant = (id: string): SGCCSettings =>
    size === 'systemSmall' ? { ...st, stylePresetSmall: id }
      : size === 'systemLarge' ? { ...st, stylePresetLarge: id }
        : { ...st, stylePreset: id }

  const choose = (id: string) => {
    if (size === 'systemSmall') shared.patch('stylePresetSmall', id)
    else if (size === 'systemLarge') shared.patch('stylePresetLarge', id)
    else shared.patch('stylePreset', id)
  }

  /** 切到自定义: 先把当前预设组合抄进自定义字段, 预览不跳变, 再逐项改 */
  const chooseCustom = () => {
    if (size === 'systemSmall') {
      if (st.stylePresetSmall !== 'custom') {
        const p = smallPresetById(st.stylePresetSmall)
        shared.patch('smallLeft', p.left); shared.patch('smallRight', p.right)
      }
      shared.patch('stylePresetSmall', 'custom')
    } else if (size === 'systemLarge') {
      if (st.stylePresetLarge !== 'custom') {
        const r = applyStylePreset(st, 'systemLarge')
        shared.patch('largeRow1Display', r.row1Display); shared.patch('largeRow2Display', r.row2Display); shared.patch('largeRow3Display', r.row3Display)
        shared.patch('largeGroup1Left', r.group1Left); shared.patch('largeGroup1Right', r.group1Right)
        shared.patch('largeGroup2Left', r.group2Left); shared.patch('largeGroup2Right', r.group2Right)
        shared.patch('largeGroup3Left', r.group3Left); shared.patch('largeGroup3Right', r.group3Right)
        shared.patch('largeLowerBlock', r.largeLowerBlock); shared.patch('largeLowerChart', r.largeLowerChart)
      }
      shared.patch('stylePresetLarge', 'custom')
    } else {
      if (st.stylePreset !== 'custom') {
        const p = presetById(st.stylePreset)
        shared.patch('row1Display', p.rows[0]); shared.patch('row2Display', p.rows[1]); shared.patch('row3Display', p.rows[2])
        shared.patch('group1Left', p.groups[0][0]); shared.patch('group1Right', p.groups[0][1])
        shared.patch('group2Left', p.groups[1][0]); shared.patch('group2Right', p.groups[1][1])
        shared.patch('group3Left', p.groups[2][0]); shared.patch('group3Right', p.groups[2][1])
      }
      shared.patch('stylePreset', 'custom')
    }
  }

  const metricRow = (title: string, value: MetricKey, onChanged: (v: MetricKey) => void) => (
    <PickerRow icon="square.grid.2x2" title={title} value={value} options={METRIC_OPTIONS} onChanged={onChanged} />
  )
  const rowModeRow = (title: string, value: RowDisplayMode, onChanged: (v: RowDisplayMode) => void) => (
    <PickerRow icon="list.bullet" title={title} value={value} options={ROW_OPTIONS} onChanged={onChanged} />
  )

  return (
    <Page title="样式库">
      <VStack alignment="leading" spacing={18}>
        <Picker title="尺寸" value={size} onChanged={(v: any) => setSize(v as StyleSize)} pickerStyle="segmented">
          <Text tag="systemSmall">小号</Text>
          <Text tag="systemMedium">中号</Text>
          <Text tag="systemLarge">大号</Text>
        </Picker>
        <Stage>
          <Preview family={size} vm={vm} settings={st} scale={stageScale} />
          <Text font={12} foregroundStyle="secondaryLabel">
            {`${curId === 'custom' ? '自定义组合' : curId === 'follow' ? '跟随中号' : (presets.find(p => p.id === curId)?.name ?? '')} · ${FAMILY_NAME[size]}${sample ? ' · 示例数据' : ''}`}
          </Text>
        </Stage>
        <Toggle title="示例预览" value={sample} onChanged={setSample} />
        <VStack alignment="leading" spacing={12}>
          <Button action={chooseCustom} buttonStyle="plain">
            <HStack spacing={14} padding={{ horizontal: 14, vertical: 12 }} frame={{ maxWidth: 'infinity' }}>
              <Chip icon="slider.horizontal.3" />
              <VStack alignment="leading" spacing={2}>
                <HStack spacing={6}>
                  <Text font={15} fontWeight="medium" foregroundStyle="label">自定义组合</Text>
                  {curId === 'custom' ? <Text font={11} foregroundStyle="secondaryLabel">当前</Text> : null}
                </HStack>
                <Text font={12} foregroundStyle="secondaryLabel" lineLimit={2}>全部指标自由组合，改一项舞台实时预览</Text>
              </VStack>
              <Spacer />
              {curId === 'custom' ? <Image systemName="checkmark.circle.fill" foregroundStyle="systemBlue" /> : null}
            </HStack>
          </Button>
          {size === 'systemLarge' ? (
            <Button action={() => choose('follow')} buttonStyle="plain">
              <VStack alignment="leading" spacing={10} padding={{ horizontal: 14, vertical: 12 }} frame={{ maxWidth: 'infinity' }}>
                <HStack spacing={14}>
                  <Chip icon="arrow.triangle.2.circlepath" />
                  <VStack alignment="leading" spacing={2}>
                    <HStack spacing={6}>
                      <Text font={15} fontWeight="medium" foregroundStyle="label">跟随中号</Text>
                      {curId === 'follow' ? <Text font={11} foregroundStyle="secondaryLabel">当前</Text> : null}
                    </HStack>
                    <Text font={12} foregroundStyle="secondaryLabel" lineLimit={2}>上半与中号同一样式，下半自动补阶梯/四指标与图表</Text>
                  </VStack>
                  <Spacer />
                  {curId === 'follow' ? <Image systemName="checkmark.circle.fill" foregroundStyle="systemBlue" /> : null}
                </HStack>
                <HStack frame={{ maxWidth: 'infinity' }}>
                  <Spacer />
                  <Preview family={size} vm={vm} settings={variant('follow')} scale={miniScale} />
                  <Spacer />
                </HStack>
              </VStack>
            </Button>
          ) : null}
          {presets.map(p => (
            <Button key={p.id} action={() => choose(p.id)} buttonStyle="plain">
              <VStack alignment="leading" spacing={10} padding={{ horizontal: 14, vertical: 12 }} frame={{ maxWidth: 'infinity' }}>
                <HStack spacing={14}>
                  <Chip icon={p.icon} />
                  <VStack alignment="leading" spacing={2}>
                    <HStack spacing={6}>
                      <Text font={15} fontWeight="medium" foregroundStyle="label">{p.name}</Text>
                      {curId === p.id ? <Text font={11} foregroundStyle="secondaryLabel">当前</Text> : null}
                    </HStack>
                    <Text font={12} foregroundStyle="secondaryLabel" lineLimit={2}>{p.desc}</Text>
                  </VStack>
                  <Spacer />
                  {curId === p.id ? <Image systemName="checkmark.circle.fill" foregroundStyle="systemBlue" /> : null}
                </HStack>
                <HStack frame={{ maxWidth: 'infinity' }}>
                  <Spacer />
                  <Preview family={size} vm={vm} settings={variant(p.id)} scale={miniScale} />
                  <Spacer />
                </HStack>
              </VStack>
            </Button>
          ))}
        </VStack>
        {curId === 'custom' ? (
          size === 'systemSmall' ? (
            <Group title="自定义组合 · 小号底部" note="主金额固定在上方；底部左右各选一个指标，阶梯电量选一侧另一侧选不显示即整行。">
              {metricRow('左侧', st.smallLeft, v => shared.patch('smallLeft', v))}
              {metricRow('右侧', st.smallRight, v => shared.patch('smallRight', v))}
            </Group>
          ) : size === 'systemLarge' ? (
            <VStack alignment="leading" spacing={18}>
              <Group title="自定义组合 · 大号上半三栏">
                {rowModeRow('第一栏', st.largeRow1Display, v => shared.patch('largeRow1Display', v))}
                {rowModeRow('第二栏', st.largeRow2Display, v => shared.patch('largeRow2Display', v))}
                {rowModeRow('第三栏', st.largeRow3Display, v => shared.patch('largeRow3Display', v))}
              </Group>
              <Group title="组合内容">
                {metricRow('组合一 · 左', st.largeGroup1Left, v => shared.patch('largeGroup1Left', v))}
                {metricRow('组合一 · 右', st.largeGroup1Right, v => shared.patch('largeGroup1Right', v))}
                {metricRow('组合二 · 左', st.largeGroup2Left, v => shared.patch('largeGroup2Left', v))}
                {metricRow('组合二 · 右', st.largeGroup2Right, v => shared.patch('largeGroup2Right', v))}
                {metricRow('组合三 · 左', st.largeGroup3Left, v => shared.patch('largeGroup3Left', v))}
                {metricRow('组合三 · 右', st.largeGroup3Right, v => shared.patch('largeGroup3Right', v))}
              </Group>
              <Group title="大号下半">
                <PickerRow icon="square.grid.2x2" title="指标块" value={st.largeLowerBlock}
                  options={[['auto', '自动'], ['metrics', '四指标'], ['step', '阶梯条']] as ['auto' | 'metrics' | 'step', string][]}
                  onChanged={v => shared.patch('largeLowerBlock', v)} />
                <PickerRow icon="chart.bar" title="图表" value={st.largeLowerChart}
                  options={[['auto', '自动'], ['day', '近日用电'], ['month', '月度用电']] as ['auto' | 'day' | 'month', string][]}
                  onChanged={v => shared.patch('largeLowerChart', v)} />
              </Group>
            </VStack>
          ) : (
            <VStack alignment="leading" spacing={18}>
              <Group title="自定义组合 · 中号三栏">
                {rowModeRow('第一栏', st.row1Display, v => shared.patch('row1Display', v))}
                {rowModeRow('第二栏', st.row2Display, v => shared.patch('row2Display', v))}
                {rowModeRow('第三栏', st.row3Display, v => shared.patch('row3Display', v))}
              </Group>
              <Group title="组合内容">
                {metricRow('组合一 · 左', st.group1Left, v => shared.patch('group1Left', v))}
                {metricRow('组合一 · 右', st.group1Right, v => shared.patch('group1Right', v))}
                {metricRow('组合二 · 左', st.group2Left, v => shared.patch('group2Left', v))}
                {metricRow('组合二 · 右', st.group2Right, v => shared.patch('group2Right', v))}
                {metricRow('组合三 · 左', st.group3Left, v => shared.patch('group3Left', v))}
                {metricRow('组合三 · 右', st.group3Right, v => shared.patch('group3Right', v))}
              </Group>
            </VStack>
          )
        ) : null}
        <Text font={12} foregroundStyle="secondaryLabel" padding={{ horizontal: 4 }}>
          小/中/大各记各的样式，互不影响；每张卡片就是该样式的实际预览，点选立即生效并刷新桌面小组件。
        </Text>
      </VStack>
    </Page>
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
          <Preview family={family} vm={shared.vm} settings={shared.settings} scale={family === 'systemLarge' ? 0.92 : 1} />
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
                  <Preview family={f} vm={shared.vm} settings={shared.settings} scale={GALLERY[f] ?? 1} />
                  <Text font={12} foregroundStyle="secondaryLabel" lineLimit={1}>{FAMILY_NAME[f]}</Text>
                </VStack>
              </Button>
            ))}
          </HStack>
        </ScrollView>
      </Block>
      <VStack alignment="leading" spacing={8}>
        <Grid>
          <NavTile icon="square.grid.2x2" title="换个样式" value={`小 ${SMALL_STYLE_PRESETS.length} · 中 ${STYLE_PRESETS.length} · 大 ${LARGE_STYLE_PRESETS.length} 种 + 自定义`} destination={<StyleLibrary shared={shared} />} />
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
        <Preview family={family} vm={shared.vm} settings={shared.settings} scale={family === 'systemLarge' ? 0.8 : 1} />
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
            options={shared.accounts.map(a => [a.index, accountLabel(a)] as [number, string])}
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
