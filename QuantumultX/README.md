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
├── Rewrite/ # 本仓库维护的重写配置（由 Loon 插件转换，见该目录内 README）
└── rules/ # 本仓库维护的规则文件
```

## 引用说明

分流规则以 `[filter_remote]` 远程规则集形式引用外部规则（主要来自 Valiumlove/MultiClientProxyCore 等第三方仓库），重写与图标等也引用外部资源；本仓库资源仅 `rules/` 下的规则文件等少数引用。因此本配置并非完全自给自足：外部规则集更新或失效会影响对应分流，Quantumult X 会按配置中的 `update-interval` 周期自动更新远程资源，也可长按主页右下角功能键手动更新全部远程资源（需在设置内打开「长按主页功能键切换模式」开关）。

## 同步维护

本目录无同步脚本，为手动维护：直接编辑 `QuantumultX.conf` 后提交推送即可；`Rewrite/` 下的重写配置由 Loon 插件转换而来，转换说明见 `Rewrite/README.md`。

## 说明

- 节点可通过手动添加、订阅链接批量添加，或按地区/类型订阅后在资源列表处创建策略组；策略组编辑在主页长按策略组进入编辑模式。
- 本手册只说明配置的导入与维护方式，不展开规则与重写的逐项内容，细节见配置文件内注释。
