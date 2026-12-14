# Quantumult X 使用手册

`QuantumultX.conf` 含分流规则、策略组与重写引用，适用于 Quantumult X（iOS）。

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
├── README.md # 本手册
└── rules/ # 本仓库维护的规则文件
# QX 重写插件统一存放在 Plugins/qx/，同步工具与清单在 Plugins/sync/
```

## 引用说明

重写插件镜像在 `Plugins/qx/`，引用脚本在 `Plugins/scripts/shared/`（另有 QX 专属 4 个在 `Plugins/scripts/qx/`）；`[rewrite_remote]` 47 条中外部源地址 30 条、本仓库镜像 17 条。分流规则（`[filter_remote]`）与图标引用外部资源，并非完全自给自足。

## 同步维护

同步命令见 [Plugins/sync/README.md](../Plugins/sync/README.md)；同步不自动修改 `QuantumultX.conf`。

## 说明

- 本仓库仅个人自用，禁止一切网络分发。
