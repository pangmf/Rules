# Loon 使用手册

`Loon.conf` 与规则文件在本目录；169 个插件与 451 个镜像脚本统一存放在 `Plugins/`，与主配置隔离。插件内生效脚本引用已全部改指本仓库；`Loon.conf` 的 .lpx 引用 41 处中本仓库 35 处、外部 6 处（paperclip-cookie、paperclip-checkin、dev-loopback、WeatherKit、MT、wyy，均保留镜像副本），上游删库不影响插件本体。

## 快速导入

**参考配置文件**：[一键导入](https://www.nsloon.com/openloon/import?sub=https://raw.githubusercontent.com/pangmf/Rules/refs/heads/master/Loon/Loon.conf)，按文件内注释调整后使用。分流规则使用 [blackmatrix7 分流规则](https://github.com/blackmatrix7/ios_rule_script)，更多规则列表可自行添加。含个人订阅的配置不要公开分享。

**单个插件**：在 Loon 中添加插件地址，格式为 `https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/loon/<文件名>`（如 `.../Plugins/loon/BlockAds.lpx`）。全部插件见 [插件列表](../Plugins/README.md)。

**图标库**：恩秀图标库 [一键导入](https://www.nsloon.com/openloon/import?iconset=https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/App-Icon.json)

## GeoIP 与 ASN 数据源

`Loon.conf` 已内置以下数据源，导入后自动生效：

- GeoIP：https://raw.githubusercontent.com/Loyalsoldier/geoip/release/Country.mmdb
- ASN：https://raw.githubusercontent.com/Loyalsoldier/geoip/release/GeoLite2-ASN.mmdb

手动设置：右下角【更多】→【GEOIP】→【使用自定义数据库】，粘贴 GeoIP 链接，自动更新选【每隔 7 天更新】；ASN 同理。

感谢 Loyalsoldier 的 [geoip](https://github.com/Loyalsoldier/geoip) 项目。

## 目录结构

```
Loon/
├── Loon.conf   # 参考配置文件
├── README.md   # 本手册
└── rules/      # 规则文件
Plugins/        # 三端插件统一存放（loon/qx/egern/scripts/registry/sync，见 Plugins/README.md）
```

## 同步维护

同步命令与流程见 [Plugins/sync/README.md](../Plugins/sync/README.md)。本端注意：

- 插件镜像源自 loonlab，经 harmonizr/loon-plugins 备份（提交 `31ab593`）复制；源站只认 Loon 客户端 UA，同步脚本已内置
- 首次运行 `sync.py` 只登记上游校验基线、不覆盖本地，除非索引日期更新
- 外部插件清单 `external-plugins.json` 与 loonlab 的 `manifest.json` 分开维护；上游删除/下载失败保留本地旧文件，只报告不自动删除
- 修改插件直接编辑 `Plugins/loon/xxx.lpx`，开头 `#!name / #!desc / #!icon / #!tag / #!homepage` 为元信息

## 说明

- 本仓库仅个人自用，禁止一切网络分发；插件版权归原作者，上游站声明「禁止在境内平台公开传播、禁止用于商业或非法用途」，请自行遵守。
- 未镜像的仅：被拦截 App 自身 API、插件图标、广告远程图片/像素、注释中的出处与禁用规则。
