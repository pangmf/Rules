// oil-price / widget.tsx
// 运行环境: Scripting (https://scripting.fun)
// 设置在 App 内改 (index.tsx), 存 Storage; 请求失败显示上次缓存。
// 小组件参数可填油号单独覆盖常用油号, 如「95」「柴油」; 不填用设置里的。
// 刷新间隔: 最长 30 分钟 (脚本更新后桌面时间线尽快重画, 不等 3 小时缓存); 无数据时 30 分钟后重试。

import { Widget } from 'scripting'

import { buildView, getSettings, loadOil, normalizeFuel } from './core'
import { OilWidgetView, type Family } from './ui'

async function main() {
  const family = (Widget.family || 'systemMedium') as Family
  const settings = getSettings()
  const paramFuel = normalizeFuel(Widget.parameter)
  if (paramFuel) settings.myFuel = paramFuel
  const { data, error } = await loadOil(settings)
  const view = buildView(settings, data, error)
  const minutes = data ? Math.min(view.refreshMinutes, 30) : 30
  Widget.present(<OilWidgetView view={view} family={family} />, {
    policy: 'after',
    date: new Date(Date.now() + minutes * 60_000),
  })
}

main()
