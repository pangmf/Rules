# Rules

多客户端代理配置与插件镜像仓库：收录 Loon、Egern、Clash、Quantumult X、Shadowrocket、Reka 的参考配置与使用手册，其中 Loon 插件、Quantumult X 重写插件及各自引用脚本已完整镜像到本仓库，可独立于上游源站使用。

> 本手册对应 `master` 分支。仓库默认分支为 `rm`（仅含一个 README），导入配置与浏览文件请以 `master` 分支的地址为准。

## 目录导航

| 软件 | 主配置文件 | 使用手册 | 说明 |
|---|---|---|---|
| Loon | [`Loon/Loon.conf`](Loon/Loon.conf) | [Loon 使用手册](Loon/README.md) | 参考配置 + 159 个镜像插件及引用脚本，全部插件列表与源地址见 [插件列表](Plugins/README.md) |
| Egern | [`Egern/Egern.yaml`](Egern/Egern.yaml) | [Egern 使用手册](Egern/README.md) | 参考配置，模块以本仓库 `Plugins/egern/module/` 与 `Plugins/loon/` 为主 |
| Clash | [`Clash/Clash.yaml`](Clash/Clash.yaml) | [Clash 使用手册](Clash/README.md) | Mihomo 通用参考配置 |
| Quantumult X | [`QuantumultX/QuantumultX.conf`](QuantumultX/QuantumultX.conf) | [Quantumult X 使用手册](QuantumultX/README.md) | 参考配置 + 161 个 QX 重写/gallery 文件（注册表 162 条：QX native 45 / converted 105 / none 12），含规则文件与两个签到任务仓库 |
| Shadowrocket | [`Shadowrocket/Shadowrocket.conf`](Shadowrocket/Shadowrocket.conf) | [Shadowrocket 使用手册](Shadowrocket/README.md) | 参考配置，含模块与任务文件 |
| Reka | [`Reka/Reka.yaml`](Reka/Reka.yaml) | [Reka 使用手册](Reka/README.md) | 当前设备配置，分流参考 Egern 配置，38 个模块单列在 `Reka/Modules.json`，地区组 include-all 自动匹配外部节点 |

## 快速入口

主配置导入（Loon/Egern 一键，其余手动，在 iOS 设备上点开）：

| 端 | 一键导入 | raw 地址 |
|---|---|---|
| Loon | [导入 Loon.conf](https://www.nsloon.com/openloon/import?sub=https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Loon.conf) | https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Loon.conf |
| Egern | [导入 Egern.yaml](https://egernapp.com/profiles/new?name=Egern&url=https://raw.githubusercontent.com/pangmf/Rules/master/Egern/Egern.yaml) | https://raw.githubusercontent.com/pangmf/Rules/master/Egern/Egern.yaml |
| Quantumult X | 手动导入 raw 地址（设置 → 配置文件 → 下载） | https://raw.githubusercontent.com/pangmf/Rules/master/QuantumultX/QuantumultX.conf |
| Clash | 手动导入 raw 地址 | https://raw.githubusercontent.com/pangmf/Rules/master/Clash/Clash.yaml |
| Shadowrocket | 手动导入 raw 地址 | https://raw.githubusercontent.com/pangmf/Rules/master/Shadowrocket/Shadowrocket.conf |
| Reka | 手动导入 raw 地址 | https://raw.githubusercontent.com/pangmf/Rules/master/Reka/Reka.yaml |

单个插件三端导入（Loon / QX / Egern 逐条一键链接）见 [插件列表](Plugins/README.md)。

Quantumult X 签到任务仓库一键导入：

- 自用签到合集：[导入 gallery](https://quantumult.app/x/open-app/ui?module=gallery&type=task&action=add&content=%5B%22https%3A%2F%2Fraw.githubusercontent.com%2Fpangmf%2FRules%2Fmaster%2FPlugins%2Fqx%2FCheckin.json%22%5D)（raw：<https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/qx/Checkin.json>）
- Paperclip 签到合集：[导入 gallery](https://quantumult.app/x/open-app/ui?module=gallery&type=task&action=add&content=%5B%22https%3A%2F%2Fraw.githubusercontent.com%2Fpangmf%2FRules%2Fmaster%2FPlugins%2Fqx%2Fpaperclip-checkin.json%22%5D)（raw：<https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/qx/paperclip-checkin.json>）

## 仓库现状

- **插件镜像**：`Plugins/loon/` 159 个 Loon 插件、`Plugins/qx/` 161 个 QX 文件、`Plugins/surge/` 25 个 Surge 模块，引用脚本 434 个（shared 370 + Loon 专属 51 + QX 专属 9 + Egern 专属 4）已镜像到 `Plugins/scripts/` 并改指本仓库，上游删库不影响运行；计数总览与源地址见 [插件列表](Plugins/README.md)。
- **QX 主配置引用**：`QuantumultX.conf` 的 `[rewrite_remote]` 47 条（外部源地址 30 + 本仓库镜像 17）；`[task_local]` 只保留流媒体解锁查询 1 条，签到走两个任务仓库订阅（见快速入口）。分流规则仍引用外部规则集，见 QX 手册「引用说明」。
- **签到任务仓库**：自用签到合集 6 条、Paperclip 签到合集 46 条（全部默认禁用，启用 Paperclip 签到须同时启用其汇总），细节见 [插件列表](Plugins/README.md)。
- **loonlab 源站无法访问（历史记录，2026-12-11 核查）**：loon.103516.xyz / loonlab.103516.xyz 普通请求与 Loon 客户端 UA 均为空响应，无法区分删库与源站故障；本仓库镜像不受影响。
- **同步纯手动**：工具、命令与维护流程见 [Plugins/sync/README.md](Plugins/sync/README.md)，未启用自动同步 workflow。

## 维护说明

- 各软件目录独立维护，改动提交到 `master` 分支；新增软件目录时参照现有手册补 README，并在上方目录导航加一行。
- 插件同步/转换与计数维护见 [插件列表](Plugins/README.md)「维护说明」与 [同步工具](Plugins/sync/README.md)。

## 安全提示

部分配置文件含个人订阅等私人信息，含个人订阅的配置不要公开分享；对外分享前请先移除或替换其中的私人内容。

## 说明

- 本仓库仅个人自用，禁止一切网络分发。
- 分流规则、GeoIP 数据与插件内容来自各上游作者，感谢 blackmatrix7、Loyalsoldier、LoonLab 及各插件作者的公开分享；插件出处见 [插件列表](Plugins/README.md) 的源地址列。
