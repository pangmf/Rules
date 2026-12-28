// almanac / index.tsx
// App 设置页: 中号预览 + 顶部角标模式 + 教学周, 改完 Widget.reloadAll

import {
  Button, HStack, List, Navigation, NavigationStack, Picker, Script, Section,
  Spacer, Text, TextField, Toggle, VStack, Widget, ZStack, useEffect, useState,
} from 'scripting'

import { getSettings, loadAlmanac, localAlmanac, setSettings, type AlmanacData, type Mode, type Settings } from './core'
import { AlmanacView } from './ui'

async function main() {
  await Navigation.present({ element: <SettingsPage />, modalPresentationStyle: 'fullScreen', swipeBackBehavior: 'dismiss' })
  Script.exit()
}

function SettingsPage() {
  const dismiss = Navigation.useDismiss()
  const [settings, setSettingsState] = useState<Settings>(getSettings())
  const [data, setData] = useState<AlmanacData>(() => localAlmanac(getSettings()))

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

  return (
    <NavigationStack>
      <List
        navigationTitle="岁时黄历"
        navigationBarTitleDisplayMode="large"
        toolbar={{ cancellationAction: <Button title="关闭" action={dismiss} /> }}
      >
        <Section header={<Text>预览</Text>} footer={<Text>中号小组件。加到桌面: 长按桌面空白处 → + → 搜 Scripting → 选「岁时黄历」, 小/中/大号与锁屏均可。</Text>}>
          <HStack>
            <Spacer />
            <ZStack frame={{ width: 338 * 0.92, height: 158 * 0.92 }}>
              <VStack frame={{ width: 338, height: 158 }} scaleEffect={0.92}>
                <AlmanacView data={data} family="systemMedium" inApp />
              </VStack>
            </ZStack>
            <Spacer />
          </HStack>
        </Section>

        <Section header={<Text>显示</Text>} footer={<Text>星座模式显示当日星座; 周次模式显示本年第几周与第几天。单个小组件也可在参数里填 astro / week 覆盖这里的设置。</Text>}>
          <Picker
            title="顶部角标"
            pickerStyle="segmented"
            value={settings.mode}
            onChanged={(v: any) => update({ mode: v as Mode })}
          >
            <Text tag="astro">星座</Text>
            <Text tag="week">周次</Text>
          </Picker>
        </Section>

        <Section header={<Text>教学周</Text>} footer={<Text>仅星座模式下显示在角标里。开学日期填该学期第一周的起始日, 如 2026-09-01; 未到开学显示「未开学」, 留空不显示。</Text>}>
          <Toggle
            title="显示教学周"
            value={settings.showTeachingWeek}
            onChanged={(v: boolean) => update({ showTeachingWeek: v })}
          />
          <HStack spacing={12}>
            <Text font={16} foregroundStyle="label">开学日期</Text>
            <Spacer minLength={8} />
            <TextField
              title="2026-09-01"
              value={settings.teachingWeekStart}
              onChanged={(v: string) => update({ teachingWeekStart: v.trim() })}
              multilineTextAlignment="trailing"
            />
          </HStack>
        </Section>

        <Section header={<Text>关于</Text>} footer={<Text>农历、干支生肖、节气与时辰本地计算; 宜忌、冲煞与运势来自 openApiData, 取不到时冲煞本地降级、宜忌留空。由 Egern 版岁时黄历转换。</Text>}>
          <HStack>
            <Text font={16} foregroundStyle="label">版本</Text>
            <Spacer />
            <Text font={15} foregroundStyle="secondaryLabel">{Script.metadata.version ?? '1.0.0'}</Text>
          </HStack>
          <HStack>
            <Text font={16} foregroundStyle="label">今日数据</Text>
            <Spacer />
            <Text font={15} foregroundStyle="secondaryLabel">{data.fetched ? '远程宜忌' : '本地降级'}</Text>
          </HStack>
        </Section>
      </List>
    </NavigationStack>
  )
}

main()
