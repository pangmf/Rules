# Quantumult X 重写插件（与 Egern 对齐）

本目录镜像 Egern `modules` 对应的 Quantumult X 重写插件：源站有 QX 原版的复制源版，无原版的手工转写 Loon 版（ScriptHub 不支持转 QX），同功能版接受功能缩水。引用脚本按 `Scripts/<作者>/` 分类镜像，插件内生效引用已改写为本仓库地址。Almanac、Oil_Widget 两个 Egern 小组件 QX 无对应形态，未迁移。

## 同步维护

手动同步，不启用自动同步：

```bash
python3 QuantumultX/sync_qx.py           # 检查并写入有变化的条目
python3 QuantumultX/sync_qx.py --check   # 只检查，不写入
```

清单 `../qx-plugins.json` 记录每条的来源、类型（native/same/extracted/manual/gallery/unique）、校验值与脚本映射。手工转写条目不自动生成，源 Loon 插件变化时同步脚本报告漂移，需人工重转。同步不自动修改 `QuantumultX.conf`，配置切换单独提交。

## paperclip 签到任务仓库

`paperclip-checkin.json` 是 QX task gallery，配置无法声明订阅，需手动添加：在 Quantumult X 任务列表中添加订阅，地址：

```
https://raw.githubusercontent.com/pangmf/Rules/master/QuantumultX/Rewrite/paperclip-checkin.json
```

镜像内 43 条任务默认禁用，Cookie 需先用对应抓包脚本获取。

## 对齐组（Egern 顺序）

| 插件 | 文件 | 类型 | 启用 | 源地址 |
|---|---|---|---|---|
| Almanac 岁时黄历 | `—（task_local/去除）` | removed | 是 | — |
| Oil_Widget 油价 | `—（task_local/去除）` | removed | 是 | — |
| Cookie 合集 | `Cookie.conf` | manual | 否 | https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/Cookie.lpx |
| Checkin 合集 | `—（task_local/去除）` | task | 否 | https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/Checkin.lpx |
| paperclip-cookie | `paperclip-cookie.conf` | manual | 否 | https://raw.githubusercontent.com/MaYIHEI/paperclip/main/loon/paperclip-cookie/paperclip-cookie.lpx |
| paperclip-checkin | `paperclip-checkin.json` | gallery | 否 | https://raw.githubusercontent.com/MaYIHEI/paperclip/main/qx/paperclip-checkin/paperclip-checkin.json |
| Google-Redirect | `Google-Redirect.conf` | manual | 是 | https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/Google-Redirect.lpx |
| iRingo WeatherKit | `iRingo.WeatherKit.conf` | native | 是 | https://github.com/NSRingo/WeatherKit/releases/latest/download/iRingo.WeatherKit.snippet |
| iTunes | `iTunes.conf` | extracted | 是 | https://raw.githubusercontent.com/chxm1023/Script_X/main/Collections.conf |
| RevenueCat | `RevenueCat.conf` | extracted | 是 | https://raw.githubusercontent.com/chxm1023/Script_X/main/Collections.conf |
| Spotify_CN | `Spotify.conf` | same | 是 | https://raw.githubusercontent.com/app2smile/rules/master/module/spotify.conf |
| CamScanner | `CamScanner.conf` | manual | 是 | https://raw.githubusercontent.com/pangmf/Rules/master/Loon/Plugin/CamScanner.lpx |
| CADReader | `CADReader.conf` | extracted | 是 | https://raw.githubusercontent.com/ios151/Rewrite/main/cad.js |
| Biliverse Enhanced | `Biliverse.Enhanced.conf` | native | 是 | https://github.com/Biliverse/Enhanced/releases/latest/download/Biliverse.Enhanced.snippet |
| BiliBili ADBlock | `BiliBili.ADBlock.conf` | native | 是 | https://github.com/Biliverse/ADBlock/releases/latest/download/BiliBili.ADBlock.snippet |
| WeiboEnhanced | `WeiboAds.conf` | native | 是 | https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/WeiboAds.conf |
| MT 美团 | `MT.conf` | native | 是 | https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/MT.snippet |
| ColorfulCloudsWeatherPro | `ColorfulClouds.conf` | same | 是 | https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/caiyun.snippet |
| CoolApk | `KuAn.conf` | native | 是 | https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/KuAn.snippet |
| XCameraAD | `xhey-ad-clean.conf` | native | 是 | https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/xhey-ad-clean.snippet |
| WeChat | `UnblockURLinWeChat.conf` | same | 是 | https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/Function/UnblockURLinWeChat.conf |
| BaiduNetDisk | `BaiduNetdisk.conf` | same | 是 | https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partB/BaiduNetdisk.snippet |
| ChinaMobile | `ChinaMobile.conf` | extracted | 是 | https://raw.githubusercontent.com/Yuheng0101/X/main/Scripts/ChinaMobile/NoAds.js |
| Amap | `amap.conf` | native | 是 | https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/amap.snippet |
| YouTube | `youtube.conf` | native | 是 | https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/youtube.snippet |
| ZhiHu | `Zhihu.conf` | same | 是 | https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partZ/Zhihu.snippet |
| RedNote | `Xiaohongshu.conf` | native | 是 | https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partX/Xiaohongshu.snippet |
| MeetYou | `MeiYouAds.conf` | native | 是 | https://ddgksf2013.top/rewrite/MeiYouAds.conf |
| HUPU | `hupu.conf` | native | 是 | https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/hupu.snippet |
| BaiduTieba | `tieba-qx.conf` | native | 是 | https://raw.githubusercontent.com/app2smile/rules/master/module/tieba-qx.conf |
| wyy 网易云 | `wyy.conf` | native | 是 | https://raw.githubusercontent.com/Yu9191/NeteasemusicAd/main/wyy.quanx.conf |
| QQMusic_remove_ads | `QQMusic_remove_ads.conf` | manual | 是 | https://kelee.one/Tool/Loon/Lpx/QQMusic_remove_ads.lpx |
| PinDuoDuo | `Pinduoduo.conf` | native | 是 | https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/Pinduoduo.snippet |
| JingDong | `JD.conf` | same | 是 | https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partJ/JD.com.snippet |
| TaoBao | `taobao.conf` | native | 是 | https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/taobao.snippet |
| Goofish | `goofish.conf` | native | 是 | https://raw.githubusercontent.com/ishowshu/qx/main/rewrite/goofish.snippet |
| IQIYI | `iQIYI.conf` | same | 是 | https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partA/iQIYI.snippet |
| YoukuVideo | `Youku.conf` | same | 是 | https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partY/Youku.snippet |
| TxVideoAD | `TxvideoAD.conf` | native | 是 | https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/TxvideoAD.snippet |
| MgtvAd | `mgtv.conf` | native | 是 | https://raw.githubusercontent.com/Yu9191/MgtvAd/main/mgtv.quanx.conf |
| StartUpAds | `StartUpAds.conf` | native | 是 | https://ddgksf2013.top/rewrite/StartUpAds.conf |
| ScriptHub | `script-hub.conf` | native | 是 | https://raw.githubusercontent.com/Script-Hub-Org/Script-Hub/main/modules/script-hub.qx.conf |

