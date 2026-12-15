# Clash 使用手册

`Clash.yaml` 为 Mihomo 通用分流配置，适用于 iOS / Android / Windows 的 Mihomo 内核客户端。

## 快速导入

**参考配置文件**：在客户端中以订阅（远程配置）方式添加下方地址，或下载后导入为本地配置，按文件内注释说明调整后使用。

```
https://raw.githubusercontent.com/pangmf/Rules/master/Clash/Clash.yaml
```

导入后需要按自己的情况修改：

- `proxy-providers` 中的节点订阅地址，替换为自己的订阅；
- `external-controller` 与 `secret`，如开启外部控制请设置自己的密钥；
- 策略组与分流规则可按需增删，配置文件内已有注释说明。

含个人订阅地址的配置不要公开分享。

## GeoIP 与 ASN 数据源

未指定自定义 GeoIP 数据库，使用 Mihomo 默认数据（`GEOIP,CN` 依赖它，客户端自动下载更新；如需自定义在客户端 GeoData 设置指定）。ASN 不用数据库文件，靠远程规则集 `chinaasn`（见 `rule-providers`）兜底直连。

## 目录结构

```
Clash/
├── Clash.yaml   # Clash（Mihomo）参考配置文件（通用分流配置）
├── README.md    # 本手册
└── ysyjd.yaml   # 自用节点文件（仅个人自用，禁止一切网络分发）
```

## 引用说明

分流规则以远程 `rule-providers` 引用外部规则集（主要来自 Valiumlove/MultiClientProxyCore，含中国 ASN），图标引用外部图标库；AI 规则引用 Valiumlove GlobalAI（位于 China 直连之后，讯飞星火 xf-yun.com 本地直连）。并非完全自给自足，客户端按 `interval` 自动更新规则集。

## 同步维护

无同步脚本，手动编辑 `Clash.yaml` 后提交；引用方经订阅地址更新。

## 说明

- 本仓库仅个人自用，禁止一切网络分发。
- 规则集与节点订阅的更新周期已在配置中设定（`interval`），一般无需手动更新；如需立即生效，在客户端中手动更新订阅/规则集即可。
