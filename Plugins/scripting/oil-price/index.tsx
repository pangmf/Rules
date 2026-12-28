// oil-price / index.tsx
// App 设置页 — 在 Scripting 里运行, 不是 widget。
// 改完即存 Storage 并 Widget.reloadAll(), 桌面跟着变; 上方按真实尺寸预览。

import {
  Button, HStack, Image, Navigation, NavigationStack, Picker, Script, Spacer, Text, TextField,
  VStack, Widget, ZStack, useEffect, useState,
} from 'scripting'

import {
  FUELS, PROVINCE_OPTIONS, buildView, cachedData, fmtTs, getSettings, loadOil, saveSettings,
  type FuelId, type OilData, type Settings,
} from './core'
import { AppButton, AppPage, GlassCard, OilWidgetView, SectionBlock, type Family } from './ui'

async function main() {
  await Navigation.present({ element: <Home />, modalPresentationStyle: 'fullScreen', swipeBackBehavior: 'dismiss' })
  Script.exit()
}

const BOX: Record<string, { width: number; height: number }> = {
  systemSmall: { width: 158, height: 158 },
  systemMedium: { width: 338, height: 158 },
  systemLarge: { width: 338, height: 354 },
  accessoryCircular: { width: 76, height: 76 },
  accessoryRectangular: { width: 172, height: 76 },
  accessoryInline: { width: 172, height: 34 },
}

const FAMILY_OPTIONS: [Family, string][] = [
  ['systemSmall', '小号'],
  ['systemMedium', '中号'],
  ['systemLarge', '大号'],
  ['accessoryRectangular', '锁屏长条'],
  ['accessoryCircular', '锁屏圆形'],
  ['accessoryInline', '锁屏单行'],
]

function Home() {
  return (
    <NavigationStack>
      <SettingsPage />
    </NavigationStack>
  )
}

