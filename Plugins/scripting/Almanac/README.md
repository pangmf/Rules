# 岁时黄历 · Scripting 版

由 Egern 小组件（`Plugins/egern/widget/Almanac.js`）移植到 Scripting app。农历/干支/节气本地计算，宜忌/冲煞/运势取 openApiData 远程数据，失败自动降级（冲煞本地推算）。支持小/中/大三尺寸，深浅色自适应。

## 安装

1. 在 Scripting 里新建项目，把本目录 `script.json`、`widget.tsx`、`index.tsx` 导入项目（或把整个 Almanac 文件夹打包 zip 导入）。
2. 主屏幕长按添加 Scripting 小组件，选「岁时黄历」脚本。
3. 在 Scripting 内运行 `index.tsx` 可预览。

## 参数（小组件参数栏，空格分隔，可组合）

- 不填或 `astro`：顶部角标显示星座
- `week`：显示周次与年内天数
- `tw=2026-09-01`：星座模式附带教学周（填开学日期）
- `classic`：经典纯色背景；默认是半透明玻璃近似（liquid）

例：`astro tw=2026-09-01`

## 与 Egern 版差异

- Egern 的四层液态玻璃材质（斜向高光、顶部光晕、边缘描光、文字投影）Scripting 无对应接口，用半透明背景+语义色卡近似；大号宜/忌/冲煞/节气为语义着色圆角卡（宜绿/忌红/冲煞金/节气青）。
- 未使用不确定的修饰器（描边、阴影、渐变叠层），只用官方文档确认的 VStack/HStack/Text/Image/Spacer、foregroundStyle（动态色）、background、padding、font 语义字号。
- 宜忌文本由系统自动换行，不再手动分行。
