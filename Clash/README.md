# Clash 使用手册

本目录是 pangmf/Rules 的 Clash（Mihomo 内核）配置：主配置文件 `Clash.yaml` 为通用分流配置，适用于 iOS（Clash / ClashX Pro / Stash 的 Mihomo 模式）、Android（Clash Meta for Android / FlClash）与 Windows（Clash Verge / Clash Verge Rev / Mihomo Party / FlClash）等 Mihomo 内核客户端。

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

配置文件未指定自定义 GeoIP 数据库地址，使用客户端（Mihomo 内核）默认的 GeoIP 数据；分流规则中的 `GEOIP,CN` 判断依赖该数据，客户端一般会自动下载与更新。

ASN 方面不使用 ASN 数据库文件，而是通过远程规则集 `chinaasn`（中国 ASN 规则，见配置 `rule-providers`）做国内 ASN 兜底直连。如需自定义 GeoIP 数据库，可在客户端的 GeoData 设置中自行指定，配置文件本身不做规定。

## 目录结构

```
Clash/
├── Clash.yaml   # Clash（Mihomo）参考配置文件（通用分流配置）
└── ysyjd.yaml   # 自用节点文件（仅个人自用，禁止一切网络分发）
```

## 引用说明

分流规则以远程 `rule-providers` 形式引用外部规则集（主要来自 Valiumlove/MultiClientProxyCore 等第三方仓库，含中国 ASN 规则），策略组图标引用外部图标库；仅 AI 规则引用本仓库 `Loon/rules/AI.list`。因此本配置并非完全自给自足：外部规则集更新或失效会影响对应分流，客户端会按配置中的 `interval` 周期自动更新规则集。

## 同步维护

本目录无同步脚本，为手动维护：直接编辑 `Clash.yaml` 后提交推送即可；引用方通过订阅地址获取更新。

## 说明

- 本仓库仅个人自用，禁止一切网络分发。
- 规则集与节点订阅的更新周期已在配置中设定（`interval`），一般无需手动更新；如需立即生效，在客户端中手动更新订阅/规则集即可。
- 本手册只说明配置的导入与维护方式，不展开规则与策略组的逐项内容，细节见配置文件内注释。
