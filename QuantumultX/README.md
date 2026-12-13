# Quantumult X 使用手册

本目录是 pangmf/Rules 的 Quantumult X 配置：主配置文件 `QuantumultX.conf` 包含分流规则、策略组与重写引用，适用于 Quantumult X 客户端（iOS）。

## 快速导入

**参考配置文件**：

```
https://raw.githubusercontent.com/pangmf/Rules/master/QuantumultX/QuantumultX.conf
```

使用方式：将上方地址的配置文件内容复制，在 Quantumult X 中选择编辑配置文件，清空后粘贴，修改为自己的节点订阅链接，按需编辑后保存；或在 App 内以远程配置方式添加该地址。配置文件头部注释注明了功能与更新地址，请参考对应的注释或 Tag 调整。

导入后需要按自己的情况修改：

- `[server_remote]` 中的节点订阅，替换为自己的订阅；
- 策略组与分流规则可按需增删。

含个人订阅地址的配置不要公开分享。

正式使用前请打开 MitM 功能，安装并信任证书（根据 App 内提示操作）；也可使用其他已信任证书，将「密码」和「P12」分别填写到配置文件 `[mitm]` 中的 `passphrase=` 和 `p12=` 后。

## GeoIP 与 ASN 数据源

配置文件头部注释建议在 Quantumult X「其他设置」的 GeoLite2「来源」中填写以下链接任选一个，并开启自动更新（周期建议 7 日）：

- https://raw.githubusercontent.com/Loyalsoldier/geoip/release/Country.mmdb
- https://geodata.kelee.one/Country-Masaiki.mmdb

操作路径：主页右下角→ 设置 → 下拉到最下方→ GeoLite2 →粘贴链接，保存后开启自动更新。

ASN 方面不使用 ASN 数据库文件，而是通过远程规则集 `ChinaASN`（中国 ASN 规则，见配置 `[filter_remote]`）做国内 ASN 兜底直连。

## 目录结构

```
QuantumultX/
├── QuantumultX.conf # Quantumult X 参考配置文件
├── Rewrite/ # 与 Egern 对齐的重写插件镜像（源 QX 版复制/手工转写，脚本按作者分类，见该目录内 README）
├── qx-plugins.json # QX 插件同步清单
├── sync_qx.py # 手动同步脚本（不启用自动同步）
└── rules/ # 本仓库维护的规则文件
```

## 引用说明

重写插件已与 Egern modules 对齐并镜像到本仓库 `Rewrite/`（顺序与启用状态一致，Almanac/Oil_Widget 小组件 QX 不支持未迁移），引用脚本按作者分类镜像；配置中 `[rewrite_remote]` 有上游源地址且可达的直接引用源地址，手工转写/抽取的引用本仓库镜像。分流规则仍以 `[filter_remote]` 远程规则集形式引用外部规则，图标等也引用外部资源；因此分流部分并非完全自给自足，外部规则集更新或失效会影响对应分流。

## 同步维护

手动同步，不启用自动同步：`python3 Plugins/sync/sync_qx.py` 同步重写插件与引用脚本（`--check` 只检查），清单见 `qx-plugins.json`，说明见 `Rewrite/README.md`。同步不自动修改 `QuantumultX.conf`。

## 说明

- 本仓库仅个人自用，禁止一切网络分发。
- 节点可通过手动添加、订阅链接批量添加，或按地区/类型订阅后在资源列表处创建策略组；策略组编辑在主页长按策略组进入编辑模式。
- 本手册只说明配置的导入与维护方式，不展开规则与重写的逐项内容，细节见配置文件内注释。
