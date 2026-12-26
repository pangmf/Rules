(function () {
  const isRequestPhase = typeof $response === "undefined" || !$response;
  const url = ($request && $request.url) ? $request.url : "";
  const lowerUrl = url.toLowerCase();

  function getReqHeader(name) {
    const hdrs = $request && $request.headers;
    if (!hdrs || typeof hdrs !== "object") return "";
    const ln = name.toLowerCase();
    for (const k in hdrs) {
      if (String(k).toLowerCase() === ln) return String(hdrs[k] || "");
    }
    return "";
  }

  const appKey = getReqHeader("x-appkey").trim();
  if (appKey && appKey !== "12615387") {
    $done({});
    return;
  }

  const toBool = (v, def = true) => {
    if (v === undefined || v === null || v === "") return def;
    if (typeof v === "boolean") return v;
    const s = String(v).toLowerCase().trim();
    return s === "true" || s === "1" || s === "yes" || s === "on";
  };

  const ARG_KEYS = [
    "home_hide_cash_icon",
    "home_hide_hot_words",
    "home_hide_icon_bar",
    "home_hide_promo_cards",
    "tab_hide_alihealth",
    "tab_hide_guobu",
    "tab_hide_baibu",
    "mine_hide_coupon_card",
    "mine_hide_icon_bar",
  ];

  const DEFAULT_CFG = {
    home_hide_cash_icon: true,
    home_hide_hot_words: true,
    home_hide_icon_bar: true,
    home_hide_promo_cards: true,
    tab_hide_alihealth: true,
    tab_hide_guobu: true,
    tab_hide_baibu: true,
    mine_hide_coupon_card: true,
    mine_hide_icon_bar: true,
  };

  function parseArgs() {
    const cfg = Object.assign({}, DEFAULT_CFG);
    if (typeof $argument === "undefined" || $argument === null) return cfg;
    if (Array.isArray($argument)) {
      for (let i = 0; i < ARG_KEYS.length && i < $argument.length; i++) {
        const k = ARG_KEYS[i];
        cfg[k] = toBool($argument[i], DEFAULT_CFG[k]);
      }
      return cfg;
    }
    if (typeof $argument === "object") {
      for (const k of ARG_KEYS) {
        if (k in $argument) cfg[k] = toBool($argument[k], DEFAULT_CFG[k]);
      }
      return cfg;
    }
    if (typeof $argument === "string") {
      const trimmed = $argument.trim();
      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        const parts = trimmed.slice(1, -1).split(",");
        for (let i = 0; i < ARG_KEYS.length && i < parts.length; i++) {
          const k = ARG_KEYS[i];
          cfg[k] = toBool(parts[i].trim().replace(/^["']|["']$/g, ""), DEFAULT_CFG[k]);
        }
        return cfg;
      }
      if (trimmed.includes("=")) {
        for (const pair of trimmed.split("&")) {
          const idx = pair.indexOf("=");
          if (idx > 0) {
            const k = decodeURIComponent(pair.slice(0, idx).trim());
            const v = decodeURIComponent(pair.slice(idx + 1).trim());
            if (k in cfg) cfg[k] = toBool(v, DEFAULT_CFG[k]);
          }
        }
        return cfg;
      }
    }
    return cfg;
  }

  const CFG = parseArgs();

  function mockMtopJson(api, dataObj) {
    $done({
      response: {
        status: 200,
        headers: { "Content-Type": "application/json;charset=UTF-8" },
        body: JSON.stringify({
          api,
          data: dataObj,
          ret: ["SUCCESS::调用成功"],
          v: "1.0",
        }),
      },
    });
  }

  function decodeCombinedReq() {
    const reqBody = ($request && typeof $request.body === "string") ? $request.body : "";
    let combined = url + "\n" + reqBody;
    for (let i = 0; i < 2; i++) {
      try {
        if (combined.includes("%")) combined = decodeURIComponent(combined);
      } catch (_) {
        break;
      }
    }
    return combined;
  }

  if (isRequestPhase) {
    if (lowerUrl.includes("mtop.tmall.fc.resource.popplayer.precheck")) {
      mockMtopJson("mtop.tmall.fc.resource.popplayer.precheck", {
        code: "200",
        data: { moduleNotMatch: "1", poplayerShouldPop: "false" },
        desc: "操作成功",
        retCode: "0",
      });
      return;
    }

    if (lowerUrl.includes("mtop.fc.resource.float.protocol.get")) {
      mockMtopJson("mtop.fc.resource.float.protocol.get", {
        code: "200",
        data: { protocol_pop: [], message_style_pop: [], float_point: [] },
        desc: "操作成功",
        retCode: "0",
      });
      return;
    }

    if (lowerUrl.includes("mtop.fc.touch.msgbox.topcard.get")) {
      mockMtopJson("mtop.fc.touch.msgbox.topcard.get", {
        code: 0,
        data: [],
        desc: "成功",
      });
      return;
    }

    if (lowerUrl.includes("mtop.tmallx.search.searchsign")) {
      mockMtopJson("mtop.tmallx.search.searchsign", {});
      return;
    }

    if (lowerUrl.includes("mtop.tmallx.search.hq")) {
      mockMtopJson("mtop.tmallx.search.hq", {
        hqStyleRowNum: "0",
        model: { list: [] },
      });
      return;
    }

    if (lowerUrl.includes("mtop.tmallx.search.hotsalelist4xservice")) {
      mockMtopJson("mtop.tmallx.search.hotsalelist4xservice", {});
      return;
    }

    if (lowerUrl.includes("mtop.tmall.recommend.trade.rec.feeds")) {
      mockMtopJson("mtop.tmall.recommend.trade.rec.feeds", {
        data: [],
        hasMore: "false",
        success: "true",
      });
      return;
    }

    if (lowerUrl.includes("mtop.tmall.infinity.gateway.execute")) {
      const combined = decodeCombinedReq();
      if (combined.includes("GUSESS_WHAT_YOU_LIKE_PAGE_ULTRON") || combined.includes("TM_MESSAGE_RECMD")) {
        mockMtopJson("mtop.tmall.infinity.gateway.execute", {
          data: {},
          global: { hasMore: "false" },
          hierarchy: { root: "infinity_root_node", structure: { infinity_root_node: [] } },
        });
        return;
      }
    }

    if (lowerUrl.includes("mtop.fc.resource.data.get")) {
      const combined = decodeCombinedReq();
      const matches = [];
      const re = /\\?"regionMark\\?"\s*:\s*\\?"([^"\\]+)\\?"/g;
      let m;
      while ((m = re.exec(combined)) !== null) {
        matches.push(m[1]);
      }
      if (matches.length > 0) {
        const dataMap = {};
        for (const r of matches) {
          dataMap[r] = { frameList: [] };
        }
        mockMtopJson("mtop.fc.resource.data.get", {
          code: "200",
          data: dataMap,
          retCode: "0",
        });
        return;
      }
    }

    $done({});
    return;
  }

  if (!$response.body) {
    $done({});
    return;
  }

  if (lowerUrl.includes("/amdc/mobiledispatch")) {
    const B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    function b64DecodeUtf8(b64) {
      const clean = b64.replace(/[^A-Za-z0-9+/=]/g, "");
      const bytes = [];
      for (let i = 0; i < clean.length; i += 4) {
        const c1 = B64_CHARS.indexOf(clean[i]);
        const c2 = B64_CHARS.indexOf(clean[i + 1]);
        const c3 = clean[i + 2] === "=" ? -1 : B64_CHARS.indexOf(clean[i + 2]);
        const c4 = clean[i + 3] === "=" ? -1 : B64_CHARS.indexOf(clean[i + 3]);
        if (c1 < 0 || c2 < 0) break;
        bytes.push((c1 << 2) | (c2 >> 4));
        if (c3 >= 0) bytes.push(((c2 & 15) << 4) | (c3 >> 2));
        if (c4 >= 0) bytes.push(((c3 & 3) << 6) | c4);
      }
      let out = "";
      for (let i = 0; i < bytes.length; i++) {
        out += "%" + ("00" + bytes[i].toString(16)).slice(-2);
      }
      return decodeURIComponent(out);
    }
    function b64EncodeUtf8(str) {
      const utf8 = unescape(encodeURIComponent(str));
      let out = "";
      for (let i = 0; i < utf8.length; i += 3) {
        const b1 = utf8.charCodeAt(i);
        const has2 = i + 1 < utf8.length;
        const has3 = i + 2 < utf8.length;
        const b2 = has2 ? utf8.charCodeAt(i + 1) : 0;
        const b3 = has3 ? utf8.charCodeAt(i + 2) : 0;
        out += B64_CHARS[b1 >> 2];
        out += B64_CHARS[((b1 & 3) << 4) | (b2 >> 4)];
        out += has2 ? B64_CHARS[((b2 & 15) << 2) | (b3 >> 6)] : "=";
        out += has3 ? B64_CHARS[b3 & 63] : "=";
      }
      return out;
    }

    const MITM_HOSTS = new Set([
      "acs.m.taobao.com",
      "guide-acs.m.taobao.com",
      "trade-acs.m.taobao.com",
      "waimai-guide.ele.me",
      "poplayer.template.alibaba.com",
    ]);
    try {
      const raw = String($response.body).trim();
      let isBase64 = false;
      let jsonStr = raw;
      if (!raw.startsWith("{")) {
        jsonStr = b64DecodeUtf8(raw);
        isBase64 = true;
      }
      const root = JSON.parse(jsonStr);
      if (root && Array.isArray(root.dns)) {
        let changed = false;
        for (let i = 0; i < root.dns.length; i++) {
          const item = root.dns[i];
          if (!item || typeof item !== "object") continue;
          const host = String(item.host || "").toLowerCase();
          if (MITM_HOSTS.has(host)) {
            item.servers = [];
            item.aisles = [];
            item.ips = [];
            item.clear = true;
            item.safeAisles = "https";
            if (Array.isArray(item.strategies)) item.strategies = [];
            item.ttl = Math.max(Number(item.ttl) || 0, 3600);
            changed = true;
          }
        }
        if (changed) {
          const nextJson = JSON.stringify(root);
          $done({ body: isBase64 ? b64EncodeUtf8(nextJson) : nextJson });
          return;
        }
        $done({});
        return;
      }
    } catch (_) {}
    $done({ body: "" });
    return;
  }

  const rawBody = $response.body;

  function stripStructureKeys(node, removedSet) {
    if (!node || removedSet.size === 0) return node;
    if (Array.isArray(node)) {
      return node
        .filter((el) => !(typeof el === "string" && removedSet.has(el)))
        .map((el) => stripStructureKeys(el, removedSet));
    }
    if (typeof node === "object") {
      const res = {};
      for (const k in node) {
        if (removedSet.has(k)) continue;
        res[k] = stripStructureKeys(node[k], removedSet);
      }
      return res;
    }
    return node;
  }

  function isAdItem(obj) {
    if (!obj || typeof obj !== "object") return false;
    if (String(obj.isAd || "").toLowerCase() === "true") return true;
    const cl = String(obj.clickUrl || obj.action || "").toLowerCase();
    if (cl.includes("a.alimama.cn") || cl.includes("click.mz.simba.taobao.com")) return true;
    return false;
  }

  function isTmallHomeJunkCard(key, comp) {
    const lk = String(key || "").toLowerCase();
    const tp = String((comp && comp.type) || "").toLowerCase();
    const f = comp && comp.fields;
    if (CFG.home_hide_hot_words && (lk === "tmall_home_search_hot_word" || tp.includes("search_hot_word"))) {
      return true;
    }
    if (
      CFG.home_hide_icon_bar &&
      (lk === "tmall_home_mx_icon_v2_container" ||
        lk === "tmall_home_mx_slider_icon_v1_designtoken" ||
        tp.includes("mx_slider_icon") ||
        lk.includes("mx_icon_v2"))
    ) {
      return true;
    }
    if (!CFG.home_hide_promo_cards) return false;
    if (
      tp.includes("tmall_home_mix_promotion_grid4") ||
      tp.includes("tmall_home_mix_promotion") ||
      tp.includes("tmall_home_mix_coupon") ||
      tp.includes("tmall_home_mix_marketing") ||
      tp.includes("tmall_home_mix_live_flash_sale") ||
      tp.includes("tmall_home_mix_banner") ||
      tp.includes("tmall_home_mix_rec_coupon") ||
      tp.includes("tmall_home_grids_must_buy_list") ||
      tp.includes("tmall_home_ai_recommend") ||
      tp.includes("float_tips")
    ) {
      return true;
    }
    if (
      lk.includes("promotion_grid4") ||
      lk.includes("live_flash_sale") ||
      lk.includes("banner_fc_resource") ||
      lk.includes("float_tips")
    ) {
      return true;
    }
    if (f && typeof f === "object") {
      if (isAdItem(f) || isAdItem(f.item) || isAdItem(f.leftItem) || isAdItem(f.rightItem)) return true;
    }
    return false;
  }

  function purifyInfinityGateway(root) {
    if (!root || !root.data || typeof root.data !== "object") return false;
    let changed = false;
    const d = root.data;
    const compMap = (d.data && typeof d.data === "object") ? d.data : null;
    const isMyTmall =
      (d.global && (d.global.bizId === "tm_my_property" || d.global.scrollViewID === "mytmall")) ||
      (compMap && ("tm_my_orderinfo_new" in compMap || "mytmall_select_waterfall" in compMap || "tm_my_benefit_tip" in compMap)) ||
      (d.hierarchy && d.hierarchy.structure && "mytmall_select_waterfall" in d.hierarchy.structure);
    const isMsgRec =
      d.pageCode === "GUSESS_WHAT_YOU_LIKE_PAGE_ULTRON" ||
      rawBody.includes("GUSESS_WHAT_YOU_LIKE_PAGE_ULTRON") ||
      (compMap && Object.keys(compMap).some((k) => {
        const c = compMap[k];
        return c && c.type === "tmall_common_recommend_template_ultron";
      }));

    if (isMsgRec) {
      d.data = {};
      d.hierarchy = { root: "infinity_root_node", structure: { infinity_root_node: [] } };
      if (!d.global || typeof d.global !== "object") d.global = {};
      d.global.hasMore = "false";
      return true;
    }

    if (isMyTmall) {
      const removed = new Set();
      if (compMap) {
        for (const k of Object.keys(compMap)) {
          const comp = compMap[k];
          const tp = String((comp && comp.type) || "").toLowerCase();
          const lk = k.toLowerCase();
          if (
            CFG.mine_hide_coupon_card &&
            (tp.includes("tm_my_promotion") || tp.includes("tm_my_assets") || tp === "tm_my_benefit_tip" || lk === "tm_my_benefit_tip")
          ) {
            delete compMap[k];
            removed.add(k);
            changed = true;
            continue;
          }
          if (CFG.mine_hide_icon_bar && tp.includes("tm_my_innovation")) {
            delete compMap[k];
            removed.add(k);
            changed = true;
            continue;
          }
          if (
            lk === "mytmall_select_waterfall" ||
            lk.includes("my_tmall_water_fall") ||
            tp.includes("tm_my_recommend_item") ||
            tp.includes("tm_my_fixed_recommend_item")
          ) {
            delete compMap[k];
            removed.add(k);
            changed = true;
          }
        }
      }
      if (removed.size > 0 && d.hierarchy && d.hierarchy.structure) {
        d.hierarchy.structure = stripStructureKeys(d.hierarchy.structure, removed);
      }
      if (d.global && typeof d.global === "object") {
        if (d.global.hasMore !== "false") {
          d.global.hasMore = "false";
          changed = true;
        }
        if (d.global.inspireInsertConfig) {
          delete d.global.inspireInsertConfig;
          changed = true;
        }
        if (d.global.actionBar && d.global.actionBar.searchBox && typeof d.global.actionBar.searchBox === "object") {
          const sb = d.global.actionBar.searchBox;
          for (const sk of ["placeHolder", "defaultQuery", "query", "showQuery", "text"]) {
            if (typeof sb[sk] === "string" && sb[sk].length > 0) {
              sb[sk] = "";
              changed = true;
            }
          }
          if (typeof sb.action === "string" && (sb.action.includes("placeHolder=") || sb.action.includes("defaultQuery="))) {
            sb.action = "tmall://page.tm/searchinput?fromPage=mytmall&searchType=default";
            changed = true;
          }
          if (typeof sb.searchResultAction === "string" && sb.searchResultAction.includes("q=")) {
            sb.searchResultAction = "tmall://page.tm/searchinput?fromPage=mytmall&searchType=default";
            changed = true;
          }
        }
        if (d.global.refreshCardV2 && typeof d.global.refreshCardV2 === "object") {
          const rc = d.global.refreshCardV2;
          if (rc.paramsWithWaterfall) {
            delete rc.paramsWithWaterfall;
            changed = true;
          }
          if (CFG.mine_hide_coupon_card && Array.isArray(rc.bizIds)) {
            const drop = new Set(["tm_my_fund", "tm_my_promotion", "tm_my_benefit_card"]);
            const nextIds = rc.bizIds.filter((id) => !drop.has(id));
            if (nextIds.length !== rc.bizIds.length) {
              rc.bizIds = nextIds;
              changed = true;
            }
          }
        }
      }
      return changed;
    }

    // Tmall Home / Recommend Tab
    const shouldHideTopTab = (t) => {
      if (!t || typeof t !== "object") return false;
      const tid = String(t.tabId || "").toLowerCase();
      const title = String(t.title || "").trim();
      if (tid === "subscribe" || tid === "recommend") return false;
      if (CFG.tab_hide_alihealth && (tid === "promotion_9nchannel" || title.includes("阿里健康"))) return true;
      if (CFG.tab_hide_guobu && (tid === "promotion_fanhongbao" || title === "国补")) return true;
      if (CFG.tab_hide_baibu && (tid === "promotion_baibu" || title === "百补")) return true;
      return false;
    };

    const hiddenTabIds = new Set();
    if (d.attachment && typeof d.attachment === "object") {
      if ("floatTips" in d.attachment) {
        delete d.attachment.floatTips;
        changed = true;
      }
      if (d.attachment.tabHeader && d.attachment.tabHeader.fields) {
        const thf = d.attachment.tabHeader.fields;
        if (thf.enableAIMainTab && thf.enableAIMainTab !== "false") {
          thf.enableAIMainTab = "false";
          changed = true;
        }
        if (thf.search && typeof thf.search === "object") {
          const sr = thf.search;
          for (const sk of ["query", "showQuery", "text", "defaultQuery", "placeHolder", "queryBenefitText", "queryBenefitBackgroundColor", "queryBenefitTextColor", "icon", "queryIcon", "accessibilityText", "firstHotQueryColor"]) {
            if (typeof sr[sk] === "string" && sr[sk].length > 0) {
              sr[sk] = "";
              changed = true;
            }
          }
          if (sr.isBold && sr.isBold !== "false") {
            sr.isBold = "false";
            changed = true;
          }
          if (sr.animationData) {
            delete sr.animationData;
            changed = true;
          }
          if (typeof sr.action === "string" && (sr.action.includes("defaultQuery=") || sr.action.includes("placeHolder=") || sr.action.includes("showQuery=") || sr.action.includes("queryBenefitText="))) {
            sr.action = "tmall://page.tm/searchinput?fromPage=homepage&noRegulation=true&searchType=default";
            changed = true;
          }
          if (typeof sr.resultAction === "string" && (sr.resultAction.includes("q=") || sr.resultAction.includes("showQuery="))) {
            sr.resultAction = "tmall://page.tm/searchinput?fromPage=homepage&noRegulation=true&searchType=default";
            changed = true;
          }
        }
        if (thf.tabHeader) {
          const th = thf.tabHeader;
          if (CFG.home_hide_cash_icon && "ext2" in th) {
            delete th.ext2;
            changed = true;
          }
          if (Array.isArray(th.tabs)) {
            const kept = [];
            for (let i = 0; i < th.tabs.length; i++) {
              const t = th.tabs[i];
              if (shouldHideTopTab(t)) {
                if (t && t.tabId) hiddenTabIds.add(t.tabId);
              } else {
                kept.push(t);
              }
            }
            if (kept.length > 0 && kept.length !== th.tabs.length) {
              let recIdx = 0;
              for (let i = 0; i < kept.length; i++) {
                kept[i].index = String(i);
                if (kept[i].tabId === "recommend") recIdx = i;
              }
              th.tabs = kept;
              th.selectedIndex = String(recIdx);
              changed = true;
            }
          }
        }
      }
    }

    if (d.global && d.global.extraParams && typeof d.global.extraParams === "object") {
      const ep = d.global.extraParams;
      if (ep.showAITabbar && ep.showAITabbar !== "false") {
        ep.showAITabbar = "false";
        changed = true;
      }
      if (ep.enableInputDynamicHint && ep.enableInputDynamicHint !== "false") {
        ep.enableInputDynamicHint = "false";
        changed = true;
      }
      if (ep.aiTab2Config && typeof ep.aiTab2Config === "object" && ep.aiTab2Config.showAITab2 !== "false") {
        ep.aiTab2Config.showAITab2 = "false";
        changed = true;
      }
      if (hiddenTabIds.size > 0 && ep.homeImageChangeConfig && Array.isArray(ep.homeImageChangeConfig.subTabList)) {
        const nextSub = ep.homeImageChangeConfig.subTabList.filter((s) => s && !hiddenTabIds.has(s.tabId));
        if (nextSub.length !== ep.homeImageChangeConfig.subTabList.length) {
          ep.homeImageChangeConfig.subTabList = nextSub;
          changed = true;
        }
      }
    }

    if (hiddenTabIds.size > 0 && Array.isArray(d.pages)) {
      const keptPages = d.pages.filter((p) => p && !hiddenTabIds.has(p.pageId));
      if (keptPages.length > 0 && keptPages.length !== d.pages.length) {
        d.pages = keptPages;
        changed = true;
      }
    }

    if (compMap) {
      const removed = new Set(hiddenTabIds);
      for (const k of Object.keys(compMap)) {
        if (removed.has(k)) {
          delete compMap[k];
          changed = true;
          continue;
        }
        const comp = compMap[k];
        if (isTmallHomeJunkCard(k, comp)) {
          delete compMap[k];
          removed.add(k);
          changed = true;
        }
      }
      if (removed.size > 0 && d.hierarchy && d.hierarchy.structure) {
        d.hierarchy.structure = stripStructureKeys(d.hierarchy.structure, removed);
      }
    }

    return changed;
  }

  function purifyPlaceholder(root) {
    if (!root || !root.data || !Array.isArray(root.data.result)) return false;
    let changed = false;
    for (let i = 0; i < root.data.result.length; i++) {
      const item = root.data.result[i];
      if (!item || typeof item !== "object") continue;
      for (const fk of ["text", "showQuery", "query", "defaultQuery", "placeHolder", "queryBenefitText", "queryBenefitBackgroundColor", "queryBenefitTextColor", "queryIcon", "mmbCount", "extendparam", "firstHotQueryColor"]) {
        if (typeof item[fk] === "string" && item[fk].length > 0) {
          item[fk] = "";
          changed = true;
        }
      }
      if (item.mmb && item.mmb !== "false") {
        item.mmb = "false";
        changed = true;
      }
      if (item.isBold && item.isBold !== "false") {
        item.isBold = "false";
        changed = true;
      }
    }
    return changed;
  }

  function purifyTacData(root) {
    if (!root || !root.data || typeof root.data !== "object") return false;
    let changed = false;
    const fudian = root.data["2019121901"];
    if (fudian && typeof fudian === "object" && fudian.data && Object.keys(fudian.data).length > 0) {
      fudian.data = {};
      changed = true;
    }
    const cfgBlock = root.data["2020041300"];
    if (cfgBlock && Array.isArray(cfgBlock.data)) {
      const DROP_CONTACTORS = new Set(["myTmallPullRefresh", "homePullRefresh", "tmall-tabbar-ai"]);
      for (let i = 0; i < cfgBlock.data.length; i++) {
        const entry = cfgBlock.data[i];
        if (!entry || typeof entry !== "object") continue;
        const inner = entry.data;
        if (inner && inner.contactors && typeof inner.contactors === "object") {
          for (const ck of DROP_CONTACTORS) {
            if (ck in inner.contactors) {
              delete inner.contactors[ck];
              changed = true;
            }
          }
        }
        if (Array.isArray(entry.activities)) {
          const before = entry.activities.length;
          entry.activities = entry.activities.filter((act) => {
            if (!act || !Array.isArray(act.executeRule)) return true;
            return !act.executeRule.some((r) => r && DROP_CONTACTORS.has(r.contactorId));
          });
          if (entry.activities.length !== before) changed = true;
        }
      }
    }
    return changed;
  }

  function purifyResourceData(root) {
    if (!root || !root.data || !root.data.data || typeof root.data.data !== "object") return false;
    const map = root.data.data;
    let changed = false;
    for (const k of Object.keys(map)) {
      const entry = map[k];
      if (entry && Array.isArray(entry.frameList) && entry.frameList.length > 0) {
        entry.frameList = [];
        changed = true;
      }
    }
    return changed;
  }

  function purifyMsgModulesConfig(root) {
    if (!root || !root.data || !Array.isArray(root.data.data)) return false;
    let changed = false;
    for (const item of root.data.data) {
      if (!item || typeof item !== "object") continue;
      if ("TopCard" in item && item.TopCard !== false) {
        item.TopCard = false;
        changed = true;
      }
      if ("Feeds" in item && item.Feeds !== false) {
        item.Feeds = false;
        changed = true;
      }
    }
    return changed;
  }

  function processSingleJson(handler) {
    try {
      const root = JSON.parse(rawBody);
      if (handler(root)) {
        $done({ body: JSON.stringify(root) });
        return true;
      }
    } catch (_) {}
    return false;
  }

  if (lowerUrl.includes("mtop.tmall.infinity.gateway.execute")) {
    if (processSingleJson(purifyInfinityGateway)) return;
    $done({});
    return;
  }

  if (lowerUrl.includes("mtop.tmallx.search.placeholder")) {
    if (processSingleJson(purifyPlaceholder)) return;
    $done({});
    return;
  }

  if (lowerUrl.includes("mtop.fc.resource.tacdata.get")) {
    if (processSingleJson(purifyTacData)) return;
    $done({});
    return;
  }

  if (lowerUrl.includes("mtop.fc.resource.data.get")) {
    if (processSingleJson(purifyResourceData)) return;
    $done({});
    return;
  }

  if (lowerUrl.includes("mtop.fc.resource.float.protocol.get")) {
    if (processSingleJson((root) => {
      if (!root || !root.data || !root.data.data) return false;
      root.data.data.protocol_pop = [];
      root.data.data.message_style_pop = [];
      root.data.data.float_point = [];
      return true;
    })) return;
    $done({});
    return;
  }

  if (lowerUrl.includes("mtop.fc.touch.msgboxfrontfacade.querymodulesconfig")) {
    if (processSingleJson(purifyMsgModulesConfig)) return;
    $done({});
    return;
  }

  if (lowerUrl.includes("mtop.fc.touch.msgbox.topcard.get")) {
    if (processSingleJson((root) => {
      if (!root || !root.data || !Array.isArray(root.data.data) || root.data.data.length === 0) return false;
      root.data.data = [];
      return true;
    })) return;
    $done({});
    return;
  }

  if (lowerUrl.includes("mtop.tmall.recommend.trade.rec.feeds")) {
    if (processSingleJson((root) => {
      if (!root || !root.data || !Array.isArray(root.data.data) || root.data.data.length === 0) return false;
      root.data.data = [];
      root.data.hasMore = "false";
      return true;
    })) return;
    $done({});
    return;
  }

  if (lowerUrl.includes("mtop.tmallx.search.searchsign")) {
    if (processSingleJson((root) => {
      if (!root || !root.data || Object.keys(root.data).length === 0) return false;
      root.data = {};
      return true;
    })) return;
    $done({});
    return;
  }

  if (lowerUrl.includes("mtop.tmallx.search.hq")) {
    if (processSingleJson((root) => {
      if (!root || !root.data || !root.data.model) return false;
      root.data.model.list = [];
      return true;
    })) return;
    $done({});
    return;
  }

  if (lowerUrl.includes("mtop.tmallx.search.hotsalelist4xservice")) {
    if (processSingleJson((root) => {
      if (!root || !root.data || Object.keys(root.data).length === 0) return false;
      root.data = {};
      return true;
    })) return;
    $done({});
    return;
  }

  $done({});
})();
