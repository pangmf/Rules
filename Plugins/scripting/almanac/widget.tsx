// almanac / widget.tsx
// 运行环境: Scripting (https://scripting.fun)
// 参数可选: 「astro / 星座」或「week / 周次」覆盖设置里的顶部角标模式, 不填用设置

import { Widget } from 'scripting'

import { getSettings, loadAlmanac, localAlmanac, type Settings } from './core'
import { AlmanacView, type Family } from './ui'

async function main() {
  const settings: Settings = { ...getSettings() }
  const param = String(Widget.parameter ?? '').trim().toLowerCase()
  if (param === 'week' || param === '周次') settings.mode = 'week'
  else if (param === 'astro' || param === '星座') settings.mode = 'astro'

  const data = await loadAlmanac(settings).catch(() => localAlmanac(settings))
  // 整点后刷新: 时辰/日期跟着变, 宜忌一天内不变
  const next = new Date()
  next.setMinutes(1, 0, 0)
  next.setHours(next.getHours() + 1)
  Widget.present(
    <AlmanacView data={data} family={Widget.family as Family} />,
    { policy: 'after', date: next },
  )
}

main()
