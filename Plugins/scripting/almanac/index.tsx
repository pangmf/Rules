// almanac / index.tsx
// App 页面 — 参照三网组件 (sanwang) 配置页: 底栏两页
// 小组件 (尺寸切换 / 舞台预览 / 立即刷新 / 其他尺寸 / 样式与外观入口) / 设置 (角标、教学周、关于)

import {
  Button, HStack, Navigation, NavigationStack, Picker, ScrollView,
  Script, Spacer, Tab, TabView, Text, TextField, VStack, Widget, ZStack,
  useEffect, useObservable, useState,
} from 'scripting'

import { getSettings, loadAlmanac, localAlmanac, setSettings, type AlmanacData, type Mode, type Settings } from './core'
import { AlmanacView, type Family } from './ui'
import { Block, Chip, Grid, Group, InfoRow, NavTile, Page, PickerRow, SmallButton, Stage, ToggleRow } from './kit'

async function main() {
  await Navigation.present({ element: <Home />, modalPresentationStyle: 'fullScreen', swipeBackBehavior: 'dismiss' })
  Script.exit()
}

const BOX: Record<Family, { width: number; height: number }> = {
  systemSmall: { width: 158, height: 158 },
  systemMedium: { width: 338, height: 158 },
  systemLarge: { width: 338, height: 354 },
  accessoryCircular: { width: 76, height: 76 },
  accessoryRectangular: { width: 172, height: 76 },
  accessoryInline: { width: 172, height: 34 },
}

const FAMILY_NAME: Record<Family, string> = {
  systemSmall: '小号', systemMedium: '中号', systemLarge: '大号',
  accessoryCircular: '锁屏圆形', accessoryRectangular: '锁屏长条', accessoryInline: '锁屏单行',
}

