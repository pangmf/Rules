const ITEMS = [
  { k: "signAll", n: "每日自动签到" },
  { k: "hideVideoPost", n: "屏蔽推荐页视频帖" },
  { k: "hideTopMaterial", n: "隐藏首页顶栏有料" },
  { k: "hideTopLive", n: "隐藏首页顶栏直播" },
  { k: "hideSearchWord", n: "隐藏搜索框热词" },
  { k: "hideRank", n: "隐藏搜索页热榜" },
  { k: "hideQuickAccess", n: "隐藏搜索页快捷访问" },
  { k: "hideSearchHot", n: "隐藏搜索结果页实时热点" },
  { k: "hideGuessLike", n: "隐藏搜索结果页猜你还想搜" },
  { k: "hideRelatedUser", n: "隐藏搜索结果页相关用户" },
  { k: "hideSearchMiniApp", n: "隐藏搜索结果页小应用" },
  { k: "hideBang", n: "隐藏进吧页吧单来袭" },
  { k: "hideForumHead", n: "隐藏吧主页聊天频道与标签" },
  { k: "hideRecForum", n: "隐藏吧内热门吧推荐" },
  { k: "hideHotTopic", n: "隐藏吧内热点" },
  { k: "hideHotDiscuss", n: "隐藏吧内吧友热议" },
  { k: "hideDailyTopic", n: "隐藏吧内每日话题" },
  { k: "hideAux", n: "隐藏我的页辅助功能" },
  { k: "hideProfilePromo", n: "隐藏我的页推广入口" },
  { k: "hideCommonFunc", n: "隐藏我的页常用功能" },
  { k: "hideSidebarPromo", n: "隐藏侧栏推广入口" },
  { k: "hideSidebarTools", n: "隐藏侧栏社区工具" },
  { k: "hideSidebarAssets", n: "隐藏侧栏社区资产" },
  { k: "hideSidebarLeisure", n: "隐藏侧栏休闲娱乐" }
];
const SETTINGS_KEY = "TiebaConfig";
const url = $request.url;
let args = {};
try { const a = $argument || {}; args = { signAll: a["每日自动签到"], hideVideoPost: a["屏蔽推荐页视频帖"], hideTopMaterial: a["隐藏首页顶栏有料"], hideTopLive: a["隐藏首页顶栏直播"], hideSearchWord: a["隐藏搜索框热词"], hideRank: a["隐藏搜索页热榜"], hideQuickAccess: a["隐藏搜索页快捷访问"], hideSearchHot: a["隐藏搜索结果页实时热点"], hideGuessLike: a["隐藏搜索结果页猜你还想搜"], hideRelatedUser: a["隐藏搜索结果页相关用户"], hideSearchMiniApp: a["隐藏搜索结果页小应用"], hideBang: a["隐藏进吧页吧单来袭"], hideForumHead: a["隐藏吧主页聊天频道与标签"], hideRecForum: a["隐藏吧内热门吧推荐"], hideHotTopic: a["隐藏吧内热点"], hideHotDiscuss: a["隐藏吧内吧友热议"], hideDailyTopic: a["隐藏吧内每日话题"], hideAux: a["隐藏我的页辅助功能"], hideProfilePromo: a["隐藏我的页推广入口"], hideCommonFunc: a["隐藏我的页常用功能"], hideSidebarPromo: a["隐藏侧栏推广入口"], hideSidebarTools: a["隐藏侧栏社区工具"], hideSidebarAssets: a["隐藏侧栏社区资产"], hideSidebarLeisure: a["隐藏侧栏休闲娱乐"] }; } catch (e) {}
let saved = {};
try { const raw = $persistentStore.read(SETTINGS_KEY); if (raw) saved = JSON.parse(raw); } catch (e) {}
const cur = {};
for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : (args[it.k] === undefined ? 1 : args[it.k])) ? 1 : 0;

