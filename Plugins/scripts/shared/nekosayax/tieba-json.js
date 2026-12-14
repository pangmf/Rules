// 百度贴吧去广告 JSON 处理（nekosayax 版手工转写）
// 源自 Egern module Tieba.AdBlock.yaml 的 response_jq 规则（nekosayax, app2smile, ZenmoFeiShi），
// QX 无 jq 原生对应，故逐条用 JS 实现同一逻辑；Loon 版仅个人页一条走本脚本（带参数），其余走 response.json.jq。
// 参数（Loon Argument 传入，QX 无参数时取上游默认值 false）：
//   hide_auxiliary: 隐藏辅助功能；hide_vip_banner: 隐藏成为贴吧会员

const arg = typeof $argument !== "undefined" && $argument ? $argument : {};
const hideAuxiliary = String(arg.hide_auxiliary) === "true";
const hideVipBanner = String(arg.hide_vip_banner) === "true";

function isArr(v) { return Array.isArray(v); }
function clearGoodsInfo(appList) {
  if (isArr(appList)) {
    appList.forEach((item) => {
      if (item && isArr(item.goods_info) && item.goods_info.length > 0) item.goods_info = [];
    });
  }
}
function filterThreadList(obj) {
  if (isArr(obj.thread_list) && obj.thread_list.length > 0) {
    obj.thread_list = obj.thread_list.filter((item) => !(item && item.ala_info != null));
  }
}

let body = $response.body;
try {
  const url = $request.url;
  const obj = JSON.parse(body);

  if (/\/c\/f\/ad\/getSplashAd$/.test(url)) {
    if (obj.error_code === 0) { obj.error_code = 2230209; obj.data = null; }
  } else if (/\/tiebaads\/commonbatch\?[^#]*adcmd=/.test(url)) {
    if (obj.error_code === 0 && obj.res && isArr(obj.res.ad) && obj.res.ad.length > 0) obj.res.ad = [];
  } else if (/\/c\/f\/pb\/picpage$/.test(url)) {
    if (isArr(obj.recom_live_list) && obj.recom_live_list.length > 0) obj.recom_live_list = [];
  } else if (/\/c\/s\/sync$/.test(url)) {
    if (obj.floating_icon) obj.floating_icon = null;
    if (obj.advertisement_config && obj.advertisement_config.advertisement_str) obj.advertisement_config = null;
    if (obj.cloud_control_data_info && obj.cloud_control_data_info.common_config &&
        obj.cloud_control_data_info.common_config.external_abtest_switch) {
      obj.cloud_control_data_info.common_config.external_abtest_switch = null;
    }
    if (obj.config && isArr(obj.config.switch)) {
      const adSwitches = ["platform_csj_init", "platform_ks_init", "platform_gdt_init",
        "platform_baidu_bqt_init", "platform_jy_init", "platform_ubix_init",
        "platform_hw_init", "ad_baichuan_open"];
      obj.config.switch.forEach((item) => {
        if (item && adSwitches.includes(item.name) && item.type !== "0") item.type = "0";
      });
    }
    if (obj.screen_fill_data_result) {
      ["screen_fill_advertisement_bear_switch", "screen_fill_advertisement_plj_cpc_switch",
       "screen_fill_advertisement_plj_switch"].forEach((k) => {
        if (obj.screen_fill_data_result[k] === "1") obj.screen_fill_data_result[k] = "0";
      });
    }
    if (obj.ad_stlog_switch === "1") obj.ad_stlog_switch = "0";
    if (obj.lcs_strategy && obj.lcs_strategy.conn_conf === "0") obj.lcs_strategy.conn_conf = "1";
    if (isArr(obj.index_tab_info)) obj.index_tab_info = obj.index_tab_info.filter((i) => i && i.show_type !== "1");
    if (isArr(obj.new_index_tab_info)) obj.new_index_tab_info = obj.new_index_tab_info.filter((i) => i && i.show_type !== "1");
  } else if (/\/c\/f\/frs\/page$/.test(url)) {
    if (isArr(obj.live_fuse_forum) && obj.live_fuse_forum.length > 0) obj.live_fuse_forum = [];
    if (obj.activityhead && obj.activityhead.is_ad) obj.activityhead = {};
    filterThreadList(obj);
    if (obj.forum && obj.forum.banner_list) clearGoodsInfo(obj.forum.banner_list.app);
  } else if (/\/c\/f\/frs\/threadlist$/.test(url)) {
    if (obj.banner_list) clearGoodsInfo(obj.banner_list.app);
  } else if (/\/c\/f\/pb\/page$/.test(url)) {
    if (obj.recom_ala_info && obj.recom_ala_info.live_id) obj.recom_ala_info = null;
    if (isArr(obj.post_list) && obj.post_list.length > 0) {
      obj.post_list.forEach((item) => { if (item && item.outer_item) item.outer_item = null; });
    }
    if (obj.banner_list) {
      clearGoodsInfo(obj.banner_list.app);
      const pb = obj.banner_list.pb_banner_ad;
      if (pb && isArr(pb.goods_info) && pb.goods_info.length > 0) pb.goods_info = [];
    }
  } else if (/\/c\/f\/excellent\/personalized$/.test(url)) {
    if (obj.banner_list) clearGoodsInfo(obj.banner_list.app);
    filterThreadList(obj);
    if (obj.live_answer) obj.live_answer = null;
  } else if (/\/c\/f\/frs\/generalTabList$/.test(url)) {
    clearGoodsInfo(obj.app_list);
  } else if (/\/c\/u\/user\/profile$/.test(url)) {
    if (hideVipBanner) delete obj.vip_banner;
    delete obj.duxiaoman_entry;
    delete obj.duxiaoman;
    delete obj.finance_tab;
    if (isArr(obj.custom_grid)) obj.custom_grid = obj.custom_grid.filter((i) => i && i.title !== "游戏大厅");
    if (isArr(obj.zone_info)) {
      obj.zone_info = obj.zone_info.filter((i) => i && i.type !== "game" && i.type !== "commerce" &&
        i.type !== "banner" && (!hideAuxiliary || i.type !== "auxiliary_func"));
      obj.zone_info.forEach((zone) => {
        if (zone.common_func) {
          ["common_func_other", "common_func_other_new"].forEach((k) => {
            if (isArr(zone.common_func[k])) {
              zone.common_func[k] = zone.common_func[k].filter((i) => i && i.name !== "兑换商城" &&
                i.name !== "印记中心" && !/贴贝/.test(i.name || ""));
            }
          });
        }
      });
    }
  } else if (/\/c\/f\/sidebar\/home$/.test(url)) {
    delete obj.game_center;
    delete obj.task_list;
    delete obj.vip_banner;
    delete obj.aiapps;
  } else if (/\/c\/f\/forum\/getForumAlbum$/.test(url)) {
    obj.forum_album = [];
  }

  body = JSON.stringify(obj);
} catch (e) {
  // 解析失败时原样返回，不破坏响应
}
$done({ body });