const hhmm = (t: number) => {
  const d = new Date(t)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** 按真实尺寸渲染一个小组件; scale < 1 时整体缩小 (同三网 Preview) */
function Preview(props: { family: Family; data: AlmanacData; scale?: number }) {
  const box = BOX[props.family]
  const k = props.scale ?? 1
  const room = props.family.startsWith('system') ? 12 : 0
  return (
    <ZStack frame={{ width: box.width * k, height: (box.height + room) * k }}>
      <VStack frame={{ width: box.width, height: box.height + room }} scaleEffect={k}>
        <AlmanacView data={props.data} family={props.family} inApp />
      </VStack>
    </ZStack>
  )
}

type Shared = {
  settings: Settings
  data: AlmanacData
  update: (patch: Partial<Settings>) => void
  refresh: () => Promise<void>
}

function Home() {
  const dismiss = Navigation.useDismiss()
  const [settings, setSettingsState] = useState<Settings>(getSettings())
  const [data, setData] = useState<AlmanacData>(() => localAlmanac(getSettings()))
  const tab = useObservable<number>(0)

  useEffect(() => {
    loadAlmanac(getSettings()).then(setData).catch(() => {})
  }, [])

  function update(patch: Partial<Settings>) {
    const next = { ...settings, ...patch }
    setSettingsState(next)
    setSettings(next)
    Widget.reloadAll()
    // 模式/教学周只影响本地部分, 已取到的宜忌直接沿用, 不闪空
    const local = localAlmanac(next)
    setData(data.fetched
      ? { ...local, yi: data.yi, ji: data.ji, chongsha: data.chongsha, stars: data.stars, fetched: true }
      : local)
  }

  async function refresh() {
    const next = await loadAlmanac(getSettings()).catch(() => null)
    if (next) setData(next)
    Widget.reloadAll()
  }

  const shared: Shared = { settings, data, update, refresh }
  const close = <Button title="关闭" action={dismiss} />

  return (
    <TabView selection={tab}>
      <Tab title="小组件" systemImage="square.grid.2x2.fill" value={0}>
        <NavigationStack><WidgetTab shared={shared} close={close} /></NavigationStack>
      </Tab>
      <Tab title="设置" systemImage="gearshape.fill" value={1}>
        <NavigationStack><SettingsTab shared={shared} close={close} /></NavigationStack>
      </Tab>
    </TabView>
  )
}

const GALLERY: Partial<Record<Family, number>> = { systemSmall: 0.8, systemMedium: 0.62, systemLarge: 0.5 }
const SIZES: Family[] = ['systemSmall', 'systemMedium', 'systemLarge', 'accessoryRectangular']

// ─────────────────────────────────────────────────────────────
// 小组件页: 尺寸切换 + 舞台预览 + 立即刷新 + 其他尺寸 + 样式/外观
// ─────────────────────────────────────────────────────────────
function WidgetTab(props: { shared: Shared; close: any }) {
  const { shared } = props
  const [family, setFamily] = useState<Family>('systemMedium')
  const [refreshText, setRefreshText] = useState('')
  const more = SIZES.filter(f => f !== family)

  async function refreshNow() {
    setRefreshText('刷新中...')
    await shared.refresh()
    setRefreshText(`已刷新 ${hhmm(Date.now())}`)
  }

  return (
    <Page title="小组件" large bar={{ cancellationAction: props.close }}>
      <VStack spacing={14} frame={{ maxWidth: 'infinity' }}>
        <Picker title="尺寸" value={family} onChanged={(v: any) => setFamily(v as Family)} pickerStyle="segmented">
          <Text tag="systemSmall">小</Text>
          <Text tag="systemMedium">中</Text>
          <Text tag="systemLarge">大</Text>
          <Text tag="accessoryRectangular">锁屏</Text>
        </Picker>
        <Stage>
          <Preview family={family} data={shared.data} scale={family === 'systemLarge' ? 0.92 : 1} />
          <Text font={12} foregroundStyle="secondaryLabel">
            {`岁时黄历 · ${FAMILY_NAME[family]}${shared.data.fetched ? '' : ' · 本地降级'}`}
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
                  <Preview family={f} data={shared.data} scale={GALLERY[f] ?? 1} />
                  <Text font={12} foregroundStyle="secondaryLabel" lineLimit={1}>{FAMILY_NAME[f]}</Text>
                </VStack>
              </Button>
            ))}
          </HStack>
        </ScrollView>
      </Block>
      <VStack alignment="leading" spacing={8}>
        <Grid>
          <NavTile icon="square.grid.2x2" title="换个样式" value={shared.settings.mode === 'astro' ? '星座角标' : '周次角标'} destination={<StylePage shared={shared} />} />
          <NavTile icon="paintpalette" title="外观" value="素净" destination={<AppearancePage shared={shared} />} />
        </Grid>
        <Text font={12} foregroundStyle="secondaryLabel" padding={{ horizontal: 20 }}>
          加到桌面: 长按桌面空白处 → + → 搜 Scripting → 选「岁时黄历」; 单个小组件也可在参数里填 astro / week 覆盖角标模式。
        </Text>
      </VStack>
    </Page>
  )
}

