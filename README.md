# Rules

多客户端代理配置与插件镜像仓库：收录 Loon、Egern、Clash、Quantumult X、Shadowrocket、Surge 的参考配置与使用手册，其中 Loon 插件及引用脚本已完整镜像到本仓库，可独立于上游源站使用。

> 本手册对应 `master` 分支。仓库默认分支为 `rm`（仅含一个 README），导入配置与浏览文件请以 `master` 分支的地址为准。

## 目录导航

| 软件 | 主配置文件 | 使用手册 | 说明 |
|---|---|---|---|
| Loon | [`Loon/Loon.conf`](Loon/Loon.conf) | [Loon 使用手册](Loon/README.md) | 参考配置 + 161 个镜像插件及引用脚本，手册含全部插件列表与源地址 |
| Egern | [`Egern/Egern.yaml`](Egern/Egern.yaml) | [Egern 使用手册](Egern/README.md) | 参考配置，模块以本仓库 `Egern/Module/` 与 `Loon/Plugin/` 为主 |
| Clash | [`Clash/Clash.yaml`](Clash/Clash.yaml) | [Clash 使用手册](Clash/README.md) | Mihomo 通用参考配置 |
| Quantumult X | [`QuantumultX/QuantumultX.conf`](QuantumultX/QuantumultX.conf) | [Quantumult X 使用手册](QuantumultX/README.md) | 参考配置，含 Rewrite 与规则文件 |
| Shadowrocket | [`Shadowrocket/Shadowrocket.conf`](Shadowrocket/Shadowrocket.conf) | [Shadowrocket 使用手册](Shadowrocket/README.md) | 参考配置，含模块与任务文件 |
| Surge | 无完整主配置 | [Surge 使用手册](Surge/README.md) | 配置模板、片段与旧版存档，需按手册拼装 |

## 快速入口

各主配置的 raw 地址如下，导入方式（包括 Loon、Egern 的一键导入链接）见对应手册的「快速导入」章节：

- Loon：https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Loon.conf
- Egern：https://raw.githubusercontent.com/pangmf/Rules/master/Egern/Egern.yaml
- Clash：https://raw.githubusercontent.com/pangmf/Rules/master/Clash/Clash.yaml
- Quantumult X：https://raw.githubusercontent.com/pangmf/Rules/master/QuantumultX/QuantumultX.conf
- Shadowrocket：https://raw.githubusercontent.com/pangmf/Rules/master/Shadowrocket/Shadowrocket.conf
- Surge：无完整主配置，模板与片段地址见 [Surge 使用手册](Surge/README.md)

单个 Loon 插件的导入地址格式为 `https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/<文件名>`，全部插件见 [Loon 使用手册](Loon/README.md) 的插件列表。

## 仓库现状

- **Loon 插件自给自足**：`Loon/Plugin/` 共 161 个插件（138 个 LoonLab 镜像 + 13 个本仓库原有 + 10 个外部插件），插件内生效的脚本与功能依赖已全部镜像到 `Loon/Script/`（344 个文件）并改写为本仓库地址，上游删库或关站不影响插件运行。每个插件的原始来源见 Loon 手册插件列表的「源插件地址」列。
- **loonlab 源站无法访问**：2026-12-11 核查，loonlab 源站（loon.103516.xyz / loonlab.103516.xyz）普通请求与 Loon 客户端 UA 均为空响应，无法区分删库与源站故障；本仓库镜像不受影响。
- **同步为手动执行**：Loon 目录备有同步工具（`sync.py`、`sync_external.py`、`localize.py`、`rewrite.py`），未启用自动同步 workflow；同步命令与维护细节见 [Loon 使用手册](Loon/README.md) 的「同步维护」章节。
- 其余软件的配置仍引用部分外部规则集与图标，依赖关系见各自手册的「引用说明」章节。

## 维护说明

- 各软件目录独立维护，修改配置或手册后提交到 `master` 分支即可；目录结构与文件用途见各手册的「目录结构」章节。
- Loon 插件更新走手动同步工具，同步后检查 diff 再提交；外部插件清单与 loonlab 清单分开维护，细节见 Loon 手册。
- 新增软件目录时，参照现有手册结构补一份 README（快速导入、GeoIP 与 ASN 数据源、目录结构、引用说明、同步维护、说明），并在本页目录导航中加一行。

## 安全提示

部分配置文件含个人订阅等私人信息，含个人订阅的配置不要公开分享；对外分享前请先移除或替换其中的私人内容。

## 说明

- 本仓库配置为个人使用参考，导入后请按各手册说明结合自身节点与需求调整。
- 分流规则、GeoIP 数据与插件内容来自各上游作者，感谢 blackmatrix7、Loyalsoldier、LoonLab 及各插件作者的公开分享；插件出处见 Loon 手册的源地址列。
