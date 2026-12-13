# Rules

多客户端代理配置与插件镜像仓库：收录 Loon、Egern、Clash、Quantumult X、Shadowrocket 的参考配置与使用手册，其中 Loon 插件、Quantumult X 重写插件及各自引用脚本已完整镜像到本仓库，可独立于上游源站使用。

> 本手册对应 `master` 分支。仓库默认分支为 `rm`（仅含一个 README），导入配置与浏览文件请以 `master` 分支的地址为准。

## 目录导航

| 软件 | 主配置文件 | 使用手册 | 说明 |
|---|---|---|---|
| Loon | [`Loon/Loon.conf`](Loon/Loon.conf) | [Loon 使用手册](Loon/README.md) | 参考配置 + 161 个镜像插件及引用脚本，全部插件列表与源地址见 [插件列表](Plugins/README.md) |
| Egern | [`Egern/Egern.yaml`](Egern/Egern.yaml) | [Egern 使用手册](Egern/README.md) | 参考配置，模块以本仓库 `Plugins/egern/module/` 与 `Plugins/loon/` 为主 |
| Clash | [`Clash/Clash.yaml`](Clash/Clash.yaml) | [Clash 使用手册](Clash/README.md) | Mihomo 通用参考配置 |
| Quantumult X | [`QuantumultX/QuantumultX.conf`](QuantumultX/QuantumultX.conf) | [Quantumult X 使用手册](QuantumultX/README.md) | 参考配置 + 173 个 QX 重写/gallery 文件（161 个 Loon 插件已补齐 QX 版，4 个无法转换），含规则文件与两个签到任务仓库 |
| Shadowrocket | [`Shadowrocket/Shadowrocket.conf`](Shadowrocket/Shadowrocket.conf) | [Shadowrocket 使用手册](Shadowrocket/README.md) | 参考配置，含模块与任务文件 |

## 快速入口

三端主配置一键导入（在 iOS 设备上点开）：

