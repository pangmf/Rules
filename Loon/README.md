![](https://raw.githubusercontent.com/GeQ1an/Rules/master/Images/StickLogoMedium.png)
# 使用手册

### 介绍

有关 Stick Rules 的更多信息请转至项目主目录的 [README.md](https://github.com/GeQ1an/Rules/blob/master/README.md)<br>
<br>
本文件为 Loon 专用配置文件使用手册，Loon 规则直接使用 [blackmatrix7分流规则](https://github.com/blackmatrix7/ios_rule_script) ，配置文件内默认配置了一些规则列表及策略，更多规则列表请自己添加。

---

### 频道

欢迎 [点击此处](https://t.me/usestick) 订阅 Stick Rules 的 Telegram 频道，及时获取规则更新详情，以及 Apple、iPhone、Mac 等相关信息。

---

### 使用
#### 参考配置文件
点击 [一键导入](https://www.nsloon.com/openloon/import?sub=https://raw.githubusercontent.com/pangmf/Rules/refs/heads/master/Loon/Loon.conf) ， 可参考配置文件内的注释说明，配置好使用。
#### 图标库
恩秀图标库： [一键导入](https://www.nsloon.com/openloon/import?iconset=https://raw.githubusercontent.com/sooyaaabo/IconLibrary/main/App-Icon.json) 
#### 替换 GeoIP 数据源 `推荐!`
点击右下角【更多】，找到【GEOIP】并点击，进入后选择【使用自定义数据库】，粘贴下方两个链接之一，点击自动更新策略，选择【每隔7天更新】。<br>
<br>
链接 1：[GitHub 直连链接](https://github.com/Hackl0us/GeoIP2-CN/raw/release/Country.mmdb) | 链接 2：[大陆 CDN 加速链接](https://cdn.jsdelivr.net/gh/Hackl0us/GeoIP2-CN@release/Country.mmdb)
![](https://raw.githubusercontent.com/GeQ1an/Rules/master/Images/Loon01.png)

感谢 Hackl0us 的 [GeoIP2-CN](https://github.com/Hackl0us/GeoIP2-CN) 项目。
<br>
### 更多详情待更新。

---

# Loon 插件镜像（LoonLab）

从 [loonlab.103516.xyz](https://loonlab.103516.xyz/Plugin/) 同步的插件模块，经 [harmonizr/loon-plugins](https://github.com/harmonizr/loon-plugins) 备份（提交 `31ab593`）复制到本仓库，纯备份 + 便于自维护。

- 源站索引更新时间：**2026-12-02 21:07**
- 上游同步时间：**2026-12-02 15:52:49**
- 插件目录：`Plugin/`（共 151 个 `.lpx` 文件：138 个 LoonLab 镜像 + 13 个本仓库原有；上游索引收录 137 个，`LOL_Bible.lpx` 等未入索引，下表已完整列出全部 151 个）
- 脚本目录：`Script/`（273 个镜像下来的第三方脚本，按 域名/仓库/路径 存放）
- 结构化元数据：`manifest.json`（含 sha256、原地址、作者、标签）
- 源站原始索引：`plugins.json`（前台展示）、`plugins.all.json`（全部）

## 目录结构

```
Loon/
├── Plugin/                # 151 个 .lpx 插件（138 镜像 + 13 原有，脚本链接已指向本仓库）
├── Script/                # 273 个镜像的第三方脚本
├── manifest.json          # 带 sha256 的完整清单
├── scripts-mapping.json   # 上游原始 URL -> 本仓库路径 的映射表
├── plugins.all.json       # 源站全量索引
├── plugins.json           # 源站默认(展示)索引
├── index.md               # 纯表格索引
├── sync.py                # 从上游站同步插件本体
├── localize.py            # 扫描插件引用并下载第三方脚本
└── rewrite.py             # 把插件里的第三方地址改写为本仓库 raw
```

## 自给自足说明

`.lpx` 里的脚本调用（**534 处**）已改写为本仓库地址：

```
原: https://raw.githubusercontent.com/harmonizr/loon-plugins/main/scripts/rucu6.pages.dev/Scripts/zhihu.js
新: https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Script/rucu6.pages.dev/Scripts/zhihu.js
```

这样即使上游作者删库 / 改路径 / 关站，插件照样能跑。没有镜像的东西（改了会让插件失效）：被拦截 App 自身的 API 地址、广告拦截用的远程图片/像素、不参与运行的普通网址（如软件官网、应用商店链接、注释里的原始出处），以及少数未镜像的外部脚本引用。

## 怎么用

**在 Loon 里安装本仓库的插件**：

```
https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/BlockAds.lpx
```

**修改插件**：直接编辑 `Plugin/xxx.lpx`，开头 `#!name / #!desc / #!icon / #!tag / #!homepage` 是元信息，其余是 `[Script]`、`[Rewrite]`、`[MITM]`、`[Plugin]` 等段落。

**本地重新同步**（需要 Python 3，在仓库根目录执行）：

```bash
python3 Loon/sync.py       # 拉取上游插件并比对 sha256，只写入有变化的（--force 全量写入 / --check 只检查）
python3 Loon/localize.py   # 扫描 Plugin/*.lpx 的引用，下载新出现的第三方脚本到 Script/
python3 Loon/rewrite.py    # 把插件链接改指本仓库（--dry 只看不改）
```

> 同步要点：源站 `loon.103516.xyz` 对普通浏览器/curl 会把请求 302 跳去 Telegram，只认 **Loon 客户端 UA**（`Loon/3.x CFNetwork/...`）。`sync.py` 与 `localize.py` 已内置。
> 自动同步 workflow 未启用；需要时再把上述三步放进 `.github/workflows/` 并指定 `master` 分支。

## 全部插件（151 个）

下表按来源分组完整列出 `Plugin/` 目录中的全部 151 个插件（138 个 LoonLab 镜像 + 13 个本仓库原有），已按 App 名称首字母顺序排列（中文按拼音），点击插件名打开文件；导入 Loon 时把地址换成 `https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/<文件名>`。

### LoonLab 镜像（138 个）

| 插件 | 文件 | 标签 | 作者 | 字节 | 上游更新时间 | 说明 |
|---|---|---|---|---|---|---|
| [1.1.1.1 with WARP](Plugin/1.1.1.1.lpx) | `1.1.1.1.lpx` | 功能增强 | VirgilClyne, I-am-R-E | `2588` | 2026-11-02 21:00 | WARP检测面板与节点提取，点击下方主页链接前往配置1.1.1.1的BoxJs配置。 |
| [123云盘](Plugin/123Pan.lpx) | `123Pan.lpx` | 去广告, 功能增强 | 可莉🅥, ddgksf2013 | `1541` | 2026-11-02 21:00 | 过滤123云盘应用端及网页端广告，解除网页端流量1G下载限制（请单文件下载，不要文件夹或多文件下载）。 |
| [爱回收](Plugin/AiHuiShou.lpx) | `AiHuiShou.lpx` | 去广告 | ddgksf2013 | `6825` | 2026-11-02 21:00 | 过滤爱回收广告 |
| [爱奇艺](Plugin/IQIYI.lpx) | `IQIYI.lpx` | 去广告 | RuCu6, 可莉🅥 | `10231` | 2026-11-02 21:00 | 悦享品质 [悦享广告] |
| [爱奇艺体育](Plugin/IQIYI_Ssports.lpx) | `IQIYI_Ssports.lpx` | 去广告 | mist-whisper | `1169` | 2026-11-02 21:00 | 过滤爱奇艺体育广告 |
| [阿基米德](Plugin/ArchimedesFM.lpx) | `ArchimedesFM.lpx` | 去广告 | mist-whisper | `2385` | 2026-11-02 21:00 | 过滤阿基米德广告 |
| [阿里云盘](Plugin/Alipan.lpx) | `Alipan.lpx` | 去广告 | RuCu6, 可莉🅥 | `2290` | 2026-11-02 21:00 | 过滤阿里云盘广告 |
| [AppleOS Monitor](Plugin/AppleOSMonitor.lpx) | `AppleOSMonitor.lpx` | 功能增强, 定时任务 | sooyaaabo | `2547` | 2026-11-02 21:00 | 定时监控Apple系统的版本更新。\n可自定义选择需要监控的设备系统。\n可输入多个OS版本，不填则默认所有OS版本，以逗号分隔。\n可选择版本类型，默认为all即所有版本。\n可填入Bark Group分组名称，默认为空值，无分组。\n可… |
| [AppRaven](Plugin/AppRaven.lpx) | `AppRaven.lpx` | 解锁会员 | Yu9191 | `755` | 2026-11-02 21:00 | AppRaven解锁会员 |
| [AppStore Monitor](Plugin/AppStoreMonitor.lpx) | `AppStoreMonitor.lpx` | 功能增强, 定时任务 | sooyaaabo | `1930` | 2026-11-02 21:00 | 定时监控App Store内App的更新状态。\n可输入多个AppID，可自定义查询区域顺序（不填则为默认顺序），均以逗号分隔。\n可填入Bark Key使用Bark推送通知，若不填则默认使用Loon推送通知。\n可填入Bark Group… |
| [百度地图](Plugin/BaiduMap.lpx) | `BaiduMap.lpx` | 去广告 | ddgksf2013 | `2000` | 2026-11-02 21:00 | 过滤百度地图广告 |
| [百度贴吧](Plugin/BaiduTieba.lpx) | `BaiduTieba.lpx` | 去广告 | app2smile, 可莉🅥 | `5514` | 2026-11-02 21:00 | 过滤百度贴吧广告 |
| [百度网盘](Plugin/BaiduNetDisk.lpx) | `BaiduNetDisk.lpx` | 去广告, 解锁会员 | 可莉🅥, ddgksf2013, chxm1023 | `4720` | 2026-11-02 21:00 | 过滤百度网盘广告，解锁部分SVIP功能。 |
| [百度文库](Plugin/BaiduWenku.lpx) | `BaiduWenku.lpx` | 去广告 | 可莉🅥 | `2112` | 2026-11-02 21:00 | 过滤百度文库广告 |
| [本机开发服务回环](Plugin/Loopback.lpx) | `Loopback.lpx` | 开发工具 | sooyaaabo | `947` | 2026-11-02 21:00 | 将发往目标IP的流量导入TUN并重定向回本机，用于本地开发调试。目标服务需已在本机监听。 |
| [哔哩哔哩](Plugin/Bilibili.lpx) | `Bilibili.lpx` | 去广告 | RuCu6, kokoryh, 可莉🅥 | `9590` | 2026-12-02 00:00 | 过滤哔哩哔哩广告 |
| [哔哩哔哩VIP](Plugin/Bilibili_VIP.lpx) | `Bilibili_VIP.lpx` | 去广告 | ddgksf2013 | `1167` | 2026-11-02 21:00 | 哔哩哔哩大会员 |
| [波点音乐](Plugin/BodianMusic.lpx) | `BodianMusic.lpx` | 去广告, 解锁会员 | 可莉🅥, ZenmoFeiShi, mist-whisper, GieGie777 | `6719` | 2026-11-02 21:00 | 过滤波点音乐广告，解锁会员功能。\n使用前请在BoxJS中添加订阅https://raw.githubusercontent.com/Yuheng0101/X/main/Tasks/boxjs.json并同意相关免责声明，或添加持久化数据「… |
| [BoxJs](Plugin/BoxJs.lpx) | `BoxJs.lpx` | 功能增强 | chavyleung | `938` | 2026-11-02 21:00 | Data manager，使用前请在本插件的详情页面为[PROXY]项分配代理策略。 |
| [菜鸟](Plugin/CaiNiao.lpx) | `CaiNiao.lpx` | 去广告 | githubdulong | `2277` | 2026-11-02 21:00 | 过滤菜鸟广告 |
| [财新](Plugin/CaiXin.lpx) | `CaiXin.lpx` | 去广告 | ZenmoFeiShi | `1832` | 2026-11-02 21:00 | 过滤财新广告 |
| [彩云天气Pro](Plugin/ColorfulCloudsWeatherPro.lpx) | `ColorfulCloudsWeatherPro.lpx` | 去广告, 解锁会员 | RuCu6, 可莉🅥 | `2373` | 2026-11-02 21:00 | 过滤彩云天气广告，解锁SVIP功能。\nApp版本低于7.20.2。 |
| [超格教育](Plugin/ChaoGeJiaoYu.lpx) | `ChaoGeJiaoYu.lpx` | 去广告 | sooyaaabo | `1895` | 2026-11-02 21:00 | 过滤超格教育广告 |
| [车来了](Plugin/CheLaiLe.lpx) | `CheLaiLe.lpx` | 去广告 | CaoXiaoMann | `1756` | 2026-11-02 21:00 | 过滤车来了广告 |
| [CMS Adblocker](Plugin/CMS_Adblock.lpx) | `CMS_Adblock.lpx` | 去广告 | Yswag | `6616` | 2026-11-02 21:00 | 过滤CMS资源插入式广告 |
| [Cookie & Task](Plugin/CookieTask.lpx) | `CookieTask.lpx` | 定时任务 | FoKit, GoodHolidays, ClydeTime, MaYIHEI, sooyaaabo | `7169` | 2026-11-02 21:00 | 定时每日签到任务，按需开启相应功能即可。 |
| [大麦](Plugin/DaMai.lpx) | `DaMai.lpx` | 去广告 | 可莉🅥 | `1458` | 2026-11-02 21:00 | 过滤大麦广告 |
| [得物](Plugin/DeWu.lpx) | `DeWu.lpx` | 去广告 | 可莉🅥 | `2478` | 2026-11-02 21:00 | 过滤得物广告 |
| [滴滴](Plugin/DiDi.lpx) | `DiDi.lpx` | 去广告 | sooyaaabo, ishowshu, ZenmoFeiShi, 可莉🅥 | `18188` | 2026-11-02 21:00 | 过滤滴滴广告 |
| [叮咚买菜](Plugin/DingDongMaiCai.lpx) | `DingDongMaiCai.lpx` | 去广告 | mist-whisper, zirawell, 可莉🅥 | `5061` | 2026-11-02 21:00 | 过滤叮咚买菜广告 |
| [DNS防污染](Plugin/Anti-DNS-Leaks.lpx) | `Anti-DNS-Leaks.lpx` | 功能增强 | sooyaaabo | `1771` | 2026-11-02 21:00 | 指定可靠DNS解析，防止被污染或劫持 |
| [豆瓣](Plugin/DouBan.lpx) | `DouBan.lpx` | 去广告 | ishowshu, fmz200 | `974` | 2026-11-02 21:00 | 过滤豆瓣广告，仅去除开屏广告 |
| [帆书](Plugin/FanShu.lpx) | `FanShu.lpx` | 去广告 | Yuheng0101 | `4612` | 2026-11-02 21:00 | 过滤帆书（樊登读书）广告 |
| [飞猪旅行](Plugin/TaobaoTravel.lpx) | `TaobaoTravel.lpx` | 去广告 | 可莉🅥 | `1358` | 2026-11-02 21:00 | 过滤飞猪旅行广告 |
| [粉笔](Plugin/FenBi.lpx) | `FenBi.lpx` | 去广告 | 可莉🅥, sooyaaabo | `3313` | 2026-11-02 21:00 | 过滤粉笔广告 |
| [Forward](Plugin/Forward.lpx) | `Forward.lpx` | 解锁会员 | Yu9191 | `803` | 2026-11-02 21:00 | 解锁Forward Pro，适用于1.3.13及以下版本。 |
| [高德地图](Plugin/Amap.lpx) | `Amap.lpx` | 去广告 | RuCu6, kokoryh, ishowshu, 可莉🅥 | `15102` | 2026-11-02 21:00 | 过滤高德地图广告 |
| [GitHub](Plugin/GitHub.lpx) | `GitHub.lpx` | 功能增强 | Yuheng0101, sooyaaabo | `1316` | 2026-11-02 21:00 | 解决GitHub 429请求频繁问题 |
| [GLaDOS](Plugin/GLaDOS.lpx) | `GLaDOS.lpx` | 定时任务 | curtinp118 | `1771` | 2026-11-02 21:00 | GLaDOS每日签到。访问网页登录账号，进入账户页面后，手动刷新一次网页自动获取保存Cookie。Cookie存在有效期，失效后需重新获取。 |
| [Google](Plugin/Google.lpx) | `Google.lpx` | 功能增强 | sooyaaabo | `944` | 2026-11-02 21:00 | 将Google搜索重定向至.com域名，如遇频繁跳转请禁用本插件。 |
| [广告拦截合集](Plugin/BlockAds.lpx) | `BlockAds.lpx` | 去广告 | fmz200, zirawell | `174360` | 2026-11-16 23:00 | 针对部分APP和小程序广告进行拦截，某些APP要清除缓存或者重新安装拦截广告才会生效！ |
| [航旅纵横](Plugin/Umetrip.lpx) | `Umetrip.lpx` | 去广告 | ddgksf2013 | `1708` | 2026-11-05 23:00 | 过滤航旅纵横广告 |
| [和风天气](Plugin/QWeather.lpx) | `QWeather.lpx` | 去广告 | ddgksf2013 | `659` | 2026-11-02 21:00 | 过滤和风天气广告 |
| [盒马](Plugin/Freshippo.lpx) | `Freshippo.lpx` | 去广告 | 可莉🅥 | `3227` | 2026-11-02 21:00 | 过滤盒马广告 |
| [虎扑](Plugin/HUPU.lpx) | `HUPU.lpx` | 去广告 | ishowshu | `3369` | 2026-11-02 21:00 | 过滤虎扑广告 |
| [IPA Manager](Plugin/IPAManager.lpx) | `IPAManager.lpx` | 功能增强 | githubdulong | `1113` | 2026-11-02 21:00 | 下载IPA文件实现降级应用安装、已购下架应用安装。\n本插件依赖Scripting App且需解锁Pro权限。 |
| [IPPure](Plugin/IPPure.lpx) | `IPPure.lpx` | 功能增强 | sooyaaabo | `576` | 2026-11-02 21:00 | 通过IPPure接口检测IP质量。 |
| [iRingo:WeatherKit](Plugin/iRingo_WeatherKit.lpx) | `iRingo_WeatherKit.lpx` | 功能增强 | VirgilClyne, WordlessEcho, 001ProMax | `6366` | 2026-11-16 18:00 | 1.解锁全部天气功能；2.替换空气质量数据；3.添加下一小时降水数据；4.添加天气数据。\n仅支持iOS 18 & macOS 15 & watchOS 11及以上版本。 |
| [iTunes](Plugin/iTunes.lpx) | `iTunes.lpx` | 解锁会员 | chxm1023, ddgksf2013, Guding88 | `2175` | 2026-11-02 21:00 | iTunes系列解锁合集，在设置中选择需要使用的原作者脚本以使用此插件。 |
| [iTunes](Plugin/iTunes_baby.lpx) | `iTunes_baby.lpx` | 解锁会员 | ios151 | `1463` | 2026-11-02 21:00 | 自动查询App内购产品，并解锁最高价套餐的订阅凭证；可在插件设置中关闭。 |
| [IT之家](Plugin/IThome.lpx) | `IThome.lpx` | 去广告 | 可莉🅥 | `1350` | 2026-11-02 21:00 | 过滤IT之家广告，自定义移除置顶和轮播图，自定义移除项需在插件配置。 |
| [节点检测工具 𝕂](Plugin/NodeTools.lpx) | `NodeTools.lpx` | 功能增强 | KOP-XIAO, xream, Keywos, dcpengx, 可莉🅥 | `1896` | 2026-11-02 21:00 | 节点网速测试、节点解锁状况、节点风险查询、节点入口落地查询 |
| [京东](Plugin/JingDong.lpx) | `JingDong.lpx` | 去广告, 功能增强 | RuCu6, Maasea, MuTu, 苍井灰灰, mw418, 可莉🅥 | `5841` | 2026-11-22 21:00 | 1.过滤京东广告；2.历史比价信息，任选其一即可。（首次使用请先打开【慢慢买App-我的】，提示【获取ck成功🎉】即可正常比价。）\n此插件仅支持京东标准模式。 |
| [京东外卖](Plugin/JingdongWaimai.lpx) | `JingdongWaimai.lpx` | 去广告 | 可莉🅥 | `2112` | 2026-11-02 21:00 | 过滤京东外卖广告 |
| [金山文档](Plugin/KDocs.lpx) | `KDocs.lpx` | 去广告 | 可莉🅥 | `1066` | 2026-11-02 21:00 | 过滤金山文档广告 |
| [九号出行](Plugin/Ninebot.lpx) | `Ninebot.lpx` | 功能增强 | sooyaaabo | `1530` | 2026-11-20 00:00 | 九号出行每日签到。首次使用需进入「我的-签到中心」，手动签到一次以获取凭证。获取成功后，可关闭获取凭证脚本。 |
| [看理想](Plugin/Vistopia.lpx) | `Vistopia.lpx` | 去广告, 解锁会员 | ios151, Aioneas | `3865` | 2026-11-02 21:00 | 过滤看理想部分广告，解锁会员广告及无限畅听，暂不支持数字图书馆。\n视频解析：进入视频课程详情页，点击右上角分享并复制链接，在浏览器中打开，进入播放面板后点击任意一集即可自动解析。 |
| [Keep](Plugin/Keep.lpx) | `Keep.lpx` | 去广告 | 可莉🅥, ZenmoFeiShi, ishowshu | `5465` | 2026-11-02 21:00 | 过滤Keep广告 |
| [快手](Plugin/Kwai.lpx) | `Kwai.lpx` | 去广告 | 可莉🅥 | `3108` | 2026-11-02 21:00 | 过滤快手广告 |
| [夸克](Plugin/QuarkBrowser.lpx) | `QuarkBrowser.lpx` | 去广告 | 可莉🅥 | `28786` | 2026-11-02 21:00 | 过滤夸克广告 |
| [夸克扫描王](Plugin/QuarkScanKing.lpx) | `QuarkScanKing.lpx` | 去广告 | 可莉🅥 | `6101` | 2026-11-02 21:00 | 过滤夸克扫描王广告 |
| [酷安](Plugin/CoolApk.lpx) | `CoolApk.lpx` | 去广告 | RuCu6, ZenmoFeiShi, VenenoSix24, 可莉🅥 | `3830` | 2026-11-02 21:00 | 过滤酷安广告 |
| [酷我音乐](Plugin/KuwoMusic.lpx) | `KuwoMusic.lpx` | 去广告, 解锁会员 | 可莉🅥, Yuheng0101 | `5758` | 2026-11-02 21:00 | 过滤酷我音乐广告，解锁会员功能。\n使用前请在BoxJS中添加订阅https://raw.githubusercontent.com/Yuheng0101/X/main/Tasks/boxjs.json并同意相关免责声明，或添加持久化数据「… |
| [Listenify](Plugin/Listenify.lpx) | `Listenify.lpx` | 功能增强 | Yswag | `787` | 2026-11-02 21:00 | 从网易云音乐获取歌词与艺人封面 |
| [流媒体解锁测试](Plugin/StreamingMedia.lpx) | `StreamingMedia.lpx` | 功能增强 | huskydsb | `8246` | 2026-11-02 21:00 | 设置不同流媒体规则所经策略组，访问服务检测网页（https://streaming.test），点击所需要测试的流媒体卡片，等待测试结果即可。 |
| [Loon Gallery](Plugin/LoonGallery.lpx) | `LoonGallery.lpx` | 功能增强 | Peng-YM | `903` | 2026-11-02 21:00 | Loon插件仓库，一键安装。使用前请在本插件的详情页面为[PROXY]项分配代理策略。 |
| [马蜂窝](Plugin/MaFengWo.lpx) | `MaFengWo.lpx` | 去广告 | 可莉🅥 | `1110` | 2026-11-02 21:00 | 过滤马蜂窝广告 |
| [埋堆堆](Plugin/MaiDuiDui.lpx) | `MaiDuiDui.lpx` | 去广告 | ddgksf2013 | `1783` | 2026-11-02 21:00 | 过滤埋堆堆广告 |
| [芒果TV](Plugin/MangoTV.lpx) | `MangoTV.lpx` | 去广告, 解锁会员 | RuCu6, WeiGiegie, 可莉🅥 | `5839` | 2026-12-02 21:00 | 天生青春 [天生广告] |
| [美团](Plugin/MeiTuan.lpx) | `MeiTuan.lpx` | 去广告 | ZenmoFeiShi | `5647` | 2026-11-02 21:00 | 过滤美团广告，需卸载重装。 |
| [美柚](Plugin/MeetYou.lpx) | `MeetYou.lpx` | 去广告 | ddgksf2013, 可莉🅥 | `1679` | 2026-11-02 21:00 | 过滤美柚广告 |
| [咪咕视频](Plugin/MiguVideo.lpx) | `MiguVideo.lpx` | 去广告, 解锁会员 | ddgksf2013 | `2413` | 2026-11-02 21:00 | 过滤咪咕视频广告 |
| [米游社](Plugin/miHoYoBBS.lpx) | `miHoYoBBS.lpx` | 去广告 | 可莉🅥 | `1809` | 2026-11-02 21:00 | 过滤米游社广告 |
| [墨鱼去开屏2.0](Plugin/StartUpAds.lpx) | `StartUpAds.lpx` | 去广告 | ddgksf2013 | `81816` | 2026-11-02 21:00 | 去除开屏广告，部分APP要清除缓存或者重新安装拦截广告才会生效! |
| [MyBlockAds](Plugin/MyBlockAds.lpx) | `MyBlockAds.lpx` | 去广告 | RuCu6 | `27444` | 2026-11-02 21:00 | Walalala自用去广告合集 |
| [NodeSeek & DeepFlood](Plugin/NodeSeek.lpx) | `NodeSeek.lpx` | 定时任务 | sooyaaabo | `2760` | 2026-11-02 21:00 | NodeSeek、DeepFlood每日签到。\n登录账号进入个人页面以获取Cookie，成功后关闭Cookie脚本。\n支持设置签到鸡腿奖励模式，默认为固定5个鸡腿。 |
| [PandaTV](Plugin/PandaTV.lpx) | `PandaTV.lpx` | 功能增强 | sooyaaabo | `806` | 2026-11-02 21:00 | 绕过PandaTV直播源防盗检测，恢复正常播放。 |
| [拼多多](Plugin/PinDuoDuo.lpx) | `PinDuoDuo.lpx` | 去广告 | sooyaaabo, ZenmoFeiShi, RuCu6, ishowshu, 可莉🅥 | `8571` | 2026-11-02 21:00 | 过滤拼多多广告 |
| [汽水音乐](Plugin/SodaMusic.lpx) | `SodaMusic.lpx` | 去广告 | 可莉🅥 | `4392` | 2026-11-02 21:00 | 过滤汽水音乐广告 |
| [QQ](Plugin/QQ.lpx) | `QQ.lpx` | 功能增强 | 可莉🅥 | `2028` | 2026-11-02 21:00 | QQ链接解锁，解除QQ内访问非白名单之外的地址提示停止访问该页面的限制，并移除跟踪参数。使用前需要清除QQ的缓存数据。 |
| [QQ音乐](Plugin/QQMusic.lpx) | `QQMusic.lpx` | 去广告 | 可莉🅥 | `925` | 2026-11-02 21:00 | 过滤QQ音乐广告 |
| [Reddit](Plugin/Reddit.lpx) | `Reddit.lpx` | 去广告 | xream, 可莉🅥 | `839` | 2026-11-02 21:00 | 过滤应用内推广，阻止NSFW提示。 |
| [Redirect](Plugin/Redirect.lpx) | `Redirect.lpx` | 功能增强 | blackmatrix7 | `9980` | 2026-11-02 21:00 | 针对部分网站进行重定向 |
| [RevenueCat](Plugin/RevenueCat.lpx) | `RevenueCat.lpx` | 解锁会员 | chxm1023, ddgksf2013, Guding88 | `3562` | 2026-11-02 21:00 | RevenueCat系列解锁合集，在设置中选择需要使用的原作者脚本以使用此插件。 |
| [RevenueCat](Plugin/RevenueCat_baby.lpx) | `RevenueCat_baby.lpx` | 解锁会员 | ios151 | `1721` | 2026-11-02 21:00 | 支持解锁RevenueCat、Superwall和Adapty（Adapty需卸载重装后生效）。\n遇到解锁后报错或闪退的 App，可在插件设置中填入名称跳过；默认「-」表示全部 App 解锁。 |
| [瑞幸咖啡](Plugin/LuckinCoffee.lpx) | `LuckinCoffee.lpx` | 去广告 | Sliverkiss, 可莉🅥 | `1641` | 2026-11-02 21:00 | 过滤瑞幸咖啡广告 |
| [Script Hub](Plugin/Script-Hub.lpx) | `Script-Hub.lpx` | 功能增强 | xream, Keywos, CKYB, 小白脸 | `2509` | 2026-11-02 21:00 | 重写 & 规则集转换，使用前请在本插件的详情页面为[PROXY]项分配代理策略。 |
| [什么值得买](Plugin/smzdm.lpx) | `smzdm.lpx` | 去广告 | ZenmoFeiShi, 可莉🅥 | `8778` | 2026-11-02 21:00 | 过滤什么值得买广告 |
| [顺丰速运](Plugin/SF-Express.lpx) | `SF-Express.lpx` | 去广告 | 可莉🅥 | `27582` | 2026-11-02 21:00 | 过滤顺丰速运广告 |
| [Skip Proxy and Real-IP Lists](Plugin/SkipProxy.lpx) | `SkipProxy.lpx` | 功能增强 | mieqq | `1561` | 2026-11-02 21:00 | 跳过部分应用的代理检测 |
| [Soul](Plugin/Soul.lpx) | `Soul.lpx` | 去广告 | ZenmoFeiShi, ishowshu, RuCu6, 可莉🅥 | `11080` | 2026-11-02 21:00 | Soul全面净化 |
| [SourceCode](Plugin/SourceCode.lpx) | `SourceCode.lpx` | 功能增强 | sooyaaabo | `8090` | 2026-11-02 21:00 | 支持浏览器内查看非公开插件源码，支持将插件转换为其他代理客户端所支持的格式。 |
| [Spotify](Plugin/Spotify.lpx) | `Spotify.lpx` | 去广告 | 001ProMax, 可莉🅥 | `1885` | 2026-11-02 21:00 | 过滤Spotify广告，修改插件自定义配置项需要重新登陆方可生效。适用于9.1.14及以下版本。 |
| [Spotify](Plugin/Spotify_CN.lpx) | `Spotify_CN.lpx` | 去广告, 会员解锁 | devchristian1337 | `4540` | 2026-11-10 23:00 | 移除Spotify广告并解锁部分高级功能。音质无法设置为“极高（Very High）”。设置中Protobuf脚本只能启用其中一个，不能同时启用。启用插件后，请重新登录以应用完整配置。 |
| [Sub-Store](Plugin/Sub-Store.lpx) | `Sub-Store.lpx` | 功能增强 | Peng-YM | `2133` | 2026-11-14 00:00 | 高级订阅管理工具。使用前请在本插件的详情页面为[PROXY]项分配代理策略。定时任务默认为每天23点55分，可在插件设置中自定义。定时任务指定时将订阅/文件上传到私有Gist。在前端，叫做'同步'或'同步配置'。 |
| [淘宝](Plugin/TaoBao.lpx) | `TaoBao.lpx` | 去广告 | RuCu6, ishowshu, 可莉🅥 | `3770` | 2026-11-02 21:00 | 过滤淘宝广告 |
| [淘票票](Plugin/TaoPiaoPiao.lpx) | `TaoPiaoPiao.lpx` | 去广告 | 可莉🅥 | `2026` | 2026-11-02 21:00 | 过滤淘票票广告 |
| [Telegram](Plugin/Telegram.lpx) | `Telegram.lpx` | 功能增强 | sooyaaabo | `2544` | 2026-11-02 21:00 | Telegram外部链接跳转，可选目标客户端为Telegram、Swiftgram、Nagram、Turrit、iMe、Nicegram、Lingogram，默认选择Telegram跳转至官方客户端。 |
| [腾讯视频](Plugin/TencentVideo.lpx) | `TencentVideo.lpx` | 去广告 | ZenmoFeiShi | `3435` | 2026-12-02 18:00 | 不负好时光 [不负好广告] |
| [腾讯文档](Plugin/TencentDocs.lpx) | `TencentDocs.lpx` | 去广告 | 可莉🅥 | `837` | 2026-11-02 21:00 | 过滤腾讯文档广告 |
| [TestFlight](Plugin/TestFlight.lpx) | `TestFlight.lpx` | 功能增强 | NobyDa, 可莉🅥 | `1330` | 2026-11-02 21:00 | 解除TestFlight区域限制，以解决安装或更新TestFlight内App时, 提示“APP不可用”问题。\niOS/iPadOS/tvOS 26已禁止TestFlight MitM，请禁用此插件。 |
| [TestFlight Monitor](Plugin/TestFlightMonitor.lpx) | `TestFlightMonitor.lpx` | 功能增强, 定时任务 | fmz200, DecoAri, xream | `2161` | 2026-11-02 21:00 | 1.自动监控TestFlight，手动填写应用APP_ID，一旦有空余名额会自动通知，点击通知即可跳转加入；\n2.自动加入TestFlight，需先获取账号令牌[添加主机名testflight.apple.com]，一旦有空余名额会自动加… |
| [铁路12306](Plugin/Railway12306.lpx) | `Railway12306.lpx` | 去广告 | RuCu6, kokoryh | `1198` | 2026-11-02 21:00 | 过滤铁路12306广告 |
| [UAPI热榜聚合](Plugin/UAPI_HotBoard.lpx) | `UAPI_HotBoard.lpx` | 定时任务 | sooyaaabo | `2253` | 2026-11-02 21:00 | 基于UAPI热榜接口定时推送多平台热榜数据。\n可选填UAPI Token，使用个人密钥将消耗积分。\n可设置热榜平台，建议避免配置过多以减少请求频率。\n可设置榜单条数，默认5条，最大10条。\n支持平台：哔哩哔哩 bilibili、A站… |
| [V2EX](Plugin/V2EX.lpx) | `V2EX.lpx` | 去广告 | ddgksf2013, curtinp118 | `2196` | 2026-11-02 21:00 | 过滤V2EX社区广告；V2EX每日签到，访问V2EX个人主页自动获取保存Cookie。 |
| [VVebo](Plugin/VVebo.lpx) | `VVebo.lpx` | 功能增强 | suiyuran, androidcn | `1790` | 2026-11-02 21:00 | 修复用户主页时间线问题，需禁用[微博]插件和[微博轻享版]插件，以避免本插件不生效。 |
| [网络信息 𝕏](Plugin/Netisp-x.lpx) | `Netisp-x.lpx` | 功能增强 | Keywos, xream | `1824` | 2026-11-02 21:00 | 长按节点进行网络信息查询；支持网络变化时进行查询通知；提供 https://net-lsp-x.com 数据接口；详细参数设置见频道说明：https://t.me/zhetengsha |
| [网易云音乐](Plugin/NeteaseMusic.lpx) | `NeteaseMusic.lpx` | 去广告, 解锁会员 | RuCu6, Keywos, 可莉🅥 | `10936` | 2026-11-25 20:00 | 网易云音乐全面净化，可自定义界面样式。 |
| [王者营地](Plugin/HOK_GameHelper.lpx) | `HOK_GameHelper.lpx` | 去广告 | 可莉🅥 | `1013` | 2026-11-02 21:00 | 过滤王者营地广告 |
| [WebPage](Plugin/WebPage.lpx) | `WebPage.lpx` | 去广告 | RuCu6, kokoryh | `8146` | 2026-12-02 00:00 | 过滤部分网页广告 |
| [微博](Plugin/WeiBo.lpx) | `WeiBo.lpx` | 去广告 | RuCu6, fmz200, zmqcherish, 可莉🅥 | `11876` | 2026-11-02 21:00 | 微博全面净化 |
| [微博](Plugin/WeiBo_ddgksf2013.lpx) | `WeiBo_ddgksf2013.lpx` | 去广告 | ddgksf2013 | `2641` | 2026-11-02 21:00 | 微博增强 |
| [微博轻享版](Plugin/WeiBo_Intl.lpx) | `WeiBo_Intl.lpx` | 去广告 | Keywos, kokoryh, 可莉🅥 | `3752` | 2026-11-02 21:00 | 过滤微博轻享版广告 |
| [微店](Plugin/WeiDian.lpx) | `WeiDian.lpx` | 去广告 | 可莉🅥 | `2578` | 2026-11-02 21:00 | 过滤微店广告 |
| [微信](Plugin/WeChat.lpx) | `WeChat.lpx` | 去广告 | RuCu6, zZPiglet, blackmatrix7, zirawell, 可莉🅥 | `39004` | 2026-11-02 21:00 | 微信公众号、小程序去广告以及微信外部链接解锁 |
| [香港抖音](Plugin/Douyin_HK.lpx) | `Douyin_HK.lpx` | 去广告 | 可莉🅥 | `3266` | 2026-11-02 21:00 | 过滤香港抖音广告 |
| [闲鱼](Plugin/Goofish.lpx) | `Goofish.lpx` | 去广告 | RuCu6, ZenmoFeiShi, ishowshu, 可莉🅥 | `10874` | 2026-11-02 21:00 | 过滤闲鱼广告 |
| [小蚕惠生活](Plugin/XiaoCan.lpx) | `XiaoCan.lpx` | 去广告 | Sliverkiss, 可莉🅥 | `1528` | 2026-11-02 21:00 | 过滤小蚕惠生活广告 |
| [小黑盒](Plugin/XiaoHeiHe.lpx) | `XiaoHeiHe.lpx` | 去广告 | 可莉🅥 | `1014` | 2026-11-02 21:00 | 过滤小黑盒广告 |
| [小红书](Plugin/RedNote.lpx) | `RedNote.lpx` | 去广告 | RuCu6, fmz200, meichiny, 可莉🅥 | `8041` | 2026-11-02 21:00 | 过滤小红书广告，去除水印 |
| [小象超市](Plugin/XiaoxiangSupermarket.lpx) | `XiaoxiangSupermarket.lpx` | 去广告 | 可莉🅥 | `1777` | 2026-11-02 21:00 | 过滤小象超市广告 |
| [小宇宙](Plugin/CosmosFM.lpx) | `CosmosFM.lpx` | 去广告 | mist-whisper | `1965` | 2026-11-02 21:00 | 过滤小宇宙广告 |
| [喜马拉雅](Plugin/HimalayaFM.lpx) | `HimalayaFM.lpx` | 去广告 | 可莉🅥 | `5205` | 2026-11-02 21:00 | 过滤喜马拉雅广告 |
| [XPTV](Plugin/XPTV.lpx) | `XPTV.lpx` | 功能增强 | Yswag | `4244` | 2026-11-02 21:00 | 伪CMS源，安装此插件后在XPTV内添加订阅地址：https://ykusu.ykusu/getJSON/cmsbeta.json |
| [X（Twitter）](Plugin/X_Web.lpx) | `X_Web.lpx` | 去广告 | fmz200, sooyaaabo | `2334` | 2026-11-02 21:00 | 过滤网页版X（Twitter）广告，支持自定义标签。\n所有标签：政治, 股票, 商业, 科学, AI, 加密, 新闻, 金融, 软件, 体育, 科技, 艺术, 电影与电视, 游戏, 橄榄球, 动漫, 旅行, 美食, 棒球, 篮球, 美妆,… |
| [雪球](Plugin/XueQiu.lpx) | `XueQiu.lpx` | 去广告 | 可莉🅥, ddgksf2013 | `4304` | 2026-11-02 21:00 | 过滤雪球广告 |
| [迅雷](Plugin/ThunderCloudDisk.lpx) | `ThunderCloudDisk.lpx` | 去广告, 解锁会员 | 可莉🅥, Marol62926 | `1756` | 2026-11-02 21:00 | 过滤迅雷广告，解锁部分会员功能。 |
| [萤石云视频](Plugin/Ezviz.lpx) | `Ezviz.lpx` | 去广告 | 可莉🅥 | `1539` | 2026-11-02 21:00 | 过滤萤石云视频广告 |
| [银行App](Plugin/Bank.lpx) | `Bank.lpx` | 去广告 | 可莉🅥, fmz200 | `11099` | 2026-11-02 21:00 | 过滤部分银行应用广告 |
| [优酷视频](Plugin/YoukuVideo.lpx) | `YoukuVideo.lpx` | 去广告 | RuCu6, 可莉🅥 | `3800` | 2026-11-02 21:00 | 为好内容 全力以赴 [为好广告 全力以赴] |
| [YouTube](Plugin/YouTube_CN.lpx) | `YouTube_CN.lpx` | 去广告, 功能增强 | devchristian1337 | `11235` | 2026-11-10 23:00 | 移除YouTube应用广告、启用后台播放，并翻译现有字幕轨道（目标语言为zh-CN或en-US；没有字幕的视频无法翻译）。默认仅记录媒体响应头；完整采样可能增加延迟。\n该插件基于devchristian1337的YouTube插件汉化。 |
| [YouTube (Music)](Plugin/YouTube.lpx) | `YouTube.lpx` | 去广告, 功能增强 | Maasea, RuCu6 | `2994` | 2026-11-02 21:00 | 过滤YouTube (Music)广告，增加画中画、字幕翻译、歌词翻译功能，支持后台播放。需要启用QUIC回退保护。不支持tvOS设备。 |
| [掌上英雄联盟](Plugin/LOL_Bible.lpx) | `LOL_Bible.lpx` | 去广告 | 可莉🅥 | `1702` | - | 过滤掌上英雄联盟广告 |
| [知乎](Plugin/ZhiHu.lpx) | `ZhiHu.lpx` | 去广告 | RuCu6, blackmatrix7, 可莉🅥 | `13117` | 2026-11-02 21:00 | 过滤知乎广告 |
| [中国广电](Plugin/ChinaBroadnet.lpx) | `ChinaBroadnet.lpx` | 去广告 | ddgksf2013 | `1195` | 2026-11-02 21:00 | 过滤中国广电广告 |
| [中国联通](Plugin/ChinaUnicom.lpx) | `ChinaUnicom.lpx` | 去广告 | mist-whisper | `2405` | 2026-11-02 21:00 | 过滤中国联通广告 |
| [中国移动](Plugin/ChinaMobile.lpx) | `ChinaMobile.lpx` | 去广告, 功能增强 | ccyykk666, sooyaaabo, MaYIHEI | `8984` | 2026-11-14 23:00 | 过滤中国移动广告，可自定义。\n支持Scripting中国移动小组件（https://www.imarkr.com/api/github/download/MaYIHEI/patch/scripting/cmcc.zip），使用前需获取Co… |
| [转转](Plugin/ZhuanZhuan.lpx) | `ZhuanZhuan.lpx` | 去广告 | ddgksf2013 | `4756` | 2026-11-02 21:00 | 过滤转转广告 |

### 本仓库原有（13 个）

| 插件 | 文件 | 标签 | 作者 | 字节 | 上游更新时间 | 说明 |
|---|---|---|---|---|---|---|
| [CAD快速看图](Plugin/CADReader.lpx) | `CADReader.lpx` | - | @ios151 | `494` | - | CAD快速看图解锁会员 |
| [Google区域搜索重定向](Plugin/Google-Redirect.lpx) | `Google-Redirect.lpx` | - | pangmf | `564` | - | 将Google各地区域名自动重定向至Google主站，并保留完整搜索参数 |
| [极氪汽车签到](Plugin/zeekr.lpx) | `zeekr.lpx` | 签到, Cookie | pangmf | `1114` | - | 打开极氪app自动获取Token，收到通知即成功。 |
| [今日水印相机](Plugin/XCameraAD.lpx) | `XCameraAD.lpx` | - | @ZenMoFiShi | `2351` | - | 今日水印专业版全局关广告开关。转自 TG@ZenMoFiShi |
| [芒果TV会员](Plugin/mgtv.lpx) | `mgtv.lpx` | 会员 | pangmf | `551` | - | 解锁芒果TV会员 |
| [芒果TV去广告](Plugin/MgtvAd.lpx) | `MgtvAd.lpx` | 去广告 | Yu9191 | `6557` | - | 详情看芒果TV「我的」页面最下面「去广告设置」 |
| [PingMe&WeTalk抓取账号参数](Plugin/PingMe%26WeTalk.lpx) | `PingMe&WeTalk.lpx` | 签到, Cookie | pangmf | `1754` | - | 打开PingMe/WeTalk停留1秒后自动获取Token，收到通知即成功。 |
| [扫描全能王](Plugin/CamScanner.lpx) | `CamScanner.lpx` | 会员 | pangmf | `582` | - | 解锁黄金会员 |
| [腾讯视频净化](Plugin/TxVideoAD.lpx) | `TxVideoAD.lpx` | 广告拦截,腾讯视频 | @ZenMoFiShi | `2577` | - | 去除开屏广告、播放前贴/中插广告、底部多余 Tab、我的页顶部广告。转自 TG@ZenMoFiShi |
| [微博助手功能增强](Plugin/WeiboEnhanced.lpx) | `WeiboEnhanced.lpx` | 广告拦截,微博 | ddgksf2013 | `2297` | - | 微博 / 微博国际版全面净化：信息流与热搜推广、开屏广告、评论区推荐、绿洲入口、关注推荐、菜单精简等。 |
| [WPS每日签到](Plugin/wps.lpx) | `wps.lpx` | 签到, Cookie | pangmf | `1278` | - | WPS每日签到+福利中心(打卡/抽奖/会员试用申请/限量爆款领取)+小程序每日打卡(送积分与会员时长) |
| [自用 · Cookie 获取合集](Plugin/Cookie.lpx) | `Cookie.lpx` | 签到, Cookie | pangmf | `4540` | - | 部分app签到脚本获取Cookie |
| [自用 · 签到合集](Plugin/Checkin.lpx) | `Checkin.lpx` | 签到 | 整合版（脚本原作者：m20104600、怎么肥事、ZenMoFeiShi & yaowuliu） | `4097` | - | 三个签到脚本合成一个插件：极氪、PingMe、WeTalk 各一个开关。打开「统一通知」后各脚本不再单独弹通知，每天只发汇总（成功数 / 需重抓 / 失败 + 各自余额与奖励）。 |

## 说明

- 本仓库仅为个人备份与学习维护之用，所有插件版权归各自原作者；上游站声明「禁止在境内平台公开传播、禁止用于商业或非法用途」，请自行遵守。
- 插件内生效的脚本引用（534 处）已全部改写为本仓库 `Script/` 下的镜像脚本，上游删库不影响运行；注释里的禁用规则与出处链接仍保留原始地址。
