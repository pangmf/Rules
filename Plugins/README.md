# 插件列表（Plugins/）

仅个人自用，禁止一切网络分发。

三端插件统一存放在 `Plugins/`，与各客户端主配置隔离。注册表见 `registry/plugins.json`，同步工具见 `sync/README.md`。

- Loon 插件导入：`https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/loon/<文件名>`
- QX 重写订阅：`https://raw.githubusercontent.com/pangmf/Rules/master/Plugins/qx/<文件名>`
- QX 签到 gallery：`Plugins/qx/Checkin.json`、`Plugins/qx/paperclip-checkin.json`

共 172 条。QX kind：native=有上游原版，converted=手工转写，exclusive=QX 独有，none=无法转换（见备注）。

| 名称 | Loon | QX | Egern | 源地址 |
|---|---|---|---|---|
| 1.1.1.1 with WARP | 1.1.1.1.lpx | 1.1.1.1.conf (converted) | none | https://loon.103516.xyz/Plugin/1.1.1.1.lpx |
| 123云盘 | 123Pan.lpx | 123Pan.conf (converted) | none | https://loon.103516.xyz/Plugin/123Pan.lpx |
| 爱回收 | AiHuiShou.lpx | AiHuiShou.conf (converted) | none | https://loon.103516.xyz/Plugin/AiHuiShou.lpx |
| 阿里云盘 | Alipan.lpx | Alipan.conf (converted) | none | https://loon.103516.xyz/Plugin/Alipan.lpx |
| 高德地图 | Amap.lpx | amap.conf (native) | reference | https://loon.103516.xyz/Plugin/Amap.lpx |
| DNS防污染 | Anti-DNS-Leaks.lpx | none | none | https://loon.103516.xyz/Plugin/Anti-DNS-Leaks.lpx |
| AppRaven | AppRaven.lpx | AppRaven.conf (converted) | none | https://loon.103516.xyz/Plugin/AppRaven.lpx |
| AppStore Monitor | AppStoreMonitor.lpx | AppStoreMonitor.json (converted) | none | https://loon.103516.xyz/Plugin/AppStoreMonitor.lpx |
| AppleOS Monitor | AppleOSMonitor.lpx | AppleOSMonitor.json (converted) | none | https://loon.103516.xyz/Plugin/AppleOSMonitor.lpx |
| 阿基米德 | ArchimedesFM.lpx | ArchimedesFM.conf (converted) | none | https://loon.103516.xyz/Plugin/ArchimedesFM.lpx |
| 百度地图 | BaiduMap.lpx | BaiduMap.conf (converted) | none | https://loon.103516.xyz/Plugin/BaiduMap.lpx |
| 百度网盘 | BaiduNetDisk.lpx | BaiduNetdisk.conf (native) | reference | https://loon.103516.xyz/Plugin/BaiduNetDisk.lpx |
| 百度贴吧 | BaiduTieba.lpx | tieba-qx.conf (native) | reference | https://loon.103516.xyz/Plugin/BaiduTieba.lpx |
| 百度文库 | BaiduWenku.lpx | BaiduWenku.conf (converted) | none | https://loon.103516.xyz/Plugin/BaiduWenku.lpx |
| 银行App | Bank.lpx | Bank.conf (converted) | none | https://loon.103516.xyz/Plugin/Bank.lpx |
| 📺 BiliBili: 🛡️ ADBlock | BiliBili.ADBlock.lpx | BiliBili.ADBlock.conf (native) | none | https://github.com/Biliverse/ADBlock/releases/latest/download/BiliBili.ADBlock.plugin |
| 哔哩哔哩 | Bilibili.lpx | Bilibili.conf (converted) | none | https://loon.103516.xyz/Plugin/Bilibili.lpx |
| 哔哩哔哩VIP | Bilibili_VIP.lpx | Bilibili_VIP.conf (converted) | none | https://loon.103516.xyz/Plugin/Bilibili_VIP.lpx |
| 🪐 Biliverse: ⚙️ Enhanced | Biliverse.Enhanced.lpx | Biliverse.Enhanced.conf (native) | none | https://github.com/Biliverse/Enhanced/releases/latest/download/Biliverse.Enhanced.plugin |
| 广告拦截合集 | BlockAds.lpx | BlockAds.conf (converted) | none | https://loon.103516.xyz/Plugin/BlockAds.lpx |
| 波点音乐 | BodianMusic.lpx | BodianMusic.conf (converted) | none | https://loon.103516.xyz/Plugin/BodianMusic.lpx |
| BoxJs | BoxJs.lpx | BoxJS.conf (exclusive) | none | https://loon.103516.xyz/Plugin/BoxJs.lpx |
| CAD快速看图 | CADReader.lpx | CADReader.conf (converted) | reference | https://loon.103516.xyz/Plugin/CADReader.lpx |
| CMS Adblocker | CMS_Adblock.lpx | CMS_Adblock.conf (converted) | none | https://loon.103516.xyz/Plugin/CMS_Adblock.lpx |
| 菜鸟 | CaiNiao.lpx | CainiaoAds.conf (exclusive) | none | https://loon.103516.xyz/Plugin/CaiNiao.lpx |
| 财新 | CaiXin.lpx | CaiXin.conf (converted) | none | https://loon.103516.xyz/Plugin/CaiXin.lpx |
| 扫描全能王 | CamScanner.lpx | CamScanner.conf (converted) | reference | https://loon.103516.xyz/Plugin/CamScanner.lpx |
| 超格教育 | ChaoGeJiaoYu.lpx | ChaoGeJiaoYu.conf (converted) | none | https://loon.103516.xyz/Plugin/ChaoGeJiaoYu.lpx |
| 车来了 | CheLaiLe.lpx | CheLaiLe.conf (converted) | none | https://loon.103516.xyz/Plugin/CheLaiLe.lpx |
| 自用 · 签到合集 | Checkin.lpx | Checkin.json (converted) | reference | https://loon.103516.xyz/Plugin/Checkin.lpx |
| 中国广电 | ChinaBroadnet.lpx | ChinaBroadnet.conf (converted) | none | https://loon.103516.xyz/Plugin/ChinaBroadnet.lpx |
| 中国移动 | ChinaMobile.lpx | ChinaMobile.conf (converted) | reference | https://loon.103516.xyz/Plugin/ChinaMobile.lpx |
| 中国联通 | ChinaUnicom.lpx | ChinaUnicom.conf (converted) | none | https://loon.103516.xyz/Plugin/ChinaUnicom.lpx |
| 彩云天气Pro | ColorfulCloudsWeatherPro.lpx | ColorfulClouds.conf (native) | reference | https://loon.103516.xyz/Plugin/ColorfulCloudsWeatherPro.lpx |
| 自用 · Cookie 获取合集 | Cookie.lpx | Cookie.conf (converted) | reference | https://loon.103516.xyz/Plugin/Cookie.lpx |
| Cookie & Task | CookieTask.lpx | CookieTask.conf (converted) | none | https://loon.103516.xyz/Plugin/CookieTask.lpx |
| 酷安 | CoolApk.lpx | CoolApk.conf (converted) | reference | https://loon.103516.xyz/Plugin/CoolApk.lpx |
| 小宇宙 | CosmosFM.lpx | CosmosFM.conf (converted) | none | https://loon.103516.xyz/Plugin/CosmosFM.lpx |
| 大麦 | DaMai.lpx | DaMai.conf (converted) | none | https://loon.103516.xyz/Plugin/DaMai.lpx |
| 得物 | DeWu.lpx | DeWu.conf (converted) | none | https://loon.103516.xyz/Plugin/DeWu.lpx |
| 滴滴 | DiDi.lpx | DiDi.conf (converted) | none | https://loon.103516.xyz/Plugin/DiDi.lpx |
| 叮咚买菜 | DingDongMaiCai.lpx | DingDongMaiCai.conf (converted) | none | https://loon.103516.xyz/Plugin/DingDongMaiCai.lpx |
| 豆瓣 | DouBan.lpx | DouBan.conf (converted) | none | https://loon.103516.xyz/Plugin/DouBan.lpx |
| 香港抖音 | Douyin_HK.lpx | Douyin_HK.conf (converted) | none | https://loon.103516.xyz/Plugin/Douyin_HK.lpx |
| 萤石云视频 | Ezviz.lpx | Ezviz.conf (converted) | none | https://loon.103516.xyz/Plugin/Ezviz.lpx |
| 帆书 | FanShu.lpx | FanShu.conf (converted) | none | https://loon.103516.xyz/Plugin/FanShu.lpx |
| 粉笔 | FenBi.lpx | FenBi.conf (converted) | none | https://loon.103516.xyz/Plugin/FenBi.lpx |
| Forward | Forward.lpx | Forward.conf (converted) | none | https://loon.103516.xyz/Plugin/Forward.lpx |
| 盒马 | Freshippo.lpx | Freshippo.conf (converted) | none | https://loon.103516.xyz/Plugin/Freshippo.lpx |
| GLaDOS | GLaDOS.lpx | GLaDOS.conf (converted) | none | https://loon.103516.xyz/Plugin/GLaDOS.lpx |
| GitHub | GitHub.lpx | GitHub.conf (converted) | none | https://loon.103516.xyz/Plugin/GitHub.lpx |
| 闲鱼 | Goofish.lpx | goofish.conf (native) | reference | https://loon.103516.xyz/Plugin/Goofish.lpx |
| Google区域搜索重定向 | Google-Redirect.lpx | Google-Redirect.conf (converted) | reference | https://loon.103516.xyz/Plugin/Google-Redirect.lpx |
| Google | Google.lpx | Google.conf (converted) | none | https://loon.103516.xyz/Plugin/Google.lpx |
| 王者营地 | HOK_GameHelper.lpx | HOK_GameHelper.conf (converted) | none | https://loon.103516.xyz/Plugin/HOK_GameHelper.lpx |
| 虎扑 | HUPU.lpx | hupu.conf (native) | reference | https://loon.103516.xyz/Plugin/HUPU.lpx |
| 喜马拉雅 | HimalayaFM.lpx | HimalayaFM.conf (converted) | none | https://loon.103516.xyz/Plugin/HimalayaFM.lpx |
| IPA Manager | IPAManager.lpx | IPAManager.conf (converted) | none | https://loon.103516.xyz/Plugin/IPAManager.lpx |
| IPPure | IPPure.lpx | IPPure.json (converted) | none | https://loon.103516.xyz/Plugin/IPPure.lpx |
| 爱奇艺 | IQIYI.lpx | iQIYI.conf (native) | reference | https://loon.103516.xyz/Plugin/IQIYI.lpx |
| 爱奇艺体育 | IQIYI_Ssports.lpx | IQIYI_Ssports.conf (converted) | none | https://loon.103516.xyz/Plugin/IQIYI_Ssports.lpx |
| IT之家 | IThome.lpx | IThome.conf (converted) | none | https://loon.103516.xyz/Plugin/IThome.lpx |
| 京东 | JingDong.lpx | JD.conf (native) | reference | https://loon.103516.xyz/Plugin/JingDong.lpx |
| 京东外卖 | JingdongWaimai.lpx | JingdongWaimai.conf (converted) | none | https://loon.103516.xyz/Plugin/JingdongWaimai.lpx |
| 金山文档 | KDocs.lpx | KDocs.conf (converted) | none | https://loon.103516.xyz/Plugin/KDocs.lpx |
| Keep | Keep.lpx | Keep.conf (converted) | none | https://loon.103516.xyz/Plugin/Keep.lpx |
| 酷我音乐 | KuwoMusic.lpx | KuwoMusic.conf (converted) | none | https://loon.103516.xyz/Plugin/KuwoMusic.lpx |
| 快手 | Kwai.lpx | Kwai.conf (converted) | none | https://loon.103516.xyz/Plugin/Kwai.lpx |
| 掌上英雄联盟 | LOL_Bible.lpx | LOL_Bible.conf (converted) | none | https://loon.103516.xyz/Plugin/LOL_Bible.lpx |
| Listenify | Listenify.lpx | Listenify.conf (converted) | none | https://loon.103516.xyz/Plugin/Listenify.lpx |
| Loon Gallery | LoonGallery.lpx | LoonGallery.conf (converted) | none | https://loon.103516.xyz/Plugin/LoonGallery.lpx |
| 本机开发服务回环 | Loopback.lpx | none | none | https://loon.103516.xyz/Plugin/Loopback.lpx |
| 瑞幸咖啡 | LuckinCoffee.lpx | LuckinCoffee.conf (converted) | none | https://loon.103516.xyz/Plugin/LuckinCoffee.lpx |
| 美团App 12.67.403 | MT.lpx | MT.conf (native) | none | https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/loon/meituan/MT.lpx |
| 马蜂窝 | MaFengWo.lpx | MaFengWo.conf (converted) | none | https://loon.103516.xyz/Plugin/MaFengWo.lpx |
| 埋堆堆 | MaiDuiDui.lpx | MaiDuiDui.conf (converted) | none | https://loon.103516.xyz/Plugin/MaiDuiDui.lpx |
| 芒果TV | MangoTV.lpx | MangoTV.conf (converted) | none | https://loon.103516.xyz/Plugin/MangoTV.lpx |
| 美柚 | MeetYou.lpx | MeetYou.conf (converted) | reference | https://loon.103516.xyz/Plugin/MeetYou.lpx |
| 美团 | MeiTuan.lpx | MeiTuan.conf (converted) | none | https://loon.103516.xyz/Plugin/MeiTuan.lpx |
| 芒果TV去广告 | MgtvAd.lpx | MgtvAd.conf (converted) | reference | https://loon.103516.xyz/Plugin/MgtvAd.lpx |
| 咪咕视频 | MiguVideo.lpx | MiguVideo.conf (converted) | none | https://loon.103516.xyz/Plugin/MiguVideo.lpx |
| MyBlockAds | MyBlockAds.lpx | MyBlockAds.conf (converted) | none | https://loon.103516.xyz/Plugin/MyBlockAds.lpx |
| 网易云音乐 | NeteaseMusic.lpx | NeteaseMusic.conf (converted) | none | https://loon.103516.xyz/Plugin/NeteaseMusic.lpx |
| 网络信息 𝕏 | Netisp-x.lpx | Netisp-x.conf (converted) | none | https://loon.103516.xyz/Plugin/Netisp-x.lpx |
| 九号出行 | Ninebot.lpx | Ninebot.conf (converted) | none | https://loon.103516.xyz/Plugin/Ninebot.lpx |
| NodeSeek & DeepFlood | NodeSeek.lpx | NodeSeek.conf (converted) | none | https://loon.103516.xyz/Plugin/NodeSeek.lpx |
| 节点检测工具 𝕂 | NodeTools.lpx | NodeTools.json (converted) | none | https://loon.103516.xyz/Plugin/NodeTools.lpx |
| PandaTV | PandaTV.lpx | PandaTV.conf (converted) | none | https://loon.103516.xyz/Plugin/PandaTV.lpx |
| 拼多多 | PinDuoDuo.lpx | Pinduoduo.conf (native) | reference | https://loon.103516.xyz/Plugin/PinDuoDuo.lpx |
| PingMe&WeTalk抓取账号参数 | PingMe&WeTalk.lpx | PingMe&WeTalk.conf (converted) | none | https://loon.103516.xyz/Plugin/PingMe&WeTalk.lpx |
| QQ | QQ.lpx | QQ.conf (converted) | none | https://loon.103516.xyz/Plugin/QQ.lpx |
| QQ音乐 | QQMusic.lpx | QQMusic_remove_ads.conf (converted) | none | https://loon.103516.xyz/Plugin/QQMusic.lpx |
| QQ音乐去广告 | QQMusic_remove_ads.lpx | QQMusic_remove_ads.conf (converted) | reference | https://kelee.one/Tool/Loon/Lpx/QQMusic_remove_ads.lpx |
| 和风天气 | QWeather.lpx | QWeather.conf (converted) | none | https://loon.103516.xyz/Plugin/QWeather.lpx |
| 夸克 | QuarkBrowser.lpx | QuarkBrowser.conf (converted) | none | https://loon.103516.xyz/Plugin/QuarkBrowser.lpx |
| 夸克扫描王 | QuarkScanKing.lpx | QuarkScanKing.conf (converted) | none | https://loon.103516.xyz/Plugin/QuarkScanKing.lpx |
| 铁路12306 | Railway12306.lpx | Railway12306.conf (converted) | none | https://loon.103516.xyz/Plugin/Railway12306.lpx |
| 小红书 | RedNote.lpx | Xiaohongshu.conf (native) | reference | https://loon.103516.xyz/Plugin/RedNote.lpx |
| Reddit | Reddit.lpx | Reddit.conf (converted) | none | https://loon.103516.xyz/Plugin/Reddit.lpx |
| Redirect | Redirect.lpx | Redirect.conf (converted) | none | https://loon.103516.xyz/Plugin/Redirect.lpx |
| RevenueCat | RevenueCat.lpx | RevenueCat.conf (converted) | reference | https://loon.103516.xyz/Plugin/RevenueCat.lpx |
| RevenueCat | RevenueCat_baby.lpx | RevenueCat_baby.conf (converted) | none | https://loon.103516.xyz/Plugin/RevenueCat_baby.lpx |
| 顺丰速运 | SF-Express.lpx | SF-Express.conf (converted) | none | https://loon.103516.xyz/Plugin/SF-Express.lpx |
| Script Hub | Script-Hub.lpx | script-hub.conf (native) | none | https://loon.103516.xyz/Plugin/Script-Hub.lpx |
| 墨鱼手记页一键添加插件 | ScriptHub_ddgksf.lpx | ScriptHub_ddgksf.conf (converted) | none | https://ddgksf2013.top/module/ScriptHub.Loon.plugin |
| Skip Proxy and Real-IP Lists | SkipProxy.lpx | none | none | https://loon.103516.xyz/Plugin/SkipProxy.lpx |
| 汽水音乐 | SodaMusic.lpx | SodaMusic.conf (converted) | none | https://loon.103516.xyz/Plugin/SodaMusic.lpx |
| Soul | Soul.lpx | Soul.conf (converted) | none | https://loon.103516.xyz/Plugin/Soul.lpx |
| SourceCode | SourceCode.lpx | SourceCode.conf (converted) | none | https://loon.103516.xyz/Plugin/SourceCode.lpx |
| Spotify | Spotify.lpx | Spotify.conf (native) | none | https://loon.103516.xyz/Plugin/Spotify.lpx |
| Spotify | Spotify_CN.lpx | Spotify_CN.conf (converted) | reference | https://loon.103516.xyz/Plugin/Spotify_CN.lpx |
| 墨鱼去开屏2.0 | StartUpAds.lpx | StartUpAds.conf (native) | none | https://loon.103516.xyz/Plugin/StartUpAds.lpx |
| 流媒体解锁测试 | StreamingMedia.lpx | StreamingMedia.conf (converted) | none | https://loon.103516.xyz/Plugin/StreamingMedia.lpx |
| Sub-Store | Sub-Store.lpx | Sub-Store.conf (converted) | none | https://loon.103516.xyz/Plugin/Sub-Store.lpx |
| 淘宝 | TaoBao.lpx | taobao.conf (native) | reference | https://loon.103516.xyz/Plugin/TaoBao.lpx |
| 淘票票 | TaoPiaoPiao.lpx | TaoPiaoPiao.conf (converted) | none | https://loon.103516.xyz/Plugin/TaoPiaoPiao.lpx |
| 飞猪旅行 | TaobaoTravel.lpx | TaobaoTravel.conf (converted) | none | https://loon.103516.xyz/Plugin/TaobaoTravel.lpx |
| Telegram | Telegram.lpx | Telegram.conf (converted) | none | https://loon.103516.xyz/Plugin/Telegram.lpx |
| 腾讯文档 | TencentDocs.lpx | TencentDocs.conf (converted) | none | https://loon.103516.xyz/Plugin/TencentDocs.lpx |
| 腾讯视频 | TencentVideo.lpx | TencentVideo.conf (converted) | none | https://loon.103516.xyz/Plugin/TencentVideo.lpx |
| TestFlight | TestFlight.lpx | TestFlight.conf (converted) | none | https://loon.103516.xyz/Plugin/TestFlight.lpx |
| TestFlight Monitor | TestFlightMonitor.lpx | TestFlightMonitor.conf (converted) | none | https://loon.103516.xyz/Plugin/TestFlightMonitor.lpx |
| 迅雷 | ThunderCloudDisk.lpx | ThunderCloudDisk.conf (converted) | none | https://loon.103516.xyz/Plugin/ThunderCloudDisk.lpx |
| 腾讯视频净化 | TxVideoAD.lpx | TxvideoAD.conf (native) | reference | https://loon.103516.xyz/Plugin/TxVideoAD.lpx |
| UAPI热榜聚合 | UAPI_HotBoard.lpx | UAPI_HotBoard.json (converted) | none | https://loon.103516.xyz/Plugin/UAPI_HotBoard.lpx |
| 航旅纵横 | Umetrip.lpx | Umetrip.conf (converted) | none | https://loon.103516.xyz/Plugin/Umetrip.lpx |
| V2EX | V2EX.lpx | V2EX.conf (converted) | none | https://loon.103516.xyz/Plugin/V2EX.lpx |
| VVebo | VVebo.lpx | VVebo.conf (converted) | none | https://loon.103516.xyz/Plugin/VVebo.lpx |
| 看理想 | Vistopia.lpx | Vistopia.conf (converted) | none | https://loon.103516.xyz/Plugin/Vistopia.lpx |
| 微信 | WeChat.lpx | WeChat.conf (converted) | reference | https://loon.103516.xyz/Plugin/WeChat.lpx |
| WebPage | WebPage.lpx | WebPage.conf (converted) | none | https://loon.103516.xyz/Plugin/WebPage.lpx |
| 微博 | WeiBo.lpx | WeiBo.conf (converted) | none | https://loon.103516.xyz/Plugin/WeiBo.lpx |
| 微博轻享版 | WeiBo_Intl.lpx | WeiBo_Intl.conf (converted) | none | https://loon.103516.xyz/Plugin/WeiBo_Intl.lpx |
| 微博 | WeiBo_ddgksf2013.lpx | WeiBo_ddgksf2013.conf (converted) | none | https://loon.103516.xyz/Plugin/WeiBo_ddgksf2013.lpx |
| 微店 | WeiDian.lpx | WeiDian.conf (converted) | none | https://loon.103516.xyz/Plugin/WeiDian.lpx |
| 微博助手功能增强 | WeiboEnhanced.lpx | WeiboEnhanced.conf (native) | reference | https://loon.103516.xyz/Plugin/WeiboEnhanced.lpx |
| 今日水印相机 | XCameraAD.lpx | XCameraAD.conf (converted) | reference | https://loon.103516.xyz/Plugin/XCameraAD.lpx |
| XPTV | XPTV.lpx | XPTV.conf (converted) | none | https://loon.103516.xyz/Plugin/XPTV.lpx |
| X（Twitter） | X_Web.lpx | X_Web.conf (converted) | none | https://loon.103516.xyz/Plugin/X_Web.lpx |
| 小蚕惠生活 | XiaoCan.lpx | XiaoCan.conf (converted) | none | https://loon.103516.xyz/Plugin/XiaoCan.lpx |
| 小黑盒 | XiaoHeiHe.lpx | XiaoHeiHe.conf (converted) | none | https://loon.103516.xyz/Plugin/XiaoHeiHe.lpx |
| 小象超市 | XiaoxiangSupermarket.lpx | XiaoxiangSupermarket.conf (converted) | none | https://loon.103516.xyz/Plugin/XiaoxiangSupermarket.lpx |
| 雪球 | XueQiu.lpx | XueQiu.conf (converted) | none | https://loon.103516.xyz/Plugin/XueQiu.lpx |
| YouTube (Music) | YouTube.lpx | youtube.conf (native) | reference | https://loon.103516.xyz/Plugin/YouTube.lpx |
| YouTube | YouTube_CN.lpx | YouTube_CN.conf (converted) | none | https://loon.103516.xyz/Plugin/YouTube_CN.lpx |
| 优酷视频 | YoukuVideo.lpx | Youku.conf (native) | reference | https://loon.103516.xyz/Plugin/YoukuVideo.lpx |
| 知乎 | ZhiHu.lpx | Zhihu.conf (native) | reference | https://loon.103516.xyz/Plugin/ZhiHu.lpx |
| 转转 | ZhuanZhuan.lpx | ZhuanZhuan.conf (converted) | none | https://loon.103516.xyz/Plugin/ZhuanZhuan.lpx |
| 本机开发服务回环 | dev-loopback.lpx | none | none | https://raw.githubusercontent.com/ios151/Rewrite/refs/heads/main/dev-loopback/modules/dev-loopback.lpx |
|  iRingo: 🌤 WeatherKit | iRingo.WeatherKit.lpx | iRingo.WeatherKit.conf (native) | none | https://github.com/NSRingo/WeatherKit/releases/latest/download/iRingo.WeatherKit.lpx |
| iRingo:WeatherKit | iRingo_WeatherKit.lpx | iRingo.WeatherKit.conf (native) | none | https://loon.103516.xyz/Plugin/iRingo_WeatherKit.lpx |
| iTunes | iTunes.lpx | iTunes.conf (converted) | reference | https://loon.103516.xyz/Plugin/iTunes.lpx |
| iTunes | iTunes_baby.lpx | iTunes_baby.conf (converted) | none | https://loon.103516.xyz/Plugin/iTunes_baby.lpx |
| 芒果TV会员 | mgtv.lpx | mgtv.conf (native) | none | https://loon.103516.xyz/Plugin/mgtv.lpx |
| 米游社 | miHoYoBBS.lpx | miHoYoBBS.conf (converted) | none | https://loon.103516.xyz/Plugin/miHoYoBBS.lpx |
| Paperclip · 签到合集 | paperclip-checkin.lpx | paperclip-checkin.json (converted) | none | https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/loon/paperclip-checkin/paperclip-checkin.lpx |
| Paperclip · Cookie 抓取合集 | paperclip-cookie.lpx | paperclip-cookie.conf (converted) | none | https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/loon/paperclip-cookie/paperclip-cookie.lpx |
| 什么值得买 | smzdm.lpx | SmzdmAds.conf (exclusive) | none | https://loon.103516.xyz/Plugin/smzdm.lpx |
| WPS每日签到 | wps.lpx | wps.conf (converted) | none | https://loon.103516.xyz/Plugin/wps.lpx |
| 网易云音乐去广告 | wyy.lpx | wyy.conf (native) | none | https://raw.githubusercontent.com/Yu9191/NeteasemusicAd/main/wyy.lpx |
| 极氪汽车签到 | zeekr.lpx | zeekr.conf (converted) | none | https://loon.103516.xyz/Plugin/zeekr.lpx |
| 彩云天气净化 | none | CaiYunAds.conf (exclusive) | none | https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/CaiYunAds.conf |
| 番茄小说去广告 | none | FanQieNovel.conf (exclusive) | none | https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/split/partF/FanQieNovel.snippet |
| Fimo会员解锁 | none | Fimo.conf (exclusive) | none | https://ddgksf2013.top/scripts/fimo.vip.js |
| CoolApk | none | KuAn.conf (exclusive) | none | https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/KuAn.snippet |
| MeetYou | none | MeiYouAds.conf (exclusive) | none | https://ddgksf2013.top/rewrite/MeiYouAds.conf |
| P站会员 | none | PornHub.conf (exclusive) | none | https://raw.githubusercontent.com/yqc007/QuantumultX/master/PornHubPremiumCrack.js |
| WeChat | none | UnblockURLinWeChat.conf (exclusive) | none | https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/Function/UnblockURLinWeChat.conf |
| XCameraAD | none | xhey-ad-clean.conf (exclusive) | none | https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/xhey-ad-clean.snippet |
| Almanac.yaml | none | none | exclusive |  |
| ChinaMobile.yaml | none | none | exclusive |  |
| Oil_Widget.yaml | none | none | exclusive |  |