/** 样式: 顶部角标模式 + 教学周 (原显示设置) */
function StylePage(props: { shared: Shared }) {
  const { shared } = props
  const [family, setFamily] = useState<Family>('systemMedium')
  return (
    <Page title="换个样式">
      <Stage>
        <Preview family={family} data={shared.data} scale={family === 'systemLarge' ? 0.8 : 1} />
        <Text font={12} foregroundStyle="secondaryLabel">{`岁时黄历 · ${FAMILY_NAME[family]}`}</Text>
      </Stage>
      <Picker title="尺寸" value={family} onChanged={(v: any) => setFamily(v as Family)} pickerStyle="segmented">
        <Text tag="systemSmall">小</Text>
        <Text tag="systemMedium">中</Text>
        <Text tag="systemLarge">大</Text>
      </Picker>
      <Group title="顶部角标" note="星座模式只显示当日星座, 不显示教学周; 周次模式显示本年第几周与第几天, 并显示教学周。单个小组件也可在参数里填 astro / week 覆盖这里的设置。">
        <PickerRow
          icon="sparkles"
          title="角标模式"
          value={shared.settings.mode}
          options={[['astro', '星座'], ['week', '周次']] as [Mode, string][]}
          onChanged={v => shared.update({ mode: v })}
        />
      </Group>
      <Group title="教学周" note="仅周次模式显示在角标里, 星座模式不显示。开学日期填该学期第一周的起始日, 如 2026-09-01; 未到开学显示「未开学」, 留空不显示。">
        <ToggleRow
          icon="book.closed"
          title="显示教学周"
          value={shared.settings.showTeachingWeek}
          onChanged={v => shared.update({ showTeachingWeek: v })}
        />
        <HStack spacing={14} padding={{ horizontal: 14, vertical: 11 }} frame={{ maxWidth: 'infinity', minHeight: 48 }}>
          <Chip icon="calendar" />
          <Text font={16} foregroundStyle="label">开学日期</Text>
          <Spacer minLength={8} />
          <TextField
            title="2026-09-01"
            value={shared.settings.teachingWeekStart}
            onChanged={(v: string) => shared.update({ teachingWeekStart: v.trim() })}
            multilineTextAlignment="trailing"
          />
        </HStack>
      </Group>
    </Page>
  )
}

/** 外观: 系统液态玻璃素净, 无自定义背景 (同三网素净模式) */
function AppearancePage(props: { shared: Shared }) {
  const [family, setFamily] = useState<Family>('systemMedium')
  return (
    <Page title="外观">
      <Stage>
        <Preview family={family} data={props.shared.data} scale={family === 'systemLarge' ? 0.8 : 1} />
        <Text font={12} foregroundStyle="secondaryLabel">{`岁时黄历 · ${FAMILY_NAME[family]}`}</Text>
      </Stage>
      <Picker title="尺寸" value={family} onChanged={(v: any) => setFamily(v as Family)} pickerStyle="segmented">
        <Text tag="systemSmall">小</Text>
        <Text tag="systemMedium">中</Text>
        <Text tag="systemLarge">大</Text>
      </Picker>
      <Group title="外观" note="素净: 背景走系统材质 regularMaterial, 浅色白底、深色深灰底, 跟随系统; 桌面 Clear/Tinted 模式下系统自动换液态玻璃, 不盖自定义背景。">
        <InfoRow icon="paintpalette" title="外观" value="素净" />
      </Group>
    </Page>
  )
}

// ─────────────────────────────────────────────────────────────
// 设置页
// ─────────────────────────────────────────────────────────────
function SettingsTab(props: { shared: Shared; close: any }) {
  const { shared } = props
  return (
    <Page title="设置" large bar={{ cancellationAction: props.close }}>
      <Group title="显示" note="角标与教学周在「小组件 → 换个样式」里也能改, 两处同一份设置。">
        <PickerRow
          icon="sparkles"
          title="顶部角标"
          value={shared.settings.mode}
          options={[['astro', '星座'], ['week', '周次']] as [Mode, string][]}
          onChanged={v => shared.update({ mode: v })}
        />
        <ToggleRow
          icon="book.closed"
          title="显示教学周"
          value={shared.settings.showTeachingWeek}
          onChanged={v => shared.update({ showTeachingWeek: v })}
        />
      </Group>
      <Group title="关于" note="农历、干支生肖、节气与时辰本地计算; 宜忌、冲煞与运势来自 openApiData, 取不到时冲煞本地降级、宜忌留空。由 Egern 版岁时黄历转换。">
        <InfoRow icon="info.circle" title="版本" value={Script.metadata.version ?? '-'} />
        <InfoRow icon="calendar" title="今日数据" value={shared.data.fetched ? '远程宜忌' : '本地降级'} />
      </Group>
    </Page>
  )
}

main()