| 端 | 一键导入 | raw 地址 |
|---|---|---|
| Loon | [导入 Loon.conf](https://www.nsloon.com/openloon/import?sub=https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Loon.conf) | https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Loon.conf |
| Egern | [导入 Egern.yaml](https://egernapp.com/profiles/new?name=Egern&url=https://raw.githubusercontent.com/pangmf/Rules/master/Egern/Egern.yaml) | https://raw.githubusercontent.com/pangmf/Rules/master/Egern/Egern.yaml |
| Quantumult X | 手动导入 raw 地址（设置 → 配置文件 → 下载） | https://raw.githubusercontent.com/pangmf/Rules/master/QuantumultX/QuantumultX.conf |
| Clash | 手动导入 raw 地址 | https://raw.githubusercontent.com/pangmf/Rules/master/Clash/Clash.yaml |
| Shadowrocket | 手动导入 raw 地址 | https://raw.githubusercontent.com/pangmf/Rules/master/Shadowrocket/Shadowrocket.conf |

单个插件三端导入（Loon / QX / Egern 逐条一键链接）见 [插件列表](Plugins/README.md)。地址格式：Loon `Plugins/loon/<文件名>`、QX `Plugins/qx/<文件名>`、Egern 引用 Loon .lpx 或 `Plugins/egern/module/` 原生模块。

Quantumult X 签到任务仓库一键导入：

- 自用签到合集：[导入 gallery](quantumult-x:///ui?module=gallery&type=task&action=add&content=https%3A%2F%2Fraw.githubusercontent.com%2Fpangmf%2FRules%2Fmaster%2FPlugins%2Fqx%2FCheckin.json)（raw：https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/qx/Checkin.json）
- Paperclip 签到合集：[导入 gallery](quantumult-x:///ui?module=gallery&type=task&action=add&content=https%3A%2F%2Fraw.githubusercontent.com%2Fpangmf%2FRules%2Fmaster%2FPlugins%2Fqx%2Fpaperclip-checkin.json)（raw：https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/qx/paperclip-checkin.json）

## 仓库现状

- **Loon 插件自给自足**：`Plugins/loon/` 共 161 个插件（138 个 LoonLab 镜像 + 13 个本仓库原有 + 10 个外部插件），插件内生效的脚本与功能依赖已全部镜像到 `Plugins/scripts/`（428 个文件，三端通用 shared 369 + Loon 专属 55 + QX 专属 4）并改写为本仓库地址，上游删库或关站不影响插件运行。每个插件的原始来源见 [插件列表](Plugins/README.md) 的「源插件地址」列。
- **Quantumult X 重写自给自足**：`Plugins/qx/` 共 173 个文件：161 个 Loon 插件中 157 个已有 QX 版（上游原版 26 + 手工转写 128 + QX 独有等），4 个无法转换（Loopback、dev-loopback、Anti-DNS-Leaks、SkipProxy，注册表标 none+原因）；补齐版默认不进主配置、只入库；`QuantumultX.conf` 的 `[rewrite_remote]` 45 条中，有上游源地址且可达的 32 条直接引用源地址，手工转写/抽取及上游格式非远程重写片段的 13 条引用本仓库镜像；`[task_local]` 只保留流媒体解锁查询 1 条，签到任务改走两个任务仓库订阅（见快速入口）。分流规则仍引用外部规则集，见 QX 手册「引用说明」。
- **Quantumult X 签到任务仓库**：自用签到合集 `Checkin.json`（6 条任务：极氪 / PingMe / WeTalk 签到 + 自用签到汇总/晚间/手动运行，手工转写自 Loon 版 `Checkin.lpx`）与 Paperclip 签到合集 `paperclip-checkin.json`（46 条任务：43 条签到带统一通知参数 + Paperclip签到汇总/晚间/手动运行，全部默认禁用；QX 原版无通知汇总，本镜像按 Loon 原版补齐）。两个仓库全部任务均带图标；启用 Paperclip 签到任务时须同时启用 Paperclip签到汇总。细节见 [插件列表](Plugins/README.md) 说明。
- **loonlab 源站无法访问**：2026-12-11 核查，loonlab 源站（loon.103516.xyz / loonlab.103516.xyz）普通请求与 Loon 客户端 UA 均为空响应，无法区分删库与源站故障；本仓库镜像不受影响。
- **同步为手动执行**：同步工具与清单统一在 `Plugins/sync/`（`sync.py`、`sync_external.py`、`localize.py`、`rewrite.py`、`sync_qx.py`），均未启用自动同步 workflow；同步命令与维护细节见 [Loon 使用手册](Loon/README.md) 与 [Quantumult X 使用手册](QuantumultX/README.md) 的「同步维护」章节。
- 其余软件的配置仍引用部分外部规则集与图标，依赖关系见各自手册的「引用说明」章节。

## 维护说明

- 各软件目录独立维护，修改配置或手册后提交到 `master` 分支即可；目录结构与文件用途见各手册的「目录结构」章节。
- Loon 插件更新走手动同步工具，同步后检查 diff 再提交；外部插件清单与 loonlab 清单分开维护，细节见 Loon 手册。
- Quantumult X 重写更新运行 `python3 Plugins/sync/sync_qx.py`（`--check` 只检查），同步不自动修改 `QuantumultX.conf`；手工转写条目上游变化时按漂移检测提示人工重转，细节见 QX 手册与 `Plugins/README.md`。
- 新增软件目录时，参照现有手册结构补一份 README（快速导入、GeoIP 与 ASN 数据源、目录结构、引用说明、同步维护、说明），并在本页目录导航中加一行。

## 安全提示

部分配置文件含个人订阅等私人信息，含个人订阅的配置不要公开分享；对外分享前请先移除或替换其中的私人内容。

## 说明

- 本仓库仅个人自用，禁止一切网络分发。
- 分流规则、GeoIP 数据与插件内容来自各上游作者，感谢 blackmatrix7、Loyalsoldier、LoonLab 及各插件作者的公开分享；插件出处见 [插件列表](Plugins/README.md) 的源地址列。
