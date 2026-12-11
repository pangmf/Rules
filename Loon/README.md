# Loon 使用手册

本目录是 pangmf/Rules 的 Loon 配置与插件仓库：配置文件 `Loon.conf`、161 个插件（138 个 LoonLab 镜像 + 13 个本仓库原有 + 10 个外部插件）和 344 个镜像脚本/功能依赖。插件内生效的脚本引用已全部改指向本仓库；`Loon.conf` 中除 QQMusic 外的外部插件仍引用原始源地址（本仓库保留镜像副本），上游源站删库或关站不影响插件本体使用。

## 快速导入

**参考配置文件**：[一键导入](https://www.nsloon.com/openloon/import?sub=https://raw.githubusercontent.com/pangmf/Rules/refs/heads/master/Loon/Loon.conf)，按文件内注释说明调整后使用。分流规则使用 [blackmatrix7 分流规则](https://github.com/blackmatrix7/ios_rule_script)，更多规则列表可自行添加。

**单个插件**：在 Loon 中添加插件地址，格式为

```
https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/<文件名>
```

例如 `.../Plugin/BlockAds.lpx`。全部插件见下方列表，按来源分组、按 App 名称首字母排列。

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
├── Loon.conf              # Loon 参考配置文件（QQMusic 引用本仓库，其余外部插件引用原始源地址）
├── Plugin/                # 161 个 .lpx 插件（138 镜像 + 13 原有 + 10 外部）
├── Script/                # 344 个镜像的第三方脚本/功能依赖，按 域名/仓库/路径 存放
├── rules/                 # 规则文件
├── manifest.json          # loonlab 插件清单（sha256、原地址、作者、标签）
├── external-plugins.json  # 外部插件清单（源地址、版本、sha256、引用依赖）
├── scripts-mapping.json   # 上游原始 URL -> 本仓库路径 的映射表
├── plugins.all.json       # 源站全量索引
├── plugins.json           # 源站默认（展示）索引
├── index.md               # 纯表格索引
├── sync.py                # 从 loonlab 上游站同步插件本体
├── sync_external.py       # 同步 Loon.conf 引用的外部插件本体
├── localize.py            # 扫描插件引用并下载第三方脚本
└── rewrite.py             # 把插件里的第三方地址改写为本仓库 raw
```

## 自给自足说明

`Loon.conf` 引用的插件已全部复制到本仓库 `Plugin/`（含原外部插件 10 个），这些插件内生效的脚本与功能依赖调用已全部改写为本仓库 `Script/` 下的镜像文件，Egern 配置中的插件引用也已改指向本仓库。没有镜像的东西：被拦截 App 自身的 API 地址、插件图标、广告拦截用的远程图片/像素、不参与运行的普通网址（如官网、应用商店链接、注释里的原始出处与禁用规则）。

## 同步维护

插件镜像自 loonlab.103516.xyz，经 harmonizr/loon-plugins 备份（提交 `31ab593`）复制，上游索引更新于 2026-12-02。本地重新同步需要 Python 3，在仓库根目录依次执行：

```bash
python3 Loon/sync.py            # 拉取 loonlab 上游插件并比对 sha256，只写入有变化的（--force 全量 / --check 只检查）
python3 Loon/sync_external.py   # 同步 Loon.conf 引用的外部插件本体（--check 只检查）
python3 Loon/localize.py --update  # 扫描 Plugin/*.lpx 的引用，镜像/更新第三方脚本与功能依赖到 Script/
python3 Loon/rewrite.py         # 把插件链接改指本仓库（--dry 只看不改）
```

- 源站只认 Loon 客户端 UA，`sync.py` 与 `localize.py` 已内置
- 首次运行 `sync.py` 只登记上游校验基线、不覆盖本地文件，除非索引日期更新
- 外部插件清单在 `external-plugins.json`，与 loonlab 的 `manifest.json` 分开维护；上游删除或下载失败时保留本地旧文件，只报告不自动删除
- 自动同步 workflow 未启用，同步为手动执行，完成后自行提交推送
- 修改插件直接编辑 `Plugin/xxx.lpx`，开头 `#!name / #!desc / #!icon / #!tag / #!homepage` 是元信息

## 全部插件（161 个）

下表按来源分组完整列出 `Plugin/` 目录中的全部 161 个插件（138 个 LoonLab 镜像 + 13 个本仓库原有 + 10 个外部插件），已按 App 名称首字母顺序排列（中文按拼音），点击插件名打开文件；导入 Loon 时把地址换成 `https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/<文件名>`。

“源插件地址”列为插件的原始来源地址，2026-12-11 核查：LoonLab 源站（loon.103516.xyz / loonlab.103516.xyz）普通请求与 Loon UA 均空响应，标注为源站无法访问；kelee.one 与 ddgksf2013.top 的个别插件普通浏览器不可达、Loon UA 可访问，已在对应行注明；本仓库原有且无外部源的直接说明。

### LoonLab 镜像（138 个）

| 插件 | 文件 | 标签 | 作者 | 字节 | 上游更新时间 | 源插件地址 | 说明 |
|---|---|---|---|---|---|---|---|
| [1.1.1.1 with WARP](Plugin/1.1.1.1.lpx) | `1.1.1.1.lpx` | 功能增强 | VirgilClyne, I-am-R-E | `2588` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/1.1.1.1.lpx](https://loon.103516.xyz/Plugin/1.1.1.1.lpx)（源站无法访问，2026-12-11 核查） | WARP检测面板与节点提取，点击下方主页链接前往配置1.1.1.1的BoxJs配置。 |
| [123云盘](Plugin/123Pan.lpx) | `123Pan.lpx` | 去广告, 功能增强 | 可莉🅥, ddgksf2013 | `1541` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/123Pan.lpx](https://loon.103516.xyz/Plugin/123Pan.lpx)（源站无法访问，2026-12-11 核查） | 过滤123云盘应用端及网页端广告，解除网页端流量1G下载限制（请单文件下载，不要文件夹或多文件下载）。 |
| [爱回收](Plugin/AiHuiShou.lpx) | `AiHuiShou.lpx` | 去广告 | ddgksf2013 | `6825` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/AiHuiShou.lpx](https://loon.103516.xyz/Plugin/AiHuiShou.lpx)（源站无法访问，2026-12-11 核查） | 过滤爱回收广告 |
| [爱奇艺](Plugin/IQIYI.lpx) | `IQIYI.lpx` | 去广告 | RuCu6, 可莉🅥 | `10231` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/IQIYI.lpx](https://loon.103516.xyz/Plugin/IQIYI.lpx)（源站无法访问，2026-12-11 核查） | 悦享品质 [悦享广告] |
| [爱奇艺体育](Plugin/IQIYI_Ssports.lpx) | `IQIYI_Ssports.lpx` | 去广告 | mist-whisper | `1169` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/IQIYI_Ssports.lpx](https://loon.103516.xyz/Plugin/IQIYI_Ssports.lpx)（源站无法访问，2026-12-11 核查） | 过滤爱奇艺体育广告 |
| [阿基米德](Plugin/ArchimedesFM.lpx) | `ArchimedesFM.lpx` | 去广告 | mist-whisper | `2385` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/ArchimedesFM.lpx](https://loon.103516.xyz/Plugin/ArchimedesFM.lpx)（源站无法访问，2026-12-11 核查） | 过滤阿基米德广告 |
| [阿里云盘](Plugin/Alipan.lpx) | `Alipan.lpx` | 去广告 | RuCu6, 可莉🅥 | `2290` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Alipan.lpx](https://loon.103516.xyz/Plugin/Alipan.lpx)（源站无法访问，2026-12-11 核查） | 过滤阿里云盘广告 |
| [AppleOS Monitor](Plugin/AppleOSMonitor.lpx) | `AppleOSMonitor.lpx` | 功能增强, 定时任务 | sooyaaabo | `2547` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/AppleOSMonitor.lpx](https://loon.103516.xyz/Plugin/AppleOSMonitor.lpx)（源站无法访问，2026-12-11 核查） | 定时监控Apple系统的版本更新。\n可自定义选择需要监控的设备系统。\n可输入多个OS版本，不填则默认所有OS版本，以逗号分隔。\n可选择版本类型，默认为all即所有版本。\n可填入Bark Group分组名称，默认为空值，无分组。\n可… |
| [AppRaven](Plugin/AppRaven.lpx) | `AppRaven.lpx` | 解锁会员 | Yu9191 | `755` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/AppRaven.lpx](https://loon.103516.xyz/Plugin/AppRaven.lpx)（源站无法访问，2026-12-11 核查） | AppRaven解锁会员 |
| [AppStore Monitor](Plugin/AppStoreMonitor.lpx) | `AppStoreMonitor.lpx` | 功能增强, 定时任务 | sooyaaabo | `1930` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/AppStoreMonitor.lpx](https://loon.103516.xyz/Plugin/AppStoreMonitor.lpx)（源站无法访问，2026-12-11 核查） | 定时监控App Store内App的更新状态。\n可输入多个AppID，可自定义查询区域顺序（不填则为默认顺序），均以逗号分隔。\n可填入Bark Key使用Bark推送通知，若不填则默认使用Loon推送通知。\n可填入Bark Group… |
| [百度地图](Plugin/BaiduMap.lpx) | `BaiduMap.lpx` | 去广告 | ddgksf2013 | `2000` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/BaiduMap.lpx](https://loon.103516.xyz/Plugin/BaiduMap.lpx)（源站无法访问，2026-12-11 核查） | 过滤百度地图广告 |
| [百度贴吧](Plugin/BaiduTieba.lpx) | `BaiduTieba.lpx` | 去广告 | app2smile, 可莉🅥 | `5514` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/BaiduTieba.lpx](https://loon.103516.xyz/Plugin/BaiduTieba.lpx)（源站无法访问，2026-12-11 核查） | 过滤百度贴吧广告 |
| [百度网盘](Plugin/BaiduNetDisk.lpx) | `BaiduNetDisk.lpx` | 去广告, 解锁会员 | 可莉🅥, ddgksf2013, chxm1023 | `4720` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/BaiduNetDisk.lpx](https://loon.103516.xyz/Plugin/BaiduNetDisk.lpx)（源站无法访问，2026-12-11 核查） | 过滤百度网盘广告，解锁部分SVIP功能。 |
| [百度文库](Plugin/BaiduWenku.lpx) | `BaiduWenku.lpx` | 去广告 | 可莉🅥 | `2112` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/BaiduWenku.lpx](https://loon.103516.xyz/Plugin/BaiduWenku.lpx)（源站无法访问，2026-12-11 核查） | 过滤百度文库广告 |
| [本机开发服务回环](Plugin/Loopback.lpx) | `Loopback.lpx` | 开发工具 | sooyaaabo | `947` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Loopback.lpx](https://loon.103516.xyz/Plugin/Loopback.lpx)（源站无法访问，2026-12-11 核查） | 将发往目标IP的流量导入TUN并重定向回本机，用于本地开发调试。目标服务需已在本机监听。 |
| [哔哩哔哩](Plugin/Bilibili.lpx) | `Bilibili.lpx` | 去广告 | RuCu6, kokoryh, 可莉🅥 | `9590` | 2026-12-02 00:00 | [loon.103516.xyz/Plugin/Bilibili.lpx](https://loon.103516.xyz/Plugin/Bilibili.lpx)（源站无法访问，2026-12-11 核查） | 过滤哔哩哔哩广告 |
| [哔哩哔哩VIP](Plugin/Bilibili_VIP.lpx) | `Bilibili_VIP.lpx` | 去广告 | ddgksf2013 | `1167` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Bilibili_VIP.lpx](https://loon.103516.xyz/Plugin/Bilibili_VIP.lpx)（源站无法访问，2026-12-11 核查） | 哔哩哔哩大会员 |
| [波点音乐](Plugin/BodianMusic.lpx) | `BodianMusic.lpx` | 去广告, 解锁会员 | 可莉🅥, ZenmoFeiShi, mist-whisper, GieGie777 | `6719` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/BodianMusic.lpx](https://loon.103516.xyz/Plugin/BodianMusic.lpx)（源站无法访问，2026-12-11 核查） | 过滤波点音乐广告，解锁会员功能。\n使用前请在BoxJS中添加订阅https://raw.githubusercontent.com/Yuheng0101/X/main/Tasks/boxjs.json并同意相关免责声明，或添加持久化数据「… |
| [BoxJs](Plugin/BoxJs.lpx) | `BoxJs.lpx` | 功能增强 | chavyleung | `938` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/BoxJs.lpx](https://loon.103516.xyz/Plugin/BoxJs.lpx)（源站无法访问，2026-12-11 核查） | Data manager，使用前请在本插件的详情页面为[PROXY]项分配代理策略。 |
| [菜鸟](Plugin/CaiNiao.lpx) | `CaiNiao.lpx` | 去广告 | githubdulong | `2277` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/CaiNiao.lpx](https://loon.103516.xyz/Plugin/CaiNiao.lpx)（源站无法访问，2026-12-11 核查） | 过滤菜鸟广告 |
| [财新](Plugin/CaiXin.lpx) | `CaiXin.lpx` | 去广告 | ZenmoFeiShi | `1832` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/CaiXin.lpx](https://loon.103516.xyz/Plugin/CaiXin.lpx)（源站无法访问，2026-12-11 核查） | 过滤财新广告 |
| [彩云天气Pro](Plugin/ColorfulCloudsWeatherPro.lpx) | `ColorfulCloudsWeatherPro.lpx` | 去广告, 解锁会员 | RuCu6, 可莉🅥 | `2373` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/ColorfulCloudsWeatherPro.lpx](https://loon.103516.xyz/Plugin/ColorfulCloudsWeatherPro.lpx)（源站无法访问，2026-12-11 核查） | 过滤彩云天气广告，解锁SVIP功能。\nApp版本低于7.20.2。 |
| [超格教育](Plugin/ChaoGeJiaoYu.lpx) | `ChaoGeJiaoYu.lpx` | 去广告 | sooyaaabo | `1895` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/ChaoGeJiaoYu.lpx](https://loon.103516.xyz/Plugin/ChaoGeJiaoYu.lpx)（源站无法访问，2026-12-11 核查） | 过滤超格教育广告 |
| [车来了](Plugin/CheLaiLe.lpx) | `CheLaiLe.lpx` | 去广告 | CaoXiaoMann | `1756` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/CheLaiLe.lpx](https://loon.103516.xyz/Plugin/CheLaiLe.lpx)（源站无法访问，2026-12-11 核查） | 过滤车来了广告 |
| [CMS Adblocker](Plugin/CMS_Adblock.lpx) | `CMS_Adblock.lpx` | 去广告 | Yswag | `6616` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/CMS_Adblock.lpx](https://loon.103516.xyz/Plugin/CMS_Adblock.lpx)（源站无法访问，2026-12-11 核查） | 过滤CMS资源插入式广告 |
| [Cookie & Task](Plugin/CookieTask.lpx) | `CookieTask.lpx` | 定时任务 | FoKit, GoodHolidays, ClydeTime, MaYIHEI, sooyaaabo | `7169` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/CookieTask.lpx](https://loon.103516.xyz/Plugin/CookieTask.lpx)（源站无法访问，2026-12-11 核查） | 定时每日签到任务，按需开启相应功能即可。 |
| [大麦](Plugin/DaMai.lpx) | `DaMai.lpx` | 去广告 | 可莉🅥 | `1458` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/DaMai.lpx](https://loon.103516.xyz/Plugin/DaMai.lpx)（源站无法访问，2026-12-11 核查） | 过滤大麦广告 |
| [得物](Plugin/DeWu.lpx) | `DeWu.lpx` | 去广告 | 可莉🅥 | `2478` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/DeWu.lpx](https://loon.103516.xyz/Plugin/DeWu.lpx)（源站无法访问，2026-12-11 核查） | 过滤得物广告 |
| [滴滴](Plugin/DiDi.lpx) | `DiDi.lpx` | 去广告 | sooyaaabo, ishowshu, ZenmoFeiShi, 可莉🅥 | `18188` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/DiDi.lpx](https://loon.103516.xyz/Plugin/DiDi.lpx)（源站无法访问，2026-12-11 核查） | 过滤滴滴广告 |
| [叮咚买菜](Plugin/DingDongMaiCai.lpx) | `DingDongMaiCai.lpx` | 去广告 | mist-whisper, zirawell, 可莉🅥 | `5061` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/DingDongMaiCai.lpx](https://loon.103516.xyz/Plugin/DingDongMaiCai.lpx)（源站无法访问，2026-12-11 核查） | 过滤叮咚买菜广告 |
| [DNS防污染](Plugin/Anti-DNS-Leaks.lpx) | `Anti-DNS-Leaks.lpx` | 功能增强 | sooyaaabo | `1771` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Anti-DNS-Leaks.lpx](https://loon.103516.xyz/Plugin/Anti-DNS-Leaks.lpx)（源站无法访问，2026-12-11 核查） | 指定可靠DNS解析，防止被污染或劫持 |
| [豆瓣](Plugin/DouBan.lpx) | `DouBan.lpx` | 去广告 | ishowshu, fmz200 | `974` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/DouBan.lpx](https://loon.103516.xyz/Plugin/DouBan.lpx)（源站无法访问，2026-12-11 核查） | 过滤豆瓣广告，仅去除开屏广告 |
| [帆书](Plugin/FanShu.lpx) | `FanShu.lpx` | 去广告 | Yuheng0101 | `4612` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/FanShu.lpx](https://loon.103516.xyz/Plugin/FanShu.lpx)（源站无法访问，2026-12-11 核查） | 过滤帆书（樊登读书）广告 |
| [飞猪旅行](Plugin/TaobaoTravel.lpx) | `TaobaoTravel.lpx` | 去广告 | 可莉🅥 | `1358` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/TaobaoTravel.lpx](https://loon.103516.xyz/Plugin/TaobaoTravel.lpx)（源站无法访问，2026-12-11 核查） | 过滤飞猪旅行广告 |
| [粉笔](Plugin/FenBi.lpx) | `FenBi.lpx` | 去广告 | 可莉🅥, sooyaaabo | `3313` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/FenBi.lpx](https://loon.103516.xyz/Plugin/FenBi.lpx)（源站无法访问，2026-12-11 核查） | 过滤粉笔广告 |
| [Forward](Plugin/Forward.lpx) | `Forward.lpx` | 解锁会员 | Yu9191 | `803` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Forward.lpx](https://loon.103516.xyz/Plugin/Forward.lpx)（源站无法访问，2026-12-11 核查） | 解锁Forward Pro，适用于1.3.13及以下版本。 |
| [高德地图](Plugin/Amap.lpx) | `Amap.lpx` | 去广告 | RuCu6, kokoryh, ishowshu, 可莉🅥 | `15102` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Amap.lpx](https://loon.103516.xyz/Plugin/Amap.lpx)（源站无法访问，2026-12-11 核查） | 过滤高德地图广告 |
| [GitHub](Plugin/GitHub.lpx) | `GitHub.lpx` | 功能增强 | Yuheng0101, sooyaaabo | `1316` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/GitHub.lpx](https://loon.103516.xyz/Plugin/GitHub.lpx)（源站无法访问，2026-12-11 核查） | 解决GitHub 429请求频繁问题 |
| [GLaDOS](Plugin/GLaDOS.lpx) | `GLaDOS.lpx` | 定时任务 | curtinp118 | `1771` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/GLaDOS.lpx](https://loon.103516.xyz/Plugin/GLaDOS.lpx)（源站无法访问，2026-12-11 核查） | GLaDOS每日签到。访问网页登录账号，进入账户页面后，手动刷新一次网页自动获取保存Cookie。Cookie存在有效期，失效后需重新获取。 |
| [Google](Plugin/Google.lpx) | `Google.lpx` | 功能增强 | sooyaaabo | `944` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Google.lpx](https://loon.103516.xyz/Plugin/Google.lpx)（源站无法访问，2026-12-11 核查） | 将Google搜索重定向至.com域名，如遇频繁跳转请禁用本插件。 |
| [广告拦截合集](Plugin/BlockAds.lpx) | `BlockAds.lpx` | 去广告 | fmz200, zirawell | `174360` | 2026-11-16 23:00 | [loon.103516.xyz/Plugin/BlockAds.lpx](https://loon.103516.xyz/Plugin/BlockAds.lpx)（源站无法访问，2026-12-11 核查） | 针对部分APP和小程序广告进行拦截，某些APP要清除缓存或者重新安装拦截广告才会生效！ |
| [航旅纵横](Plugin/Umetrip.lpx) | `Umetrip.lpx` | 去广告 | ddgksf2013 | `1708` | 2026-11-05 23:00 | [loon.103516.xyz/Plugin/Umetrip.lpx](https://loon.103516.xyz/Plugin/Umetrip.lpx)（源站无法访问，2026-12-11 核查） | 过滤航旅纵横广告 |
| [和风天气](Plugin/QWeather.lpx) | `QWeather.lpx` | 去广告 | ddgksf2013 | `659` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/QWeather.lpx](https://loon.103516.xyz/Plugin/QWeather.lpx)（源站无法访问，2026-12-11 核查） | 过滤和风天气广告 |
| [盒马](Plugin/Freshippo.lpx) | `Freshippo.lpx` | 去广告 | 可莉🅥 | `3227` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Freshippo.lpx](https://loon.103516.xyz/Plugin/Freshippo.lpx)（源站无法访问，2026-12-11 核查） | 过滤盒马广告 |
| [虎扑](Plugin/HUPU.lpx) | `HUPU.lpx` | 去广告 | ishowshu | `3369` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/HUPU.lpx](https://loon.103516.xyz/Plugin/HUPU.lpx)（源站无法访问，2026-12-11 核查） | 过滤虎扑广告 |
| [IPA Manager](Plugin/IPAManager.lpx) | `IPAManager.lpx` | 功能增强 | githubdulong | `1113` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/IPAManager.lpx](https://loon.103516.xyz/Plugin/IPAManager.lpx)（源站无法访问，2026-12-11 核查） | 下载IPA文件实现降级应用安装、已购下架应用安装。\n本插件依赖Scripting App且需解锁Pro权限。 |
| [IPPure](Plugin/IPPure.lpx) | `IPPure.lpx` | 功能增强 | sooyaaabo | `576` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/IPPure.lpx](https://loon.103516.xyz/Plugin/IPPure.lpx)（源站无法访问，2026-12-11 核查） | 通过IPPure接口检测IP质量。 |
| [iRingo:WeatherKit](Plugin/iRingo_WeatherKit.lpx) | `iRingo_WeatherKit.lpx` | 功能增强 | VirgilClyne, WordlessEcho, 001ProMax | `6366` | 2026-11-16 18:00 | [loon.103516.xyz/Plugin/iRingo_WeatherKit.lpx](https://loon.103516.xyz/Plugin/iRingo_WeatherKit.lpx)（源站无法访问，2026-12-11 核查） | 1.解锁全部天气功能；2.替换空气质量数据；3.添加下一小时降水数据；4.添加天气数据。\n仅支持iOS 18 & macOS 15 & watchOS 11及以上版本。 |
| [iTunes](Plugin/iTunes.lpx) | `iTunes.lpx` | 解锁会员 | chxm1023, ddgksf2013, Guding88 | `2175` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/iTunes.lpx](https://loon.103516.xyz/Plugin/iTunes.lpx)（源站无法访问，2026-12-11 核查） | iTunes系列解锁合集，在设置中选择需要使用的原作者脚本以使用此插件。 |
| [iTunes](Plugin/iTunes_baby.lpx) | `iTunes_baby.lpx` | 解锁会员 | ios151 | `1463` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/iTunes_baby.lpx](https://loon.103516.xyz/Plugin/iTunes_baby.lpx)（源站无法访问，2026-12-11 核查） | 自动查询App内购产品，并解锁最高价套餐的订阅凭证；可在插件设置中关闭。 |
| [IT之家](Plugin/IThome.lpx) | `IThome.lpx` | 去广告 | 可莉🅥 | `1350` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/IThome.lpx](https://loon.103516.xyz/Plugin/IThome.lpx)（源站无法访问，2026-12-11 核查） | 过滤IT之家广告，自定义移除置顶和轮播图，自定义移除项需在插件配置。 |
| [节点检测工具 𝕂](Plugin/NodeTools.lpx) | `NodeTools.lpx` | 功能增强 | KOP-XIAO, xream, Keywos, dcpengx, 可莉🅥 | `1896` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/NodeTools.lpx](https://loon.103516.xyz/Plugin/NodeTools.lpx)（源站无法访问，2026-12-11 核查） | 节点网速测试、节点解锁状况、节点风险查询、节点入口落地查询 |
| [京东](Plugin/JingDong.lpx) | `JingDong.lpx` | 去广告, 功能增强 | RuCu6, Maasea, MuTu, 苍井灰灰, mw418, 可莉🅥 | `5841` | 2026-11-22 21:00 | [loon.103516.xyz/Plugin/JingDong.lpx](https://loon.103516.xyz/Plugin/JingDong.lpx)（源站无法访问，2026-12-11 核查） | 1.过滤京东广告；2.历史比价信息，任选其一即可。（首次使用请先打开【慢慢买App-我的】，提示【获取ck成功🎉】即可正常比价。）\n此插件仅支持京东标准模式。 |
| [京东外卖](Plugin/JingdongWaimai.lpx) | `JingdongWaimai.lpx` | 去广告 | 可莉🅥 | `2112` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/JingdongWaimai.lpx](https://loon.103516.xyz/Plugin/JingdongWaimai.lpx)（源站无法访问，2026-12-11 核查） | 过滤京东外卖广告 |
| [金山文档](Plugin/KDocs.lpx) | `KDocs.lpx` | 去广告 | 可莉🅥 | `1066` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/KDocs.lpx](https://loon.103516.xyz/Plugin/KDocs.lpx)（源站无法访问，2026-12-11 核查） | 过滤金山文档广告 |
| [九号出行](Plugin/Ninebot.lpx) | `Ninebot.lpx` | 功能增强 | sooyaaabo | `1530` | 2026-11-20 00:00 | [loon.103516.xyz/Plugin/Ninebot.lpx](https://loon.103516.xyz/Plugin/Ninebot.lpx)（源站无法访问，2026-12-11 核查） | 九号出行每日签到。首次使用需进入「我的-签到中心」，手动签到一次以获取凭证。获取成功后，可关闭获取凭证脚本。 |
| [看理想](Plugin/Vistopia.lpx) | `Vistopia.lpx` | 去广告, 解锁会员 | ios151, Aioneas | `3865` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Vistopia.lpx](https://loon.103516.xyz/Plugin/Vistopia.lpx)（源站无法访问，2026-12-11 核查） | 过滤看理想部分广告，解锁会员广告及无限畅听，暂不支持数字图书馆。\n视频解析：进入视频课程详情页，点击右上角分享并复制链接，在浏览器中打开，进入播放面板后点击任意一集即可自动解析。 |
| [Keep](Plugin/Keep.lpx) | `Keep.lpx` | 去广告 | 可莉🅥, ZenmoFeiShi, ishowshu | `5465` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Keep.lpx](https://loon.103516.xyz/Plugin/Keep.lpx)（源站无法访问，2026-12-11 核查） | 过滤Keep广告 |
| [快手](Plugin/Kwai.lpx) | `Kwai.lpx` | 去广告 | 可莉🅥 | `3108` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Kwai.lpx](https://loon.103516.xyz/Plugin/Kwai.lpx)（源站无法访问，2026-12-11 核查） | 过滤快手广告 |
| [夸克](Plugin/QuarkBrowser.lpx) | `QuarkBrowser.lpx` | 去广告 | 可莉🅥 | `28786` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/QuarkBrowser.lpx](https://loon.103516.xyz/Plugin/QuarkBrowser.lpx)（源站无法访问，2026-12-11 核查） | 过滤夸克广告 |
| [夸克扫描王](Plugin/QuarkScanKing.lpx) | `QuarkScanKing.lpx` | 去广告 | 可莉🅥 | `6101` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/QuarkScanKing.lpx](https://loon.103516.xyz/Plugin/QuarkScanKing.lpx)（源站无法访问，2026-12-11 核查） | 过滤夸克扫描王广告 |
| [酷安](Plugin/CoolApk.lpx) | `CoolApk.lpx` | 去广告 | RuCu6, ZenmoFeiShi, VenenoSix24, 可莉🅥 | `3830` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/CoolApk.lpx](https://loon.103516.xyz/Plugin/CoolApk.lpx)（源站无法访问，2026-12-11 核查） | 过滤酷安广告 |
| [酷我音乐](Plugin/KuwoMusic.lpx) | `KuwoMusic.lpx` | 去广告, 解锁会员 | 可莉🅥, Yuheng0101 | `5758` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/KuwoMusic.lpx](https://loon.103516.xyz/Plugin/KuwoMusic.lpx)（源站无法访问，2026-12-11 核查） | 过滤酷我音乐广告，解锁会员功能。\n使用前请在BoxJS中添加订阅https://raw.githubusercontent.com/Yuheng0101/X/main/Tasks/boxjs.json并同意相关免责声明，或添加持久化数据「… |
| [Listenify](Plugin/Listenify.lpx) | `Listenify.lpx` | 功能增强 | Yswag | `787` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Listenify.lpx](https://loon.103516.xyz/Plugin/Listenify.lpx)（源站无法访问，2026-12-11 核查） | 从网易云音乐获取歌词与艺人封面 |
| [流媒体解锁测试](Plugin/StreamingMedia.lpx) | `StreamingMedia.lpx` | 功能增强 | huskydsb | `8246` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/StreamingMedia.lpx](https://loon.103516.xyz/Plugin/StreamingMedia.lpx)（源站无法访问，2026-12-11 核查） | 设置不同流媒体规则所经策略组，访问服务检测网页（https://streaming.test），点击所需要测试的流媒体卡片，等待测试结果即可。 |
| [Loon Gallery](Plugin/LoonGallery.lpx) | `LoonGallery.lpx` | 功能增强 | Peng-YM | `903` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/LoonGallery.lpx](https://loon.103516.xyz/Plugin/LoonGallery.lpx)（源站无法访问，2026-12-11 核查） | Loon插件仓库，一键安装。使用前请在本插件的详情页面为[PROXY]项分配代理策略。 |
| [马蜂窝](Plugin/MaFengWo.lpx) | `MaFengWo.lpx` | 去广告 | 可莉🅥 | `1110` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/MaFengWo.lpx](https://loon.103516.xyz/Plugin/MaFengWo.lpx)（源站无法访问，2026-12-11 核查） | 过滤马蜂窝广告 |
| [埋堆堆](Plugin/MaiDuiDui.lpx) | `MaiDuiDui.lpx` | 去广告 | ddgksf2013 | `1783` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/MaiDuiDui.lpx](https://loon.103516.xyz/Plugin/MaiDuiDui.lpx)（源站无法访问，2026-12-11 核查） | 过滤埋堆堆广告 |
| [芒果TV](Plugin/MangoTV.lpx) | `MangoTV.lpx` | 去广告, 解锁会员 | RuCu6, WeiGiegie, 可莉🅥 | `5839` | 2026-12-02 21:00 | [loon.103516.xyz/Plugin/MangoTV.lpx](https://loon.103516.xyz/Plugin/MangoTV.lpx)（源站无法访问，2026-12-11 核查） | 天生青春 [天生广告] |
| [美团](Plugin/MeiTuan.lpx) | `MeiTuan.lpx` | 去广告 | ZenmoFeiShi | `5647` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/MeiTuan.lpx](https://loon.103516.xyz/Plugin/MeiTuan.lpx)（源站无法访问，2026-12-11 核查） | 过滤美团广告，需卸载重装。 |
| [美柚](Plugin/MeetYou.lpx) | `MeetYou.lpx` | 去广告 | ddgksf2013, 可莉🅥 | `1679` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/MeetYou.lpx](https://loon.103516.xyz/Plugin/MeetYou.lpx)（源站无法访问，2026-12-11 核查） | 过滤美柚广告 |
| [咪咕视频](Plugin/MiguVideo.lpx) | `MiguVideo.lpx` | 去广告, 解锁会员 | ddgksf2013 | `2413` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/MiguVideo.lpx](https://loon.103516.xyz/Plugin/MiguVideo.lpx)（源站无法访问，2026-12-11 核查） | 过滤咪咕视频广告 |
| [米游社](Plugin/miHoYoBBS.lpx) | `miHoYoBBS.lpx` | 去广告 | 可莉🅥 | `1809` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/miHoYoBBS.lpx](https://loon.103516.xyz/Plugin/miHoYoBBS.lpx)（源站无法访问，2026-12-11 核查） | 过滤米游社广告 |
| [墨鱼去开屏2.0](Plugin/StartUpAds.lpx) | `StartUpAds.lpx` | 去广告 | ddgksf2013 | `81816` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/StartUpAds.lpx](https://loon.103516.xyz/Plugin/StartUpAds.lpx)（源站无法访问，2026-12-11 核查） | 去除开屏广告，部分APP要清除缓存或者重新安装拦截广告才会生效! |
| [MyBlockAds](Plugin/MyBlockAds.lpx) | `MyBlockAds.lpx` | 去广告 | RuCu6 | `27444` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/MyBlockAds.lpx](https://loon.103516.xyz/Plugin/MyBlockAds.lpx)（源站无法访问，2026-12-11 核查） | Walalala自用去广告合集 |
| [NodeSeek & DeepFlood](Plugin/NodeSeek.lpx) | `NodeSeek.lpx` | 定时任务 | sooyaaabo | `2760` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/NodeSeek.lpx](https://loon.103516.xyz/Plugin/NodeSeek.lpx)（源站无法访问，2026-12-11 核查） | NodeSeek、DeepFlood每日签到。\n登录账号进入个人页面以获取Cookie，成功后关闭Cookie脚本。\n支持设置签到鸡腿奖励模式，默认为固定5个鸡腿。 |
| [PandaTV](Plugin/PandaTV.lpx) | `PandaTV.lpx` | 功能增强 | sooyaaabo | `806` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/PandaTV.lpx](https://loon.103516.xyz/Plugin/PandaTV.lpx)（源站无法访问，2026-12-11 核查） | 绕过PandaTV直播源防盗检测，恢复正常播放。 |
| [拼多多](Plugin/PinDuoDuo.lpx) | `PinDuoDuo.lpx` | 去广告 | sooyaaabo, ZenmoFeiShi, RuCu6, ishowshu, 可莉🅥 | `8571` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/PinDuoDuo.lpx](https://loon.103516.xyz/Plugin/PinDuoDuo.lpx)（源站无法访问，2026-12-11 核查） | 过滤拼多多广告 |
| [汽水音乐](Plugin/SodaMusic.lpx) | `SodaMusic.lpx` | 去广告 | 可莉🅥 | `4392` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/SodaMusic.lpx](https://loon.103516.xyz/Plugin/SodaMusic.lpx)（源站无法访问，2026-12-11 核查） | 过滤汽水音乐广告 |
| [QQ](Plugin/QQ.lpx) | `QQ.lpx` | 功能增强 | 可莉🅥 | `2028` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/QQ.lpx](https://loon.103516.xyz/Plugin/QQ.lpx)（源站无法访问，2026-12-11 核查） | QQ链接解锁，解除QQ内访问非白名单之外的地址提示停止访问该页面的限制，并移除跟踪参数。使用前需要清除QQ的缓存数据。 |
| [QQ音乐](Plugin/QQMusic.lpx) | `QQMusic.lpx` | 去广告 | 可莉🅥 | `925` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/QQMusic.lpx](https://loon.103516.xyz/Plugin/QQMusic.lpx)（源站无法访问，2026-12-11 核查） | 过滤QQ音乐广告 |
| [Reddit](Plugin/Reddit.lpx) | `Reddit.lpx` | 去广告 | xream, 可莉🅥 | `839` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Reddit.lpx](https://loon.103516.xyz/Plugin/Reddit.lpx)（源站无法访问，2026-12-11 核查） | 过滤应用内推广，阻止NSFW提示。 |
| [Redirect](Plugin/Redirect.lpx) | `Redirect.lpx` | 功能增强 | blackmatrix7 | `9980` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Redirect.lpx](https://loon.103516.xyz/Plugin/Redirect.lpx)（源站无法访问，2026-12-11 核查） | 针对部分网站进行重定向 |
| [RevenueCat](Plugin/RevenueCat.lpx) | `RevenueCat.lpx` | 解锁会员 | chxm1023, ddgksf2013, Guding88 | `3562` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/RevenueCat.lpx](https://loon.103516.xyz/Plugin/RevenueCat.lpx)（源站无法访问，2026-12-11 核查） | RevenueCat系列解锁合集，在设置中选择需要使用的原作者脚本以使用此插件。 |
| [RevenueCat](Plugin/RevenueCat_baby.lpx) | `RevenueCat_baby.lpx` | 解锁会员 | ios151 | `1721` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/RevenueCat_baby.lpx](https://loon.103516.xyz/Plugin/RevenueCat_baby.lpx)（源站无法访问，2026-12-11 核查） | 支持解锁RevenueCat、Superwall和Adapty（Adapty需卸载重装后生效）。\n遇到解锁后报错或闪退的 App，可在插件设置中填入名称跳过；默认「-」表示全部 App 解锁。 |
| [瑞幸咖啡](Plugin/LuckinCoffee.lpx) | `LuckinCoffee.lpx` | 去广告 | Sliverkiss, 可莉🅥 | `1641` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/LuckinCoffee.lpx](https://loon.103516.xyz/Plugin/LuckinCoffee.lpx)（源站无法访问，2026-12-11 核查） | 过滤瑞幸咖啡广告 |
| [Script Hub](Plugin/Script-Hub.lpx) | `Script-Hub.lpx` | 功能增强 | xream, Keywos, CKYB, 小白脸 | `2509` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Script-Hub.lpx](https://loon.103516.xyz/Plugin/Script-Hub.lpx)（源站无法访问，2026-12-11 核查） | 重写 & 规则集转换，使用前请在本插件的详情页面为[PROXY]项分配代理策略。 |
| [什么值得买](Plugin/smzdm.lpx) | `smzdm.lpx` | 去广告 | ZenmoFeiShi, 可莉🅥 | `8778` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/smzdm.lpx](https://loon.103516.xyz/Plugin/smzdm.lpx)（源站无法访问，2026-12-11 核查） | 过滤什么值得买广告 |
| [顺丰速运](Plugin/SF-Express.lpx) | `SF-Express.lpx` | 去广告 | 可莉🅥 | `27582` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/SF-Express.lpx](https://loon.103516.xyz/Plugin/SF-Express.lpx)（源站无法访问，2026-12-11 核查） | 过滤顺丰速运广告 |
| [Skip Proxy and Real-IP Lists](Plugin/SkipProxy.lpx) | `SkipProxy.lpx` | 功能增强 | mieqq | `1561` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/SkipProxy.lpx](https://loon.103516.xyz/Plugin/SkipProxy.lpx)（源站无法访问，2026-12-11 核查） | 跳过部分应用的代理检测 |
| [Soul](Plugin/Soul.lpx) | `Soul.lpx` | 去广告 | ZenmoFeiShi, ishowshu, RuCu6, 可莉🅥 | `11080` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Soul.lpx](https://loon.103516.xyz/Plugin/Soul.lpx)（源站无法访问，2026-12-11 核查） | Soul全面净化 |
| [SourceCode](Plugin/SourceCode.lpx) | `SourceCode.lpx` | 功能增强 | sooyaaabo | `8090` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/SourceCode.lpx](https://loon.103516.xyz/Plugin/SourceCode.lpx)（源站无法访问，2026-12-11 核查） | 支持浏览器内查看非公开插件源码，支持将插件转换为其他代理客户端所支持的格式。 |
| [Spotify](Plugin/Spotify.lpx) | `Spotify.lpx` | 去广告 | 001ProMax, 可莉🅥 | `1885` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Spotify.lpx](https://loon.103516.xyz/Plugin/Spotify.lpx)（源站无法访问，2026-12-11 核查） | 过滤Spotify广告，修改插件自定义配置项需要重新登陆方可生效。适用于9.1.14及以下版本。 |
| [Spotify](Plugin/Spotify_CN.lpx) | `Spotify_CN.lpx` | 去广告, 会员解锁 | devchristian1337 | `4540` | 2026-11-10 23:00 | [loon.103516.xyz/Plugin/Spotify_CN.lpx](https://loon.103516.xyz/Plugin/Spotify_CN.lpx)（源站无法访问，2026-12-11 核查） | 移除Spotify广告并解锁部分高级功能。音质无法设置为“极高（Very High）”。设置中Protobuf脚本只能启用其中一个，不能同时启用。启用插件后，请重新登录以应用完整配置。 |
| [Sub-Store](Plugin/Sub-Store.lpx) | `Sub-Store.lpx` | 功能增强 | Peng-YM | `2133` | 2026-11-14 00:00 | [loon.103516.xyz/Plugin/Sub-Store.lpx](https://loon.103516.xyz/Plugin/Sub-Store.lpx)（源站无法访问，2026-12-11 核查） | 高级订阅管理工具。使用前请在本插件的详情页面为[PROXY]项分配代理策略。定时任务默认为每天23点55分，可在插件设置中自定义。定时任务指定时将订阅/文件上传到私有Gist。在前端，叫做'同步'或'同步配置'。 |
| [淘宝](Plugin/TaoBao.lpx) | `TaoBao.lpx` | 去广告 | RuCu6, ishowshu, 可莉🅥 | `3770` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/TaoBao.lpx](https://loon.103516.xyz/Plugin/TaoBao.lpx)（源站无法访问，2026-12-11 核查） | 过滤淘宝广告 |
| [淘票票](Plugin/TaoPiaoPiao.lpx) | `TaoPiaoPiao.lpx` | 去广告 | 可莉🅥 | `2026` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/TaoPiaoPiao.lpx](https://loon.103516.xyz/Plugin/TaoPiaoPiao.lpx)（源站无法访问，2026-12-11 核查） | 过滤淘票票广告 |
| [Telegram](Plugin/Telegram.lpx) | `Telegram.lpx` | 功能增强 | sooyaaabo | `2544` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Telegram.lpx](https://loon.103516.xyz/Plugin/Telegram.lpx)（源站无法访问，2026-12-11 核查） | Telegram外部链接跳转，可选目标客户端为Telegram、Swiftgram、Nagram、Turrit、iMe、Nicegram、Lingogram，默认选择Telegram跳转至官方客户端。 |
| [腾讯视频](Plugin/TencentVideo.lpx) | `TencentVideo.lpx` | 去广告 | ZenmoFeiShi | `3435` | 2026-12-02 18:00 | [loon.103516.xyz/Plugin/TencentVideo.lpx](https://loon.103516.xyz/Plugin/TencentVideo.lpx)（源站无法访问，2026-12-11 核查） | 不负好时光 [不负好广告] |
| [腾讯文档](Plugin/TencentDocs.lpx) | `TencentDocs.lpx` | 去广告 | 可莉🅥 | `837` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/TencentDocs.lpx](https://loon.103516.xyz/Plugin/TencentDocs.lpx)（源站无法访问，2026-12-11 核查） | 过滤腾讯文档广告 |
| [TestFlight](Plugin/TestFlight.lpx) | `TestFlight.lpx` | 功能增强 | NobyDa, 可莉🅥 | `1330` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/TestFlight.lpx](https://loon.103516.xyz/Plugin/TestFlight.lpx)（源站无法访问，2026-12-11 核查） | 解除TestFlight区域限制，以解决安装或更新TestFlight内App时, 提示“APP不可用”问题。\niOS/iPadOS/tvOS 26已禁止TestFlight MitM，请禁用此插件。 |
| [TestFlight Monitor](Plugin/TestFlightMonitor.lpx) | `TestFlightMonitor.lpx` | 功能增强, 定时任务 | fmz200, DecoAri, xream | `2161` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/TestFlightMonitor.lpx](https://loon.103516.xyz/Plugin/TestFlightMonitor.lpx)（源站无法访问，2026-12-11 核查） | 1.自动监控TestFlight，手动填写应用APP_ID，一旦有空余名额会自动通知，点击通知即可跳转加入；\n2.自动加入TestFlight，需先获取账号令牌[添加主机名testflight.apple.com]，一旦有空余名额会自动加… |
| [铁路12306](Plugin/Railway12306.lpx) | `Railway12306.lpx` | 去广告 | RuCu6, kokoryh | `1198` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Railway12306.lpx](https://loon.103516.xyz/Plugin/Railway12306.lpx)（源站无法访问，2026-12-11 核查） | 过滤铁路12306广告 |
| [UAPI热榜聚合](Plugin/UAPI_HotBoard.lpx) | `UAPI_HotBoard.lpx` | 定时任务 | sooyaaabo | `2253` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/UAPI_HotBoard.lpx](https://loon.103516.xyz/Plugin/UAPI_HotBoard.lpx)（源站无法访问，2026-12-11 核查） | 基于UAPI热榜接口定时推送多平台热榜数据。\n可选填UAPI Token，使用个人密钥将消耗积分。\n可设置热榜平台，建议避免配置过多以减少请求频率。\n可设置榜单条数，默认5条，最大10条。\n支持平台：哔哩哔哩 bilibili、A站… |
| [V2EX](Plugin/V2EX.lpx) | `V2EX.lpx` | 去广告 | ddgksf2013, curtinp118 | `2196` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/V2EX.lpx](https://loon.103516.xyz/Plugin/V2EX.lpx)（源站无法访问，2026-12-11 核查） | 过滤V2EX社区广告；V2EX每日签到，访问V2EX个人主页自动获取保存Cookie。 |
| [VVebo](Plugin/VVebo.lpx) | `VVebo.lpx` | 功能增强 | suiyuran, androidcn | `1790` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/VVebo.lpx](https://loon.103516.xyz/Plugin/VVebo.lpx)（源站无法访问，2026-12-11 核查） | 修复用户主页时间线问题，需禁用[微博]插件和[微博轻享版]插件，以避免本插件不生效。 |
| [网络信息 𝕏](Plugin/Netisp-x.lpx) | `Netisp-x.lpx` | 功能增强 | Keywos, xream | `1824` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Netisp-x.lpx](https://loon.103516.xyz/Plugin/Netisp-x.lpx)（源站无法访问，2026-12-11 核查） | 长按节点进行网络信息查询；支持网络变化时进行查询通知；提供 https://net-lsp-x.com 数据接口；详细参数设置见频道说明：https://t.me/zhetengsha |
| [网易云音乐](Plugin/NeteaseMusic.lpx) | `NeteaseMusic.lpx` | 去广告, 解锁会员 | RuCu6, Keywos, 可莉🅥 | `10936` | 2026-11-25 20:00 | [loon.103516.xyz/Plugin/NeteaseMusic.lpx](https://loon.103516.xyz/Plugin/NeteaseMusic.lpx)（源站无法访问，2026-12-11 核查） | 网易云音乐全面净化，可自定义界面样式。 |
| [王者营地](Plugin/HOK_GameHelper.lpx) | `HOK_GameHelper.lpx` | 去广告 | 可莉🅥 | `1013` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/HOK_GameHelper.lpx](https://loon.103516.xyz/Plugin/HOK_GameHelper.lpx)（源站无法访问，2026-12-11 核查） | 过滤王者营地广告 |
| [WebPage](Plugin/WebPage.lpx) | `WebPage.lpx` | 去广告 | RuCu6, kokoryh | `8146` | 2026-12-02 00:00 | [loon.103516.xyz/Plugin/WebPage.lpx](https://loon.103516.xyz/Plugin/WebPage.lpx)（源站无法访问，2026-12-11 核查） | 过滤部分网页广告 |
| [微博](Plugin/WeiBo.lpx) | `WeiBo.lpx` | 去广告 | RuCu6, fmz200, zmqcherish, 可莉🅥 | `11876` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/WeiBo.lpx](https://loon.103516.xyz/Plugin/WeiBo.lpx)（源站无法访问，2026-12-11 核查） | 微博全面净化 |
| [微博](Plugin/WeiBo_ddgksf2013.lpx) | `WeiBo_ddgksf2013.lpx` | 去广告 | ddgksf2013 | `2641` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/WeiBo_ddgksf2013.lpx](https://loon.103516.xyz/Plugin/WeiBo_ddgksf2013.lpx)（源站无法访问，2026-12-11 核查） | 微博增强 |
| [微博轻享版](Plugin/WeiBo_Intl.lpx) | `WeiBo_Intl.lpx` | 去广告 | Keywos, kokoryh, 可莉🅥 | `3752` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/WeiBo_Intl.lpx](https://loon.103516.xyz/Plugin/WeiBo_Intl.lpx)（源站无法访问，2026-12-11 核查） | 过滤微博轻享版广告 |
| [微店](Plugin/WeiDian.lpx) | `WeiDian.lpx` | 去广告 | 可莉🅥 | `2578` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/WeiDian.lpx](https://loon.103516.xyz/Plugin/WeiDian.lpx)（源站无法访问，2026-12-11 核查） | 过滤微店广告 |
| [微信](Plugin/WeChat.lpx) | `WeChat.lpx` | 去广告 | RuCu6, zZPiglet, blackmatrix7, zirawell, 可莉🅥 | `39004` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/WeChat.lpx](https://loon.103516.xyz/Plugin/WeChat.lpx)（源站无法访问，2026-12-11 核查） | 微信公众号、小程序去广告以及微信外部链接解锁 |
| [香港抖音](Plugin/Douyin_HK.lpx) | `Douyin_HK.lpx` | 去广告 | 可莉🅥 | `3266` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Douyin_HK.lpx](https://loon.103516.xyz/Plugin/Douyin_HK.lpx)（源站无法访问，2026-12-11 核查） | 过滤香港抖音广告 |
| [闲鱼](Plugin/Goofish.lpx) | `Goofish.lpx` | 去广告 | RuCu6, ZenmoFeiShi, ishowshu, 可莉🅥 | `10874` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Goofish.lpx](https://loon.103516.xyz/Plugin/Goofish.lpx)（源站无法访问，2026-12-11 核查） | 过滤闲鱼广告 |
| [小蚕惠生活](Plugin/XiaoCan.lpx) | `XiaoCan.lpx` | 去广告 | Sliverkiss, 可莉🅥 | `1528` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/XiaoCan.lpx](https://loon.103516.xyz/Plugin/XiaoCan.lpx)（源站无法访问，2026-12-11 核查） | 过滤小蚕惠生活广告 |
| [小黑盒](Plugin/XiaoHeiHe.lpx) | `XiaoHeiHe.lpx` | 去广告 | 可莉🅥 | `1014` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/XiaoHeiHe.lpx](https://loon.103516.xyz/Plugin/XiaoHeiHe.lpx)（源站无法访问，2026-12-11 核查） | 过滤小黑盒广告 |
| [小红书](Plugin/RedNote.lpx) | `RedNote.lpx` | 去广告 | RuCu6, fmz200, meichiny, 可莉🅥 | `8041` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/RedNote.lpx](https://loon.103516.xyz/Plugin/RedNote.lpx)（源站无法访问，2026-12-11 核查） | 过滤小红书广告，去除水印 |
| [小象超市](Plugin/XiaoxiangSupermarket.lpx) | `XiaoxiangSupermarket.lpx` | 去广告 | 可莉🅥 | `1777` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/XiaoxiangSupermarket.lpx](https://loon.103516.xyz/Plugin/XiaoxiangSupermarket.lpx)（源站无法访问，2026-12-11 核查） | 过滤小象超市广告 |
| [小宇宙](Plugin/CosmosFM.lpx) | `CosmosFM.lpx` | 去广告 | mist-whisper | `1965` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/CosmosFM.lpx](https://loon.103516.xyz/Plugin/CosmosFM.lpx)（源站无法访问，2026-12-11 核查） | 过滤小宇宙广告 |
| [喜马拉雅](Plugin/HimalayaFM.lpx) | `HimalayaFM.lpx` | 去广告 | 可莉🅥 | `5205` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/HimalayaFM.lpx](https://loon.103516.xyz/Plugin/HimalayaFM.lpx)（源站无法访问，2026-12-11 核查） | 过滤喜马拉雅广告 |
| [XPTV](Plugin/XPTV.lpx) | `XPTV.lpx` | 功能增强 | Yswag | `4244` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/XPTV.lpx](https://loon.103516.xyz/Plugin/XPTV.lpx)（源站无法访问，2026-12-11 核查） | 伪CMS源，安装此插件后在XPTV内添加订阅地址：https://ykusu.ykusu/getJSON/cmsbeta.json |
| [X（Twitter）](Plugin/X_Web.lpx) | `X_Web.lpx` | 去广告 | fmz200, sooyaaabo | `2334` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/X_Web.lpx](https://loon.103516.xyz/Plugin/X_Web.lpx)（源站无法访问，2026-12-11 核查） | 过滤网页版X（Twitter）广告，支持自定义标签。\n所有标签：政治, 股票, 商业, 科学, AI, 加密, 新闻, 金融, 软件, 体育, 科技, 艺术, 电影与电视, 游戏, 橄榄球, 动漫, 旅行, 美食, 棒球, 篮球, 美妆,… |
| [雪球](Plugin/XueQiu.lpx) | `XueQiu.lpx` | 去广告 | 可莉🅥, ddgksf2013 | `4304` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/XueQiu.lpx](https://loon.103516.xyz/Plugin/XueQiu.lpx)（源站无法访问，2026-12-11 核查） | 过滤雪球广告 |
| [迅雷](Plugin/ThunderCloudDisk.lpx) | `ThunderCloudDisk.lpx` | 去广告, 解锁会员 | 可莉🅥, Marol62926 | `1756` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/ThunderCloudDisk.lpx](https://loon.103516.xyz/Plugin/ThunderCloudDisk.lpx)（源站无法访问，2026-12-11 核查） | 过滤迅雷广告，解锁部分会员功能。 |
| [萤石云视频](Plugin/Ezviz.lpx) | `Ezviz.lpx` | 去广告 | 可莉🅥 | `1539` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Ezviz.lpx](https://loon.103516.xyz/Plugin/Ezviz.lpx)（源站无法访问，2026-12-11 核查） | 过滤萤石云视频广告 |
| [银行App](Plugin/Bank.lpx) | `Bank.lpx` | 去广告 | 可莉🅥, fmz200 | `11099` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/Bank.lpx](https://loon.103516.xyz/Plugin/Bank.lpx)（源站无法访问，2026-12-11 核查） | 过滤部分银行应用广告 |
| [优酷视频](Plugin/YoukuVideo.lpx) | `YoukuVideo.lpx` | 去广告 | RuCu6, 可莉🅥 | `3800` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/YoukuVideo.lpx](https://loon.103516.xyz/Plugin/YoukuVideo.lpx)（源站无法访问，2026-12-11 核查） | 为好内容 全力以赴 [为好广告 全力以赴] |
| [YouTube](Plugin/YouTube_CN.lpx) | `YouTube_CN.lpx` | 去广告, 功能增强 | devchristian1337 | `11235` | 2026-11-10 23:00 | [loon.103516.xyz/Plugin/YouTube_CN.lpx](https://loon.103516.xyz/Plugin/YouTube_CN.lpx)（源站无法访问，2026-12-11 核查） | 移除YouTube应用广告、启用后台播放，并翻译现有字幕轨道（目标语言为zh-CN或en-US；没有字幕的视频无法翻译）。默认仅记录媒体响应头；完整采样可能增加延迟。\n该插件基于devchristian1337的YouTube插件汉化。 |
| [YouTube (Music)](Plugin/YouTube.lpx) | `YouTube.lpx` | 去广告, 功能增强 | Maasea, RuCu6 | `2994` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/YouTube.lpx](https://loon.103516.xyz/Plugin/YouTube.lpx)（源站无法访问，2026-12-11 核查） | 过滤YouTube (Music)广告，增加画中画、字幕翻译、歌词翻译功能，支持后台播放。需要启用QUIC回退保护。不支持tvOS设备。 |
| [掌上英雄联盟](Plugin/LOL_Bible.lpx) | `LOL_Bible.lpx` | 去广告 | 可莉🅥 | `1702` | - | [kelee.one/Tool/Loon/Lpx/LOL_Bible_remove_ads.lpx](https://kelee.one/Tool/Loon/Lpx/LOL_Bible_remove_ads.lpx)（清单外，源地址据插件注释；普通浏览器 403，Loon UA 可访问，2026-12-11 核查） | 过滤掌上英雄联盟广告 |
| [知乎](Plugin/ZhiHu.lpx) | `ZhiHu.lpx` | 去广告 | RuCu6, blackmatrix7, 可莉🅥 | `13117` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/ZhiHu.lpx](https://loon.103516.xyz/Plugin/ZhiHu.lpx)（源站无法访问，2026-12-11 核查） | 过滤知乎广告 |
| [中国广电](Plugin/ChinaBroadnet.lpx) | `ChinaBroadnet.lpx` | 去广告 | ddgksf2013 | `1195` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/ChinaBroadnet.lpx](https://loon.103516.xyz/Plugin/ChinaBroadnet.lpx)（源站无法访问，2026-12-11 核查） | 过滤中国广电广告 |
| [中国联通](Plugin/ChinaUnicom.lpx) | `ChinaUnicom.lpx` | 去广告 | mist-whisper | `2405` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/ChinaUnicom.lpx](https://loon.103516.xyz/Plugin/ChinaUnicom.lpx)（源站无法访问，2026-12-11 核查） | 过滤中国联通广告 |
| [中国移动](Plugin/ChinaMobile.lpx) | `ChinaMobile.lpx` | 去广告, 功能增强 | ccyykk666, sooyaaabo, MaYIHEI | `8984` | 2026-11-14 23:00 | [loon.103516.xyz/Plugin/ChinaMobile.lpx](https://loon.103516.xyz/Plugin/ChinaMobile.lpx)（源站无法访问，2026-12-11 核查） | 过滤中国移动广告，可自定义。\n支持Scripting中国移动小组件（https://www.imarkr.com/api/github/download/MaYIHEI/patch/scripting/cmcc.zip），使用前需获取Co… |
| [转转](Plugin/ZhuanZhuan.lpx) | `ZhuanZhuan.lpx` | 去广告 | ddgksf2013 | `4756` | 2026-11-02 21:00 | [loon.103516.xyz/Plugin/ZhuanZhuan.lpx](https://loon.103516.xyz/Plugin/ZhuanZhuan.lpx)（源站无法访问，2026-12-11 核查） | 过滤转转广告 |

### 本仓库原有（13 个）

| 插件 | 文件 | 标签 | 作者 | 字节 | 上游更新时间 | 源插件地址 | 说明 |
|---|---|---|---|---|---|---|---|
| [CAD快速看图](Plugin/CADReader.lpx) | `CADReader.lpx` | - | @ios151 | `494` | - | [ios151/Rewrite/CADReader.lpx](https://raw.githubusercontent.com/ios151/Rewrite/main/CADReader.lpx) | CAD快速看图解锁会员 |
| [Google区域搜索重定向](Plugin/Google-Redirect.lpx) | `Google-Redirect.lpx` | - | pangmf | `564` | - | 本仓库原有，无外部源地址 | 将Google各地区域名自动重定向至Google主站，并保留完整搜索参数 |
| [极氪汽车签到](Plugin/zeekr.lpx) | `zeekr.lpx` | 签到, Cookie | pangmf | `1173` | - | 本仓库原有，无外部源地址 | 打开极氪app自动获取Token，收到通知即成功。 |
| [今日水印相机](Plugin/XCameraAD.lpx) | `XCameraAD.lpx` | - | @ZenMoFiShi | `2469` | - | [ZenmoFeiShi/Qx/xhey-ad-clean.snippet](https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/xhey-ad-clean.snippet)（源 QX snippet） | 今日水印专业版全局关广告开关。转自 TG@ZenMoFiShi |
| [芒果TV会员](Plugin/mgtv.lpx) | `mgtv.lpx` | 会员 | pangmf | `599` | - | 本仓库原有，无外部源地址 | 解锁芒果TV会员 |
| [芒果TV去广告](Plugin/MgtvAd.lpx) | `MgtvAd.lpx` | 去广告 | Yu9191 | `6557` | - | [Yu9191/MgtvAd/mgtv.lpx](https://raw.githubusercontent.com/Yu9191/MgtvAd/main/mgtv.lpx) | 详情看芒果TV「我的」页面最下面「去广告设置」 |
| [PingMe&WeTalk抓取账号参数](Plugin/PingMe%26WeTalk.lpx) | `PingMe&WeTalk.lpx` | 签到, Cookie | pangmf | `1754` | - | 本仓库原有，无外部源地址 | 打开PingMe/WeTalk停留1秒后自动获取Token，收到通知即成功。 |
| [扫描全能王](Plugin/CamScanner.lpx) | `CamScanner.lpx` | 会员 | pangmf | `641` | - | 本仓库原有，无外部源地址 | 解锁黄金会员 |
| [腾讯视频净化](Plugin/TxVideoAD.lpx) | `TxVideoAD.lpx` | 广告拦截,腾讯视频 | @ZenMoFiShi | `2577` | - | [ZenmoFeiShi/Qx/TxvideoAD.snippet](https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/TxvideoAD.snippet)（源 QX snippet） | 去除开屏广告、播放前贴/中插广告、底部多余 Tab、我的页顶部广告。转自 TG@ZenMoFiShi |
| [微博助手功能增强](Plugin/WeiboEnhanced.lpx) | `WeiboEnhanced.lpx` | 广告拦截,微博 | ddgksf2013 | `2645` | - | [github.com/ddgksf2013/Scripts](https://github.com/ddgksf2013/Scripts)（作者仓库，非插件直链；未记录源插件直链） | 微博 / 微博国际版全面净化：信息流与热搜推广、开屏广告、评论区推荐、绿洲入口、关注推荐、菜单精简等。 |
| [WPS每日签到](Plugin/wps.lpx) | `wps.lpx` | 签到, Cookie | pangmf | `1326` | - | 本仓库原有，无外部源地址 | WPS每日签到+福利中心(打卡/抽奖/会员试用申请/限量爆款领取)+小程序每日打卡(送积分与会员时长) |
| [自用 · Cookie 获取合集](Plugin/Cookie.lpx) | `Cookie.lpx` | 签到, Cookie | pangmf | `4887` | - | 本仓库原有，无外部源地址 | 部分app签到脚本获取Cookie |
| [自用 · 签到合集](Plugin/Checkin.lpx) | `Checkin.lpx` | 签到 | 整合版（脚本原作者：m20104600、怎么肥事、ZenMoFeiShi & yaowuliu） | `4097` | - | 本仓库整合，无外部源插件地址 | 三个签到脚本合成一个插件：极氪、PingMe、WeTalk 各一个开关。打开「统一通知」后各脚本不再单独弹通知，每天只发汇总（成功数 / 需重抓 / 失败 + 各自余额与奖励）。 |

### 外部插件（10 个）

| 插件 | 文件 | 标签 | 作者 | 字节 | 上游更新时间 | 源插件地址 | 说明 |
|---|---|---|---|---|---|---|---|
| [本机开发服务回环](Plugin/dev-loopback.lpx) | `dev-loopback.lpx` | - | bb | `519` | - | [ios151/Rewrite/.../dev-loopback.lpx](https://raw.githubusercontent.com/ios151/Rewrite/refs/heads/main/dev-loopback/modules/dev-loopback.lpx) | 配置[General]中添加参数 include-tun，与 bypass-tun 作用相反：让指定 IPv4 网段进入 Loon 的 TUN，具体实现参考文档：https://nsloon.app/docs/General/#includ… |
| [BiliBili: 🛡️ ADBlock](Plugin/BiliBili.ADBlock.lpx) | `BiliBili.ADBlock.lpx` | 🪐 Biliverse | ClydeTime,VirgilClyne,app2smile,RuCu6,Maasea | `21285` | - | [github.com/Biliverse/ADBlock releases/latest](https://github.com/Biliverse/ADBlock/releases/latest/download/BiliBili.ADBlock.plugin) | 哔哩哔哩：去广告\n自定义去除APP内界面元素 |
| [Biliverse: ⚙️ Enhanced](Plugin/Biliverse.Enhanced.lpx) | `Biliverse.Enhanced.lpx` | 🪐 Biliverse | VirgilClyne | `7655` | - | [github.com/Biliverse/Enhanced releases/latest](https://github.com/Biliverse/Enhanced/releases/latest/download/Biliverse.Enhanced.plugin) | 哔哩哔哩：增强模式\n中国站功能增强及UI自定义 |
| [iRingo: 🌤 WeatherKit](Plugin/iRingo.WeatherKit.lpx) | `iRingo.WeatherKit.lpx` |  iRingo | VirgilClyne,WordlessEcho,001,hhh2210 | `6025` | - | [github.com/NSRingo/WeatherKit releases/latest](https://github.com/NSRingo/WeatherKit/releases/latest/download/iRingo.WeatherKit.lpx) | iOS 18 & macOS 15 & watchOS 11\n1.解锁全部天气功能\n2.修改空气质量数据\n3.修改下一小时降水数据\n4.修改天气数据\n5.修改天气预警数据 |
| [美团App 12.67.403](Plugin/MT.lpx) | `MT.lpx` | 去广告 | ZenmoFeiShi | `4930` | - | [MaYIHEI/paperclip/.../MT.lpx](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/loon/meituan/MT.lpx) | 美团去广告（转自 ZenmoFeiShi/Qx MT.snippet 2026.10.25） |
| [墨鱼手记页一键添加插件](Plugin/ScriptHub_ddgksf.lpx) | `ScriptHub_ddgksf.lpx` | 工具 | @ddgksf2013 @小白脸 @xream @keywos @ckyb | `1074` | - | [ddgksf2013.top/module/ScriptHub.Loon.plugin](https://ddgksf2013.top/module/ScriptHub.Loon.plugin)（普通浏览器跳转站点首页，Loon UA 可访问，2026-12-11 核查） | Tab栏显示Loon，代表网页变身成功，即可一键添加插件 |
| [Paperclip · Cookie 抓取合集](Plugin/paperclip-cookie.lpx) | `paperclip-cookie.lpx` | 签到, Cookie | MaYIHEI | `13882` | - | [MaYIHEI/paperclip/.../paperclip-cookie.lpx](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/loon/paperclip-cookie/paperclip-cookie.lpx) | 抓取 paperclip 全部在用签到脚本的 Cookie。打开本插件，进要用的 App 或小程序页面，收到「✅ <名称> Cookie 获取成功」后关掉本插件，避免一直解密这些域名。签到用「Paperclip · 签到合集」。 |
| [Paperclip · 签到合集](Plugin/paperclip-checkin.lpx) | `paperclip-checkin.lpx` | 签到 | MaYIHEI | `26774` | - | [MaYIHEI/paperclip/.../paperclip-checkin.lpx](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/loon/paperclip-checkin/paperclip-checkin.lpx) | paperclip 全部在用签到脚本的定时签到，每个脚本一个签到开关（默认全开，没抓 Cookie 的脚本会自动跳过）；打开统一通知后每天只弹一条汇总（默认 11:30，可改）；桌面小组件可以读签到结果、点按钮立即签到（只在小组件请求时运行… |
| [QQ音乐去广告](Plugin/QQMusic_remove_ads.lpx) | `QQMusic_remove_ads.lpx` | 去广告 | 可莉🅥 | `823` | - | [kelee.one/Tool/Loon/Lpx/QQMusic_remove_ads.lpx](https://kelee.one/Tool/Loon/Lpx/QQMusic_remove_ads.lpx)（普通浏览器 403，Loon UA 可访问，2026-12-11 核查） | 过滤QQ音乐广告 |
| [网易云音乐去广告](Plugin/wyy.lpx) | `wyy.lpx` | 去广告 | Yu9191 | `7834` | - | [Yu9191/NeteasemusicAd/.../wyy.lpx](https://raw.githubusercontent.com/Yu9191/NeteasemusicAd/main/wyy.lpx) | 过滤网易云音乐广告，自定义底部/顶部 Tab |

## 说明

- 本仓库仅为个人备份与学习维护之用，所有插件版权归各自原作者；上游站声明「禁止在境内平台公开传播、禁止用于商业或非法用途」，请自行遵守。
- 外部插件内生效的脚本与功能依赖引用已全部改写为本仓库 `Script/` 下的镜像文件，上游删库不影响运行；注释里的禁用规则与出处链接、插件图标仍保留原始地址。