function SettingsPage() {
  const dismiss = Navigation.useDismiss()
  const [settings, setSettings] = useState<Settings>(getSettings)
  const [data, setData] = useState<OilData | null>(() => cachedData(getSettings()))
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [family, setFamily] = useState<Family>('systemMedium')
  const [tankText, setTankText] = useState(String(getSettings().tank))

  useEffect(() => { refresh(getSettings()) }, [])

  async function refresh(s: Settings) {
    setLoading(true)
    const result = await loadOil(s)
    setData(result.data)
    setError(result.error)
    setLoading(false)
    Widget.reloadAll()
  }

  /** 改设置: 立即保存 + 刷新桌面; 省份/城市变了还要重新取数 */
  function update(patch: Partial<Settings>, refetch = false) {
    const next = saveSettings({ ...settings, ...patch })
    setSettings(next)
    Widget.reloadAll()
    if (refetch) refresh(next)
  }

  const view = buildView(settings, data, error)
  const box = BOX[family]
  const status = loading
    ? '刷新中...'
    : data
      ? `${error ? '请求失败, 显示缓存 · ' : ''}更新 ${fmtTs(data.updatedAt)}`
      : error
        ? `加载失败: ${error}`
        : '暂无数据'

  return (
    <AppPage title="今日油价" bar={{ cancellationAction: <Button title="关闭" action={dismiss} /> }}>
      <VStack spacing={12} frame={{ maxWidth: 'infinity' }}>
        <HStack frame={{ maxWidth: 'infinity' }}>
          <Spacer minLength={0} />
          <ZStack frame={{ width: box.width, height: box.height }}>
            <OilWidgetView view={view} family={family} inApp />
          </ZStack>
          <Spacer minLength={0} />
        </HStack>
        <Picker title="预览尺寸" value={family} onChanged={(v: any) => setFamily(v as Family)} pickerStyle="segmented">
          <Text tag="systemSmall">小</Text>
          <Text tag="systemMedium">中</Text>
          <Text tag="systemLarge">大</Text>
          <Text tag="accessoryRectangular">锁屏</Text>
        </Picker>
        <HStack spacing={8} frame={{ maxWidth: 'infinity' }}>
          <Text font={12} foregroundStyle={error ? 'systemOrange' : 'secondaryLabel'} lineLimit={1}>{status}</Text>
          <Spacer minLength={4} />
          <AppButton title="立即刷新" icon="arrow.clockwise" disabled={loading} action={() => refresh(settings)} />
        </HStack>
      </VStack>

      <SectionBlock title="地区" note="省份或城市改完会自动重新取数; 城市按中石化区域列表里的名字匹配, 匹配不到用该省第一个区域。">
        <Row icon="map.fill" title="省份">
          <Picker
            title="省份"
            labelsHidden
            pickerStyle="menu"
            value={settings.province}
            onChanged={(v: any) => update({ province: String(v) }, true)}
          >
            {PROVINCE_OPTIONS.map(([code, name]) => <Text key={code} tag={code}>{name}</Text>)}
          </Picker>
        </Row>
        <Row icon="building.2.fill" title="城市">
          <TextField
            title="杭州"
            prompt="杭州"
            value={settings.city}
            onChanged={(v: string) => update({ city: v })}
            onSubmit={() => refresh(settings)}
            multilineTextAlignment="trailing"
          />
        </Row>
      </SectionBlock>

      <SectionBlock title="车辆" note="常用油号在卡片上以燃料色描边突出, 加满花费按它算。小组件参数里填油号 (如「95」) 可单独覆盖某个小组件。">
        <VStack alignment="leading" spacing={10} padding={{ horizontal: 14, vertical: 11 }} frame={{ maxWidth: 'infinity', alignment: 'leading' }}>
          <HStack spacing={14}>
            <Image systemName="fuelpump.fill" font={17} foregroundStyle="systemOrange" frame={{ width: 28, height: 28 }} />
            <Text font={16} foregroundStyle="label">常加油号</Text>
          </HStack>
          <Picker
            title="常加油号"
            labelsHidden
            pickerStyle="segmented"
            value={settings.myFuel}
            onChanged={(v: any) => update({ myFuel: v as FuelId })}
          >
            {FUELS.map(f => <Text key={f.id} tag={f.id}>{f.label}</Text>)}
          </Picker>
        </VStack>
        <Row icon="drop.fill" title="油箱容量 (升)">
          <TextField
            title="50"
            prompt="50"
            value={tankText}
            keyboardType="decimalPad"
            multilineTextAlignment="trailing"
            onChanged={(v: string) => {
              setTankText(v)
              const n = Number(v)
              if (Number.isFinite(n) && n >= 1) update({ tank: n })
            }}
          />
        </Row>
      </SectionBlock>

      <SectionBlock title="外观" note="标题留空时显示「<城市>油价」。小组件走系统液态玻璃材质, 随系统深浅色与 Clear/Tinted 自动适配。">
        <Row icon="textformat" title="标题">
          <TextField
            title={`${settings.city || '杭州'}油价`}
            prompt={`${settings.city || '杭州'}油价`}
            value={settings.title}
            onChanged={(v: string) => update({ title: v })}
            multilineTextAlignment="trailing"
          />
        </Row>
        <Row icon="square.grid.2x2.fill" title="预览尺寸">
          <Picker
            title="预览尺寸"
            labelsHidden
            pickerStyle="menu"
            value={family}
            onChanged={(v: any) => setFamily(v as Family)}
          >
            {FAMILY_OPTIONS.map(([f, name]) => <Text key={f} tag={f}>{name}</Text>)}
          </Picker>
        </Row>
      </SectionBlock>

      <GlassCard inner={14}>
        <VStack alignment="leading" spacing={6} frame={{ maxWidth: 'infinity', alignment: 'leading' }}>
          <Text font={13} fontWeight="semibold" foregroundStyle="label">数据与刷新</Text>
          <Text font={12} foregroundStyle="secondaryLabel">
            油价来自中石化接口, 下轮预测来自汽油价格网; 请求失败时显示上次缓存。临近调价 (3 天内) 每 30 分钟请系统刷新, 平时 3 小时, 实际时机由系统决定。
          </Text>
          <Text font={12} foregroundStyle="secondaryLabel">版本 {Script.metadata.version ?? '1.0.0'}</Text>
        </VStack>
      </GlassCard>
    </AppPage>
  )
}

function Row(props: { icon: string; title: string; children?: any }) {
  return (
    <HStack spacing={14} padding={{ horizontal: 14, vertical: 11 }} frame={{ maxWidth: 'infinity', minHeight: 48 }}>
      <Image systemName={props.icon} font={17} foregroundStyle="systemOrange" frame={{ width: 28, height: 28 }} />
      <Text font={16} foregroundStyle="label" lineLimit={1}>{props.title}</Text>
      <Spacer minLength={8} />
      {props.children}
    </HStack>
  )
}

main()
