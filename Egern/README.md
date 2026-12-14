# Egern 使用手册

`Egern.yaml` 含分流规则、策略组与模块引用，适用于 Egern（iOS）。

## 快速导入

**参考配置文件**：[一键导入](https://egernapp.com/profiles/new?name=Egern&url=https://raw.githubusercontent.com/pangmf/Rules/refs/heads/master/Egern/Egern.yaml)，按文件内注释说明调整后使用。也可以在 Egern 中手动添加远程配置，地址为：

```
https://raw.githubusercontent.com/pangmf/Rules/master/Egern/Egern.yaml
```

导入后需要按自己的情况修改节点订阅与策略组；配置文件内默认配置了一些规则列表及策略，更多规则列表可自行添加。含个人订阅地址的配置不要公开分享。

配置文件已设置 `auto_update` 指向本仓库地址，导入后可按配置的更新策略自动获取新版。

## GeoIP 与 ASN 数据源

配置文件 `Egern.yaml` 已内置以下数据源（`geoip_db_url` / `asn_db_url`），导入配置后自动生效，Egern 每周自动更新：

- GeoIP：https://raw.githubusercontent.com/Loyalsoldier/geoip/release/Country.mmdb
- ASN：https://raw.githubusercontent.com/Loyalsoldier/geoip/release/GeoLite2-ASN.mmdb

此外分流规则中还有中国 ASN 远程规则集做国内 IP/ASN 兜底，见配置文件注释。

## 目录结构

```
Egern/
├── Egern.yaml   # Egern 参考配置文件（分流规则、策略组与模块引用）
└── README.md    # 本手册
# Egern 原生模块与小组件统一存放在 Plugins/egern/module/ 与 Plugins/egern/widget/
```

## 引用说明

模块以本仓库为主（`Plugins/egern/module/` 原生模块 + `Plugins/loon/` 插件，上游删库不影响）；分流规则集与策略组图标引用外部资源（主要来自 Valiumlove/MultiClientProxyCore 等），并非完全自给自足。

## 同步维护

无同步脚本，手动编辑 `Egern.yaml` 或 `Plugins/egern/module/` 后提交；引用的 Loon 插件同步见 [Plugins/sync/README.md](../Plugins/sync/README.md)。

## 说明

- 本仓库仅个人自用，禁止一切网络分发。
- 正式使用涉及 HTTPS 解密的模块前，请在 Egern 中开启 MITM 并安装、信任证书（按 App 内提示操作）。