## QX 独有保留组

| 插件 | 文件 | 启用 | 源地址 |
|---|---|---|---|
| Fimo会员解锁 | `Fimo.conf` | 是 | https://ddgksf2013.top/scripts/fimo.vip.js |
| P站会员 | `PornHub.conf` | 是 | https://raw.githubusercontent.com/yqc007/QuantumultX/master/PornHubPremiumCrack.js |
| 彩云天气净化 | `CaiYunAds.conf` | 是 | https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/CaiYunAds.conf |
| 菜鸟去广告 | `CainiaoAds.conf` | 是 | https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/CainiaoAds.conf |
| 什么值得买去广告 | `SmzdmAds.conf` | 是 | https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/SmzdmAds.conf |
| 番茄小说去广告 | `FanQieNovel.conf` | 是 | https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partF/FanQieNovel.snippet |
| BoxJS | `BoxJS.conf` | 是 | https://raw.githubusercontent.com/chavyleung/scripts/master/box/rewrite/boxjs.rewrite.quanx.conf |

另有 rewrite_local 脚本（淘票票、豆瓣）与流媒体解锁查询脚本镜像于 `Scripts/` 对应作者目录。

## 说明

- 图标、主页、业务 API 与 B 站官方 SDK 保留外链；ScriptHub parser 模板字符串保留上游地址。
- 同功能版（Spotify、彩云、WeChat、百度网盘、知乎、京东、爱奇艺、优酷等）功能窄于 Egern/Loon 版，见清单 notes。
- Cookie/paperclip-cookie 抓包合集无逐条开关，整条禁用，抓取时临时启用、抓完停用。
