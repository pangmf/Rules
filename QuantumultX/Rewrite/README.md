# Quantumult X 重写插件列表

下表按来源分组完整列出本目录中的全部 47 个重写文件（与 Egern 对齐组 40 个 + QX 独有保留组 7 个），点击插件名打开文件；`QuantumultX.conf` 中有上游源地址且可达的插件直接引用源地址，手工转写/抽取的引用本仓库镜像地址 `https://raw.githubusercontent.com/pangmf/Rules/master/QuantumultX/Rewrite/<文件名>`。引用脚本按 `Scripts/<作者>/` 分类镜像，插件内生效引用已改写为本仓库地址。

“源插件地址”列为插件的原始来源地址；无 QX 原版的为手工转写 Loon 版（ScriptHub 不支持转 QX），同功能版接受功能缩水，类型标注在说明列。“上游更新时间”列为镜像抓取日期。同步维护见 [Quantumult X 使用手册](../README.md)。

返回 [Quantumult X 使用手册](../README.md)。

### 与 Egern 对齐组（40 个）

| 插件 | 文件 | 标签 | 作者 | 字节 | 上游更新时间 | 源插件地址 | 说明 |
|---|---|---|---|---|---|---|---|
| [Cookie 合集](Cookie.conf) | `Cookie.conf` | 签到, Cookie | pangmf | `3976` | 2026-12-11 | [raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin...](https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/Cookie.lpx) | 部分app签到脚本获取Cookie（Quantumult X 手工转写版） |
| [paperclip-cookie](paperclip-cookie.conf) | `paperclip-cookie.conf` | 签到, Cookie | MaYIHEI | `10309` | 2026-12-11 | [raw.githubusercontent.com/MaYIHEI/paperclip/main/loon/pap...](https://raw.githubusercontent.com/MaYIHEI/paperclip/main/loon/paperclip-cookie/paperclip-cookie.lpx) | 抓取 paperclip 全部在用签到脚本的 Cookie（Quantumult X 手工转写版）。进要用的 App 或小程序页面，收到获取成功通知后停用本重写，避免一直解密这些域名。 |
| [自用 · 签到合集](Checkin.json) | `Checkin.json` | 任务仓库, 签到 | pangmf | `2288` | 2026-12-11 | [raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin...](https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/Checkin.lpx) | 极氪 / PingMe / WeTalk 签到 + 统一通知汇总的 QX 任务仓库（手工转写自 Loon 版 Checkin.lpx）：3 条签到 + 11:30 汇总默认启用，21:00 晚间汇总默认禁用，另含手动汇总；Cookie 先用 Cookie 合集抓取 |
| [paperclip-checkin](paperclip-checkin.json) | `paperclip-checkin.json` | 任务仓库 | MaYIHEI | `12103` | 2026-12-11 | [raw.githubusercontent.com/MaYIHEI/paperclip/main/qx/paper...](https://raw.githubusercontent.com/MaYIHEI/paperclip/main/qx/paperclip-checkin/paperclip-checkin.json) | 任务仓库（本镜像补统一通知汇总：43 条签到带 #merge=true + 11:30 签到汇总与手动汇总，QX 原版无汇总、与 Loon 原版对齐） |
| [Google-Redirect](Google-Redirect.conf) | `Google-Redirect.conf` | 手工转写 | pangmf | `1232` | 2026-12-11 | [raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin...](https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/Google-Redirect.lpx) | 将Google各地区域名自动重定向至Google主站，并保留完整搜索参数（Quantumult X 手工转写版） |
| [iRingo WeatherKit](iRingo.WeatherKit.conf) | `iRingo.WeatherKit.conf` |  iRingo | NSRingo | `2178` | 2026-12-11 | [github.com/NSRingo/WeatherKit/releases/latest/download/iR...](https://github.com/NSRingo/WeatherKit/releases/latest/download/iRingo.WeatherKit.snippet) | iOS 18 & macOS 15 & watchOS 11\n1.解锁全部天气功能\n2.修改空气质量数据\n3.修改下一小时降水数据\n4.修改天气数据\n5.修改天气预警数据（QX 原版） |
| [iTunes](iTunes.conf) | `iTunes.conf` | 合集抽取 | chxm1023 | `346` | 2026-12-11 | [raw.githubusercontent.com/chxm1023/Script_X/main/Collecti...](https://raw.githubusercontent.com/chxm1023/Script_X/main/Collections.conf) | iTunes系列解锁（提取自 chxm1023 App解锁合集 Collections.conf）（合集抽取） |
| [RevenueCat](RevenueCat.conf) | `RevenueCat.conf` | 合集抽取 | chxm1023 | `616` | 2026-12-11 | [raw.githubusercontent.com/chxm1023/Script_X/main/Collecti...](https://raw.githubusercontent.com/chxm1023/Script_X/main/Collections.conf) | RevenueCat系列解锁（提取自 chxm1023 App解锁合集 Collections.conf）（合集抽取） |
| [Spotify_CN](Spotify.conf) | `Spotify.conf` | 同功能版 | app2smile | `1112` | 2026-12-11 | [raw.githubusercontent.com/app2smile/rules/master/module/s...](https://raw.githubusercontent.com/app2smile/rules/master/module/spotify.conf) | 同功能版，功能窄于 Loon 版 |
| [CamScanner](CamScanner.conf) | `CamScanner.conf` | 会员 | pangmf | `1021` | 2026-12-11 | [raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin...](https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/CamScanner.lpx) | 解锁黄金会员（Quantumult X 手工转写版） |
| [CADReader](CADReader.conf) | `CADReader.conf` | 合集抽取 | ios151 | `361` | 2026-12-11 | [raw.githubusercontent.com/ios151/Rewrite/main/cad.js](https://raw.githubusercontent.com/ios151/Rewrite/main/cad.js) | CADReader 解锁（提取自 ios151/Rewrite cad.js 头部注释段）（合集抽取） |
| [Biliverse Enhanced](Biliverse.Enhanced.conf) | `Biliverse.Enhanced.conf` | 🪐 Biliverse | Biliverse | `3648` | 2026-12-11 | [github.com/Biliverse/Enhanced/releases/latest/download/Bi...](https://github.com/Biliverse/Enhanced/releases/latest/download/Biliverse.Enhanced.snippet) | 哔哩哔哩：增强模式\n中国站功能增强及UI自定义（QX 原版） |
| [BiliBili ADBlock](BiliBili.ADBlock.conf) | `BiliBili.ADBlock.conf` | 🪐 Biliverse | Biliverse | `6341` | 2026-12-11 | [github.com/Biliverse/ADBlock/releases/latest/download/Bil...](https://github.com/Biliverse/ADBlock/releases/latest/download/BiliBili.ADBlock.snippet) | 哔哩哔哩：去广告\n自定义去除APP内界面元素（QX 原版） |
| [WeiboEnhanced](WeiboEnhanced.conf) | `WeiboEnhanced.conf` | QX 原版 | ddgksf2013 | `2806` | 2026-12-11 | [ddgksf2013.top/rewrite/WeiboEnhanced.conf](https://ddgksf2013.top/rewrite/WeiboEnhanced.conf) | QX 原版 |
| [MT 美团](MT.conf) | `MT.conf` | QX 原版 | ZenmoFeiShi | `3674` | 2026-12-11 | [raw.githubusercontent.com/ZenmoFeiShi/Qx/main/MT.snippet](https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/MT.snippet) | QX 原版 |
| [ColorfulCloudsWeatherPro](ColorfulClouds.conf) | `ColorfulClouds.conf` | 同功能版 | ishowshu | `986` | 2026-12-11 | [raw.githubusercontent.com/ishowshu/qx/main/rewrite/caiyun...](https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/caiyun.snippet) | 简单屏蔽一些广告（同功能版） |
| [CoolApk](KuAn.conf) | `KuAn.conf` | QX 原版 | ZenmoFeiShi | `2009` | 2026-12-11 | [raw.githubusercontent.com/ZenmoFeiShi/Qx/main/KuAn.snippet](https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/KuAn.snippet) | QX 原版 |
| [XCameraAD](xhey-ad-clean.conf) | `xhey-ad-clean.conf` | QX 原版 | ZenmoFeiShi | `2351` | 2026-12-11 | [raw.githubusercontent.com/ZenmoFeiShi/Qx/main/xhey-ad-cle...](https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/xhey-ad-clean.snippet) | 今日水印专业版3.0.186全局关广告开关、TopOn/百度/快手/CLL广告请求拦截。作者：TG@ZenMoFiShi（QX 原版） |
| [WeChat](UnblockURLinWeChat.conf) | `UnblockURLinWeChat.conf` | 同功能版 | ddgksf2013 | `699` | 2026-12-11 | [raw.githubusercontent.com/ddgksf2013/Rewrite/master/Funct...](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/Function/UnblockURLinWeChat.conf) | 同功能子集（同功能版） |
| [BaiduNetDisk](BaiduNetdisk.conf) | `BaiduNetdisk.conf` | 同功能版 | fmz200 | `1769` | 2026-12-11 | [raw.githubusercontent.com/fmz200/wool_scripts/main/Quantu...](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partB/BaiduNetdisk.snippet) | 某些APP要清除缓存或者重新安装拦截广告才会生效！（同功能版） |
| [ChinaMobile](ChinaMobile.conf) | `ChinaMobile.conf` | 合集抽取 | Yuheng0101 | `1674` | 2026-12-11 | [raw.githubusercontent.com/Yuheng0101/X/main/Scripts/China...](https://raw.githubusercontent.com/Yuheng0101/X/main/Scripts/ChinaMobile/NoAds.js) | 广告移不动：去除肉眼可见的广告（提取自 Yuheng0101/X Scripts/ChinaMobile/NoAds.js 头部段）（合集抽取） |
| [Amap](amap.conf) | `amap.conf` | QX 原版 | ishowshu | `7202` | 2026-12-11 | [raw.githubusercontent.com/ishowshu/qx/main/rewrite/amap.s...](https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/amap.snippet) | 去除广告，整理维护Rucu6弃用qx后的规则（QX 原版） |
| [YouTube](youtube.conf) | `youtube.conf` | QX 原版 | ishowshu | `2157` | 2026-12-11 | [raw.githubusercontent.com/ishowshu/qx/main/rewrite/youtub...](https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/youtube.snippet) | 移除广告（QX 原版） |
| [ZhiHu](Zhihu.conf) | `Zhihu.conf` | 同功能版 | fmz200 | `5312` | 2026-12-11 | [raw.githubusercontent.com/fmz200/wool_scripts/main/Quantu...](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partZ/Zhihu.snippet) | 某些APP要清除缓存或者重新安装拦截广告才会生效！（同功能版） |
| [RedNote](Xiaohongshu.conf) | `Xiaohongshu.conf` | QX 原版 | fmz200 | `4502` | 2026-12-11 | [raw.githubusercontent.com/fmz200/wool_scripts/main/Quantu...](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partX/Xiaohongshu.snippet) | 某些APP要清除缓存或者重新安装拦截广告才会生效！（QX 原版） |
| [MeetYou](MeiYouAds.conf) | `MeiYouAds.conf` | QX 原版 | ddgksf2013 | `1488` | 2026-12-11 | [ddgksf2013.top/rewrite/MeiYouAds.conf](https://ddgksf2013.top/rewrite/MeiYouAds.conf) | QX 原版 |
| [HUPU](hupu.conf) | `hupu.conf` | QX 原版 | ishowshu | `2321` | 2026-12-11 | [raw.githubusercontent.com/ishowshu/qx/main/rewrite/hupu.s...](https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/hupu.snippet) | 移除广告（QX 原版） |
| [BaiduTieba](tieba-qx.conf) | `tieba-qx.conf` | QX 原版 | app2smile | `1031` | 2026-12-11 | [raw.githubusercontent.com/app2smile/rules/master/module/t...](https://raw.githubusercontent.com/app2smile/rules/master/module/tieba-qx.conf) | QX 原版 |
| [wyy 网易云](wyy.conf) | `wyy.conf` | QX 原版 | Yu9191 | `4531` | 2026-12-11 | [raw.githubusercontent.com/Yu9191/NeteasemusicAd/main/wyy....](https://raw.githubusercontent.com/Yu9191/NeteasemusicAd/main/wyy.quanx.conf) | QX 原版 |
| [QQMusic_remove_ads](QQMusic_remove_ads.conf) | `QQMusic_remove_ads.conf` | 去广告 | kelee | `1285` | 2026-12-11 | [kelee.one/Tool/Loon/Lpx/QQMusic_remove_ads.lpx](https://kelee.one/Tool/Loon/Lpx/QQMusic_remove_ads.lpx) | 过滤QQ音乐广告（Quantumult X 手工转写版） |
| [PinDuoDuo](Pinduoduo.conf) | `Pinduoduo.conf` | QX 原版 | ZenmoFeiShi | `1382` | 2026-12-11 | [raw.githubusercontent.com/ZenmoFeiShi/Qx/main/Pinduoduo.s...](https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/Pinduoduo.snippet) | QX 原版 |
| [JingDong](JD.conf) | `JD.conf` | 同功能版 | fmz200 | `1450` | 2026-12-11 | [raw.githubusercontent.com/fmz200/wool_scripts/main/Quantu...](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partJ/JD.com.snippet) | 某些APP要清除缓存或者重新安装拦截广告才会生效！（同功能版） |
| [TaoBao](taobao.conf) | `taobao.conf` | QX 原版 | ishowshu | `928` | 2026-12-11 | [raw.githubusercontent.com/ishowshu/qx/main/rewrite/taobao...](https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/taobao.snippet) | 移除开屏（QX 原版） |
| [Goofish](goofish.conf) | `goofish.conf` | QX 原版 | ishowshu | `6030` | 2026-12-11 | [raw.githubusercontent.com/ishowshu/qx/main/rewrite/goofis...](https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/goofish.snippet) | 去除首页、个人页、搜索页、搜索结果页、关注页、消息页及商品详情页的推广和广告（QX 原版） |
| [IQIYI](iQIYI.conf) | `iQIYI.conf` | 同功能版 | fmz200 | `5444` | 2026-12-11 | [raw.githubusercontent.com/fmz200/wool_scripts/main/Quantu...](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partA/iQIYI.snippet) | 某些APP要清除缓存或者重新安装拦截广告才会生效！（同功能版） |
| [YoukuVideo](Youku.conf) | `Youku.conf` | 同功能版 | fmz200 | `4644` | 2026-12-11 | [raw.githubusercontent.com/fmz200/wool_scripts/main/Quantu...](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partY/Youku.snippet) | 某些APP要清除缓存或者重新安装拦截广告才会生效！（同功能版） |
| [TxVideoAD](TxvideoAD.conf) | `TxvideoAD.conf` | QX 原版 | ZenmoFeiShi | `1248` | 2026-12-11 | [raw.githubusercontent.com/ZenmoFeiShi/Qx/main/TxvideoAD.s...](https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/TxvideoAD.snippet) | 去除开屏广告、视频播放前广告、底部的多余 tap 栏、我的页面美化、我的界面顶部广告（QX 原版） |
| [MgtvAd](mgtv.conf) | `mgtv.conf` | QX 原版 | Yu9191 | `3687` | 2026-12-11 | [raw.githubusercontent.com/Yu9191/MgtvAd/main/mgtv.quanx.conf](https://raw.githubusercontent.com/Yu9191/MgtvAd/main/mgtv.quanx.conf) | QX 原版 |
| [StartUpAds](StartUpAds.conf) | `StartUpAds.conf` | QX 原版 | ddgksf2013 | `62137` | 2026-12-11 | [ddgksf2013.top/rewrite/StartUpAds.conf](https://ddgksf2013.top/rewrite/StartUpAds.conf) | QX 原版 |
| [ScriptHub](script-hub.conf) | `script-hub.conf` | QX 原版 | Script-Hub-Org | `552` | 2026-12-11 | [raw.githubusercontent.com/Script-Hub-Org/Script-Hub/main/...](https://raw.githubusercontent.com/Script-Hub-Org/Script-Hub/main/modules/script-hub.qx.conf) | 官方 QX 版；parser 模板保留上游（QX 原版） |

### QX 独有保留组（7 个）

| 插件 | 文件 | 标签 | 作者 | 字节 | 上游更新时间 | 源插件地址 | 说明 |
|---|---|---|---|---|---|---|---|
| [Fimo会员解锁](Fimo.conf) | `Fimo.conf` | 合集抽取 | ddgksf2013 | `332` | 2026-12-11 | [ddgksf2013.top/scripts/fimo.vip.js](https://ddgksf2013.top/scripts/fimo.vip.js) | Fimo Pro 会员解锁 2025.12.07 V1.0.6（提取自 ddgksf2013 fimo.vip.js 头注释段）（合集抽取） |
| [P站会员](PornHub.conf) | `PornHub.conf` | 合集抽取 | yqc007 | `431` | 2026-12-11 | [raw.githubusercontent.com/yqc007/QuantumultX/master/PornH...](https://raw.githubusercontent.com/yqc007/QuantumultX/master/PornHubPremiumCrack.js) | PornHub Unlock Premium 网页版本 2.0.1，更新时间 2022-03-09（提取自 yqc007/QuantumultX PornHubPremiumCrack.js 头注释段）（合集抽取） |
| [彩云天气净化](CaiYunAds.conf) | `CaiYunAds.conf` | QX 独有 | ddgksf2013 | `3509` | 2026-12-11 | [raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlo...](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/CaiYunAds.conf) | QX 独有 |
| [菜鸟去广告](CainiaoAds.conf) | `CainiaoAds.conf` | QX 独有 | ddgksf2013 | `3419` | 2026-12-11 | [raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlo...](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/CainiaoAds.conf) | QX 独有 |
| [什么值得买去广告](SmzdmAds.conf) | `SmzdmAds.conf` | QX 独有 | ddgksf2013 | `3502` | 2026-12-11 | [raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlo...](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/SmzdmAds.conf) | QX 独有 |
| [番茄小说去广告](FanQieNovel.conf) | `FanQieNovel.conf` | QX 独有 | fmz200 | `2709` | 2026-12-11 | [raw.githubusercontent.com/fmz200/wool_scripts/main/Quantu...](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partF/FanQieNovel.snippet) | 某些APP要清除缓存或者重新安装拦截广告才会生效！（QX 独有） |
| [BoxJS](BoxJS.conf) | `BoxJS.conf` | QX 独有 | chavyleung | `236` | 2026-12-11 | [raw.githubusercontent.com/chavyleung/scripts/master/box/r...](https://raw.githubusercontent.com/chavyleung/scripts/master/box/rewrite/boxjs.rewrite.quanx.conf) | QX 独有 |

## 说明

- `Checkin.json` 是自用签到合集的 QX task gallery（手工转写自 `Loon/Plugin/Checkin.lpx`），配置无法声明订阅，需手动添加：在 Quantumult X 任务列表中添加订阅，地址 `https://raw.githubusercontent.com/pangmf/Rules/master/QuantumultX/Rewrite/Checkin.json`；共 6 条任务，启用状态与 Loon 版开关默认一致（极氪 / PingMe / WeTalk 签到与 11:30 汇总启用，21:00 晚间汇总禁用，手动汇总为 event-interaction）。Cookie 先启用 Cookie 合集重写抓取（极氪 / PingMe / WeTalk 各打开点一下），抓完停用；`QuantumultX.conf` `[task_local]` 内的同名任务已删除，只保留本订阅一份。QX 版脚本适配：`Scripts/pangmf/pingme.js` 主体为 Loon API，QX 镜像版加了兼容垫片（映射到 `$prefs` / `$task.fetch` / `$notify`），`zeekr.js` 的汇总状态登记补了 `$prefs` 回退；sync_qx.py 同步上游脚本会覆盖这两处适配，同步后需重新加回。
- `paperclip-checkin.json` 是 QX task gallery，配置无法声明订阅，需手动添加：在 Quantumult X 任务列表中添加订阅，地址 `https://raw.githubusercontent.com/pangmf/Rules/master/QuantumultX/Rewrite/paperclip-checkin.json`；镜像内 45 条任务默认禁用（43 条签到带 `#merge=true` 统一通知参数 + 11:30 签到汇总 + 手动汇总，QX 原版无汇总、本镜像按 Loon 原版补齐，`sync_qx.py` 同步时自动保留）；启用任意签到任务时请同时启用「签到汇总」，否则通知被抑制又没有汇总。Cookie 需先用对应抓包脚本获取。
- Almanac 岁时黄历、Oil_Widget 油价两个 Egern 小组件 QX 无对应形态，未迁移。另有 rewrite_local 脚本（淘票票、豆瓣）与流媒体解锁查询脚本镜像于 `Scripts/` 对应作者目录。
- 图标、主页、业务 API 与 B 站官方 SDK 保留外链；ScriptHub parser 模板字符串保留上游地址。
- 同功能版（Spotify、彩云、WeChat、百度网盘、知乎、京东、爱奇艺、优酷等）功能窄于 Egern/Loon 版，见清单 notes。
- Cookie/paperclip-cookie 抓包合集无逐条开关，整条禁用，抓取时临时启用、抓完停用。
- 手工同步，不启用自动同步：`python3 QuantumultX/sync_qx.py`（`--check` 只检查）；清单 `../qx-plugins.json` 记录每条的来源、类型、校验值与脚本映射，手工转写条目上游变化时报告漂移、需人工重转，同步不自动修改 `QuantumultX.conf`。
- 本仓库仅为个人备份与学习维护之用，所有插件版权归各自原作者。
