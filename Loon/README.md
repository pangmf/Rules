# Loon 使用手册

本目录是 pangmf/Rules 的 Loon 配置目录：配置文件 `Loon.conf` 与规则文件。161 个插件（138 个 LoonLab 镜像 + 13 个本仓库原有 + 10 个外部插件）与 428 个镜像脚本统一存放在仓库根目录 `Plugins/`（loon/qx/egern/scripts/registry/sync），与主配置隔离。插件内生效的脚本引用已全部改指向本仓库；`Loon.conf` 中除 QQMusic 外的外部插件仍引用原始源地址（本仓库保留镜像副本），上游源站删库或关站不影响插件本体使用。

## 快速导入

**参考配置文件**：[一键导入](https://www.nsloon.com/openloon/import?sub=https://raw.githubusercontent.com/pangmf/Rules/refs/heads/master/Loon/Loon.conf)，按文件内注释说明调整后使用。分流规则使用 [blackmatrix7 分流规则](https://github.com/blackmatrix7/ios_rule_script)，更多规则列表可自行添加。

**单个插件**：在 Loon 中添加插件地址，格式为

```
https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/loon/<文件名>
```

例如 `.../Plugins/loon/BlockAds.lpx`。全部插件见 [插件列表](../Plugins/README.md)。

**图标库**：恩秀图标库 [一键导入](https://www.nsloon.com/openloon/import?iconset=https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/App-Icon.json)

## GeoIP 与 ASN 数据源

配置文件 `Loon.conf` 已内置以下数据源，导入配置后自动生效：

- GeoIP：https://raw.githubusercontent.com/Loyalsoldier/geoip/release/Country.mmdb
- ASN：https://raw.githubusercontent.com/Loyalsoldier/geoip/release/GeoLite2-ASN.mmdb

如需手动设置：点击右下角【更多】→【GEOIP】→【使用自定义数据库】，粘贴上方 GeoIP 链接，自动更新策略选择【每隔 7 天更新】；ASN 数据库同理在对应设置中粘贴 ASN 链接。

感谢 Loyalsoldier 的 [geoip](https://github.com/Loyalsoldier/geoip) 项目。

## 目录结构

```
Loon/
├── Loon.conf              # Loon 参考配置文件
├── README.md              # 本手册
└── rules/                 # 规则文件

Plugins/                   # 三端插件统一存放（见 Plugins/README.md）
├── loon/                  # 161 个 .lpx 插件
├── qx/                    # 173 个 QX 重写/gallery
├── egern/                 # module 3 + widget 4
├── scripts/               # 428 个镜像脚本（shared/loon/qx）
├── registry/              # 注册表 plugins.json
└── sync/                  # 手动同步工具与清单
```

## 自给自足说明

`Loon.conf` 引用的插件已全部复制到本仓库 `Plugins/loon/`（含原外部插件 10 个），这些插件内生效的脚本与功能依赖调用已全部改写为本仓库 `Plugins/scripts/` 下的镜像文件，Egern 配置中的插件引用也已改指向本仓库。没有镜像的东西：被拦截 App 自身的 API 地址、插件图标、广告拦截用的远程图片/像素、不参与运行的普通网址（如官网、应用商店链接、注释里的原始出处与禁用规则）。

## 同步维护

插件镜像自 loonlab.103516.xyz，经 harmonizr/loon-plugins 备份（提交 `31ab593`）复制，上游索引更新于 2026-12-02。本地重新同步需要 Python 3，在仓库根目录依次执行：

```bash
python3 Plugins/sync/sync.py            # 拉取 loonlab 上游插件并比对 sha256，只写入有变化的（--force 全量 / --check 只检查）
python3 Plugins/sync/sync_external.py   # 同步 Loon.conf 引用的外部插件本体（--check 只检查）
python3 Plugins/sync/localize.py --update  # 扫描 Plugins/loon/*.lpx 的引用，镜像/更新第三方脚本与功能依赖到 Plugins/scripts/shared/
python3 Plugins/sync/rewrite.py         # 把插件链接改指本仓库（--dry 只看不改）
```

- 源站只认 Loon 客户端 UA，`sync.py` 与 `localize.py` 已内置
- 首次运行 `sync.py` 只登记上游校验基线、不覆盖本地文件，除非索引日期更新
- 外部插件清单在 `external-plugins.json`，与 loonlab 的 `manifest.json` 分开维护；上游删除或下载失败时保留本地旧文件，只报告不自动删除
- 自动同步 workflow 未启用，同步为手动执行，完成后自行提交推送
- 修改插件直接编辑 `Plugins/loon/xxx.lpx`，开头 `#!name / #!desc / #!icon / #!tag / #!homepage` 是元信息


## 插件列表

全部插件的完整列表（含三端对照与源地址）见 [Plugins/README.md](../Plugins/README.md)。

## 说明

- 本仓库仅个人自用，禁止一切网络分发；所有插件版权归各自原作者；上游站声明「禁止在境内平台公开传播、禁止用于商业或非法用途」，请自行遵守。
- 外部插件内生效的脚本与功能依赖引用已全部改写为本仓库 `Plugins/scripts/` 下的镜像文件，上游删库不影响运行；注释里的禁用规则与出处链接、插件图标仍保留原始地址。
