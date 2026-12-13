# Plugins 注册表与维护说明

> 仅个人自用，禁止一切网络分发。

本目录是插件三端对照的唯一事实源。方案见仓库重组方案 v3（阶段 1 已落地新目录，
原目录保留、主配置引用未切换；全量审计确认后再切换并删除原目录插件）。

## 结构

- `../loon/` Loon 插件（161 个）
- `../qx/` Quantumult X 重写与任务仓库
- `../egern/module/`、`../egern/widget/` Egern 原生模块与小组件（独占）
- `../scripts/shared/` 三端通用脚本（只存一份）；`../scripts/loon|qx|egern/` 端专用/适配版
- `../sync/` 同步工具与各端清单（手动同步）
- `plugins.json` 三端注册表；`sync-queue.md` 新上游入队清单

## kind 判定

- `native` 上游有该端原版，直接同步原版，脚本引用改写为本仓库镜像
- `converted` 上游无该端版本，由另一端转换；上游变化报漂移，人工/脚本重转
- `reference` 该端直接引用另一端文件（Egern 引 Loon .lpx 为主）
- `exclusive` 该端独占，另两端无对应物
- `none` 暂无/无法转换，注原因

## 脚本存放

默认 shared；用了端专有 API（Loon $persistentStore/$httpClient/$notification、
QX $prefs/$task/$notify）或需兼容垫片且会污染其他端的，按端单独存放。
同源分叉在注册表记录共同上游分别同步。生效脚本引用一律指向本仓库；
外链仅图标（144px 不透明 PNG）、主页、业务 API。

## 同步（纯手动）

Pan 说同步时执行：探活（区分不可达/删除）→ 拉取比对 sha → 生成/报漂移 →
注册表对账 → 清单报 Pan 确认 → 分开提交推送 → 远程复核。
上游删库时注册表加 `upstream_gone`，主配置引用切回本仓库镜像即可。

## 独占清单

Egern 小组件、Egern 原生 Module、QX 任务仓库 gallery、QX 独有保留组、
Loon 参数面板、Loon 签到战报页。注册表 `exclusive` 字段标记。
