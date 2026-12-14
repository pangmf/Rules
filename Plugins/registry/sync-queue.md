# 上游入队清单

Pan 新发的上游登记于此：日期、地址、说明。审计报告确认后再同步/转换入库，
完成后标记日期与提交号。

| 日期 | 上游地址 | 说明 | 状态 |
|---|---|---|---|
| 2026-12-14 | xingjiu29/Dianping、Damai、Taobao | 大众点评/大麦/淘宝去广告（杏九） | 已入库：Loon 原版+脚本镜像+QX 转写，注册表 175 条 |
| 2026-12-14 | Hey-sayiwanna/JDPure.qx.conf；ZenmoFeiShi TxvideoAD/MT/xhey-ad-clean | 京东去广告 QX 原版；后三者仓库已有同版 | JDPure 已入库（QX native+Loon 转写+Egern reference）；后三者核对已存在未重复添加 |
| 2026-12-14 | fmz200 待判断 5 条（瑞幸/芒果TV/咪咕视频/微博/大众点评） | QX 原版替换与否 | Pan 决定不替换，维持现有转写版/杏九版 |
| 2026-12-14 | nekosayax/neko.hub Egern/Tieba.AdBlock.yaml | 百度贴吧去广告（nekosayax，Egern 原生） | 已入库：Egern 原版镜像+脚本镜像，Loon/QX 手工转写，注册表 176 条 |
| 2026-12-14 | Yu9191/MgtvAd（mgtv.lpx / mgtv.quanx.conf / mgtv.sgmodule / mgtv.stoverride） | 芒果TV去广告上游更新（Pan 指定） | 已更新：Loon 与脚本核对与上游一致仅改源登记，QX 转写版换原版（去分区头+脚本镜像引用）；Surge/Stash 地址登记备查不入库 |
| 2026-12-14 | 芒果TV QX 误登记清理（Pan 确认） | qx/mgtv.conf 实为 Yu9191 去广告原版、登记在会员条目下 | 已清理：QuantumultX.conf 改指 MgtvAd.conf（tag 芒果TV去广告@Yu9191，启用不变），会员条目补 QX 手工转写版复用 mgtv.conf 文件名，kind native→converted，QX 计数 native 55 / converted 113 |
| 2026-12-14 | ddgksf2013.top/rewrite/WeiboEnhanced.conf | 微博两条目全合并（Pan 确认接受失去 QX 国际版备选） | 已合并：保留微博助手功能增强一条，删 WeiBo_ddgksf2013 条目及三端文件，注册表 175 条；源站按 UA 放行，探测/同步须带 Quantumult X/Loon UA；QX 脚本核正为新版镜像 |
