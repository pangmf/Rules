(function () {
  const isRequestPhase = typeof $response === "undefined" || !$response;
  if (isRequestPhase) {
    $done({});
    return;
  }
  if (!$response.body) {
    $done({});
    return;
  }

  let root;
  try {
    root = JSON.parse($response.body);
  } catch (e) {
    $done({});
    return;
  }

  const url = ($request && $request.url) ? $request.url : "";
  const data = root && root.data;
  let changed = false;

  const ARG_KEYS = ["hide_home_hotitem", "hide_home_hotshow", "hide_home_movie_coming"];

  function toBool(v, def) {
    if (v === undefined || v === null || v === "") return def;
    if (typeof v === "boolean") return v;
    const s = String(v).toLowerCase().trim();
    return s === "true" || s === "1" || s === "yes" || s === "on";
  }

  function parseArgs() {
    const cfg = {};
    for (let i = 0; i < ARG_KEYS.length; i++) cfg[ARG_KEYS[i]] = true;
    if (typeof $argument === "undefined" || $argument === null) return cfg;
    if (Array.isArray($argument)) {
      for (let i = 0; i < ARG_KEYS.length && i < $argument.length; i++) {
        cfg[ARG_KEYS[i]] = toBool($argument[i], true);
      }
      return cfg;
    }
    if (typeof $argument === "object") {
      for (let i = 0; i < ARG_KEYS.length; i++) {
        const k = ARG_KEYS[i];
        if (k in $argument) cfg[k] = toBool($argument[k], true);
      }
      return cfg;
    }
    if (typeof $argument === "string") {
      const t = $argument.trim();
      if (t.charAt(0) === "[" && t.charAt(t.length - 1) === "]") {
        const parts = t.slice(1, -1).split(",");
        for (let i = 0; i < ARG_KEYS.length && i < parts.length; i++) {
          cfg[ARG_KEYS[i]] = toBool(parts[i].trim().replace(/^["']|["']$/g, ""), true);
        }
        return cfg;
      }
      if (t.indexOf("=") >= 0) {
        const pairs = t.split("&");
        for (let i = 0; i < pairs.length; i++) {
          const idx = pairs[i].indexOf("=");
          if (idx > 0) {
            const k = decodeURIComponent(pairs[i].slice(0, idx).trim());
            const v = decodeURIComponent(pairs[i].slice(idx + 1).trim());
            if (k in cfg) cfg[k] = toBool(v, true);
          }
        }
      }
    }
    return cfg;
  }

  const CFG = parseArgs();

  function dropArray(obj, key) {
    if (obj && Array.isArray(obj[key]) && obj[key].length > 0) {
      obj[key] = [];
      changed = true;
    }
  }

  if (url.indexOf("mtop.damai.wireless.home.welcome") >= 0) {
    if (data && data.adList) {
      delete data.adList;
      changed = true;
    }
  }

  if (url.indexOf("mtop.damai.mec.popup.get") >= 0) {
    if (data && data.show) {
      delete data.show;
      changed = true;
    }
  }

  if (url.indexOf("mtop.alibaba.emas.publish.update.get") >= 0) {
    let isDamai = false;
    if (data && Array.isArray(data.updateInfo)) {
      for (let i = 0; i < data.updateInfo.length; i++) {
        const it = data.updateInfo[i] || {};
        if (String(it.applicationId) === "60529" || String(it.productId) === "133") {
          isDamai = true;
          break;
        }
      }
    }
    if (isDamai) {
      if (data.hasUpdate !== false) {
        data.hasUpdate = false;
        changed = true;
      }
      if (data.updateInfo) {
        delete data.updateInfo;
        changed = true;
      }
    }
  }

  if (url.indexOf("mtop.damai.wireless.user.my.content.get") >= 0) {
    if (data) {
      if (data.banner) {
        delete data.banner;
        changed = true;
      }
      if (data.performFilmVip) {
        delete data.performFilmVip;
        changed = true;
      }
    }
  }

  if (url.indexOf("mtop.damai.wireless.mypage.feed") >= 0) {
    if (data) {
      if (data.feedCard) {
        delete data.feedCard;
        changed = true;
      }
      if (data.hasNext !== false) {
        data.hasNext = false;
        changed = true;
      }
    }
  }

  if (url.indexOf("mtop.damai.wireless.content.my.list") >= 0) {
    if (data && data.card) {
      delete data.card;
      changed = true;
    }
  }

  if (url.indexOf("mtop.damai.search.pioneer.page.get") >= 0) {
    if (data) {
      if (data.mightLike) {
        delete data.mightLike;
        changed = true;
      }
      if (data.rankInfo) {
        delete data.rankInfo;
        changed = true;
      }
    }
  }

  if (url.indexOf("mtop.damai.search.tips.get") >= 0) {
    if (data && data.result) {
      delete data.result;
      changed = true;
    }
  }

  if (url.indexOf("mtop.damai.wireless.ai.pageconfig") >= 0) {
    if (data) {
      if (data.enable !== "false") {
        data.enable = "false";
        changed = true;
      }
      if (data.aiLottieUrl) {
        delete data.aiLottieUrl;
        changed = true;
      }
    }
  }

  if (url.indexOf("mtop.damai.mec.aristotle.get") >= 0) {
    const pageData = data && data.data;
    if (pageData && pageData.top && typeof pageData.top === "object") {
      if (pageData.top.aiUrl) {
        delete pageData.top.aiUrl;
        changed = true;
      }
      if (pageData.top.aiLottieUrl) {
        delete pageData.top.aiLottieUrl;
        changed = true;
      }
      if (pageData.top.aiLottieAmbientUrl) {
        delete pageData.top.aiLottieAmbientUrl;
        changed = true;
      }
      if (Array.isArray(pageData.top.keywords)) {
        delete pageData.top.keywords;
        changed = true;
      }
    }

    const BLACK = {
      dm_pioneer_home_pf_broadcast_with_wantcount: 1,
      dm_pioneer_function_area_with_city_rank: 1,
      dm_home_supper_banner: 1,
      dm_pioneer_home_feed: 1,
      dm_channel_member_profit: 1,
      dm_channel_commom_banner: 1,
      dm_pioneer_category_task: 1,
      dm_pioneer_banner_card: 1,
      dm_pier_movie_marketing_card: 1,
      dm_pier_movie_recommend_card: 1,
      dm_pier_movie_preview: 1,
      dm_pier_movie_feed: 1,
      dm_artiste_feed: 1
    };

    if (CFG.hide_home_hotitem) BLACK.pioneer_home_hotitem_v2 = 1;
    if (CFG.hide_home_hotshow) {
      BLACK.pioneer_home_hotshow_v2 = 1;
      BLACK.dm_hkmo_hot_movie = 1;
    }
    if (CFG.hide_home_movie_coming) BLACK.dm_pier_movie_recommmend_show = 1;

    function prune(list) {
      const out = [];
      for (let i = 0; i < (list || []).length; i++) {
        const node = list[i];
        if (!node || typeof node !== "object") {
          out.push(node);
          continue;
        }
        const comp = node.data && node.data.componentId;
        if (comp && BLACK[comp]) {
          changed = true;
          continue;
        }
        if (Array.isArray(node.nodes)) {
          node.nodes = prune(node.nodes);
          if (node.nodes.length === 0 && !(node.data && node.data.componentId)) {
            changed = true;
            continue;
          }
        }
        out.push(node);
      }
      return out;
    }

    if (data && Array.isArray(data.nodes)) {
      data.nodes = prune(data.nodes);
    }
  }

  if (url.indexOf("mtop.film.") >= 0) {
    if (data && typeof data === "object") {
      dropArray(data, "adList");
      dropArray(data, "advList");
      dropArray(data, "preloadAdvList");
    }
  }

  $done(changed ? { body: JSON.stringify(root) } : {});
})();
