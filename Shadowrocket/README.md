# Shadowrocket 使用手册

`Shadowrocket.conf` 含分流规则、策略组与重写引用，适用于 Shadowrocket（iOS）。

## 快速导入

**参考配置文件**：在 Shadowrocket 中以远程配置（从 URL 添加配置）方式添加下方地址，或下载后导入，按文件内注释说明调整后使用。

```
https://raw.githubusercontent.com/pangmf/Rules/master/Shadowrocket/Shadowrocket.conf
```

导入后需要按自己的情况修改节点订阅与策略组；配置文件内默认配置了一些规则列表及策略，更多规则列表可自行添加。含个人订阅地址的配置不要公开分享。

配置文件已设置 `update-url` 指向本仓库地址，可在 Shadowrocket 中更新远程配置获取新版。

开启 HTTPS 解密的方法：点击配置文件 ⓘ → HTTPS 解密 → 证书 → 生成新的 CA 证书 → 安装证书；再到手机「设置 → 已下载描述文件」安装，并在「设置 → 通用 → 关于本机 → 证书信任设置」中开启对应 Shadowrocket 证书信任。

## GeoIP 与 ASN 数据源

配置文件头部注释说明了手动设置方式：在 Shadowrocket「设置 → GeoLite2 资料库」中填写以下链接：

- 国家（GeoIP）：https://raw.githubusercontent.com/Loyalsoldier/geoip/release/Country.mmdb
- ASN：https://github.com/MetaCubeX/meta-rules-dat/releases/download/latest/GeoLite2-ASN.mmdb

此外分流规则中还有中国 ASN 远程规则集做国内 ASN 兜底直连，见配置 `[Rule]` 段。

## 目录结构

```
Shadowrocket/
├── Shadowrocket.conf   # Shadowrocket 参考配置文件
├── README.md           # 本手册
├── module/             # 本仓库维护的 Shadowrocket 模块
└── task/               # 模块配套的任务脚本
```

## 引用说明

分流规则与重写引用外部资源（主要来自 Valiumlove/MultiClientProxyCore）；AI 规则引用 Valiumlove GlobalAI（位于 China 直连之后，讯飞星火 xf-yun.com 本地直连）。并非完全自给自足。

## 同步维护

无同步脚本，手动编辑 `Shadowrocket.conf` 后提交；引用方经远程配置地址更新。

## 说明

- 本仓库仅个人自用，禁止一切网络分发。
