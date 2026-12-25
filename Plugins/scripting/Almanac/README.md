# 岁时黄历 · Scripting 版

iOS 液态玻璃 UI 重构版：`glassEffect` + `UIGlass.regular().tint()` 原生玻璃材质、
continuous 圆角、顶部高光渐变、细亮边；间距体系外边距 16 / 区块 10–12 / 行内 4–6。
大号宜·绿 / 忌·红 / 冲煞·金 / 节气·青为染色玻璃卡，小/中号内容直接置于玻璃面板防撑高。
深浅色自动适配。逻辑与 Egern 版一致：农历/干支/生肖/节气本地计算，
宜忌/冲煞/运势取 openApiData，失败本地降级；整点刷新。

## 安装
下载 `Almanac.scripting` 用 Scripting 打开导入；或建项目放入
`script.json` / `widget.tsx` / `index.tsx`。主屏幕添加 Scripting 小组件，
编辑选择「岁时黄历」，可选透明/模糊背景小组件获得真玻璃透壁纸效果。

## 参数（小组件参数栏，可组合，空格分隔）
- `astro`（默认）星座角标 / `week` 周次角标
- `tw=2026-09-01` 教学周起始（星座模式显示教学第 N 周）
- `classic` 纯色背景（关玻璃）

例：`astro tw=2026-09-01`

## 与 Egern 版差异
Egern 四层手绘玻璃（淡彩底/斜高光/径向光晕/描光）在此换成系统 Liquid Glass
材质 + 高光渐变 + 描边三层，折射与高光由系统渲染；宜忌文本系统自动换行，
不再手动分行。`glass` 旧极简风格未移植，只有 liquid（默认）与 classic。