if (typeof $response !== "undefined" && $response.body) {
  let obj = null;
  try { const rawBody = $response.body; obj = JSON.parse(typeof rawBody === "string" ? rawBody : new TextDecoder().decode(rawBody)); } catch (e) {}
  if (!obj) { $done({}); }
  else if (url.includes("/c/s/sync")) {
    if (obj.floating_icon) obj.floating_icon = null;
    if (obj.advertisement_config && obj.advertisement_config.advertisement_str) obj.advertisement_config = null;
    if (obj.cloud_control_data_info && obj.cloud_control_data_info.common_config && obj.cloud_control_data_info.common_config.external_abtest_switch) obj.cloud_control_data_info.common_config.external_abtest_switch = null;
    if (obj.config && Array.isArray(obj.config.switch)) for (const s of obj.config.switch) if (["platform_csj_init", "platform_ks_init", "platform_gdt_init", "platform_baidu_bqt_init", "platform_jy_init", "platform_ubix_init", "platform_hw_init", "ad_baichuan_open"].includes(s.name) && s.type !== "0") s.type = "0";
    if (obj.screen_fill_data_result) {
      if (obj.screen_fill_data_result.screen_fill_advertisement_bear_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_bear_switch = "0";
      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch = "0";
      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_switch = "0";
    }
    if (obj.ad_stlog_switch === "1") obj.ad_stlog_switch = "0";
    if (obj.lcs_strategy && obj.lcs_strategy.conn_conf === "0") obj.lcs_strategy.conn_conf = "1";
    if (Array.isArray(obj.index_tab_info)) obj.index_tab_info = obj.index_tab_info.filter(t => t.show_type !== "1" && t.activity_scene_id == null);
    if (Array.isArray(obj.new_index_tab_info)) obj.new_index_tab_info = obj.new_index_tab_info.filter(t => t.show_type !== "1");
    for (const key of ["index_tab_info", "new_index_tab_info"]) if (Array.isArray(obj[key])) for (const t of obj[key]) {
      if (cur.hideTopMaterial && t.tab_code === "material") t.tab_name = " ";
      if (cur.hideTopLive && t.tab_code === "live") t.tab_name = " ";
    }
    $done({ body: JSON.stringify(obj) });
  } else if (url.includes("/c/u/user/profile")) {
    if (obj.vip_banner && typeof obj.vip_banner === "object") {
      const entry = "https://tieba.baidu.com/tbpure/settings";
      obj.vip_banner.title = "贴吧 Lite";
      obj.vip_banner.sub_title = "点击管理各开关";
      obj.vip_banner.sub_title_list = ["点击管理各开关"];
      obj.vip_banner.button_lable = "打开";
      obj.vip_banner.url = entry;
      obj.vip_banner.button_url = entry;
    }
    if (cur.hideProfilePromo) {
      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab; delete obj.namoaixud_entry; delete obj.recom_naws_list;
      if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid.filter(g => g.type !== 58);
    }
    if (Array.isArray(obj.zone_info)) {
      obj.zone_info = obj.zone_info.filter(z => !(cur.hideProfilePromo && (z.type === "game" || z.type === "commerce" || z.type === "banner")) && !(cur.hideAux && z.type === "auxiliary_func") && !(cur.hideCommonFunc && z.type === "common_func"));
      if (cur.hideProfilePromo) for (const z of obj.zone_info) {
        if (z.common_func) {
          for (const key of ["common_func_other", "common_func_other_new"]) {
            if (Array.isArray(z.common_func[key])) z.common_func[key] = z.common_func[key].filter(f => !["tiebei", "icon", "user_task", "user_task_new"].includes(f.type));
          }
        }
      }
    }
    $done({ body: JSON.stringify(obj) });
  } else if (url.includes("/c/f/forum/forumGuide")) {
    if (cur.hideBang) obj.hot_search = [];
    $done({ body: JSON.stringify(obj) });
  } else if (url.includes("/c/f/forum/getForumAlbum")) {
    if (cur.hideBang) obj.forum_album = [];
    $done({ body: JSON.stringify(obj) });
  } else if (url.includes("/c/f/forum/gethistoryforum")) {
    if (cur.hideQuickAccess && /(?:^|&)subapp_type=tieba(?:&|$)/.test($request.body || "")) obj.history_forum = [];
    $done({ body: JSON.stringify(obj) });
  } else if (url.includes("/mo/q/search/multsearch")) {
    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur.hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user") && !(cur.hideSearchMiniApp && c.cardInfo === "aiapps"));
    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list)) for (const c of obj.data.card_list) { const em = c.data && c.data.exactMatch; if (em) { delete em.aiapps_list; delete em.shop_info; } }
    $done({ body: JSON.stringify(obj) });
  } else if (url.includes("/mo/q/search/startPage")) {
    if (cur.hideRank && obj.data) { obj.data.rank_tab_conf = []; obj.data.list = []; }
    $done({ body: JSON.stringify(obj) });
  } else if (url.includes("/c/f/sidebar/home")) {
    if (cur.hideSidebarPromo) { delete obj.game_center; delete obj.task_list; delete obj.vip_banner; delete obj.aiapps; }
    if (obj.tools && typeof obj.tools === "object") {
      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
      const hiddenClasses = [];
      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur.hideSidebarPromo && promoTitles.includes(t.title));
      for (const key of ["all_tools_list", "yunying_tools_list"]) if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key].filter(t => !dropTool(t));
      if (Array.isArray(obj.tools.show_tools_list)) {
        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !hiddenClasses.includes(g.class_name));
        for (const g of obj.tools.show_tools_list) if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(t => !dropTool(t));
        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array.isArray(g.tools_list) || g.tools_list.length);
      }
    }
    $done({ body: JSON.stringify(obj) });
  } else if (url.includes("/c/f/frs/frsBottom")) {
    delete obj.card_activity;
    delete obj.friend_forum;
    if (obj.business_promot?.is_ad) delete obj.business_promot;
    if (obj.activityhead?.is_ad) delete obj.activityhead;
    if (Array.isArray(obj.area_data)) obj.area_data = obj.area_data.filter(a => a.area_type !== "activity-card" && a.area_type !== "core-card" && !(cur.hideForumHead && (a.area_type === "chat-channel-card" || a.area_type === "forum-bang-card")));
    if (cur.hideForumHead && obj.frs_bottom) delete obj.frs_bottom.frs_chatroom;
    $done({ body: JSON.stringify(obj) });
  } else if (url.includes("/c/f/search/discover")) {
    if (cur.hideSearchWord && obj.data) obj.data.discover_list = [];
    $done({ body: JSON.stringify(obj) });
  } else if (url.includes("/mo/q/search/getRankList")) {
    if (cur.hideRank && obj.data) obj.data.list = [];
    $done({ body: JSON.stringify(obj) });
  } else {
    $done({});
  }
} else {
  $done({});
}
