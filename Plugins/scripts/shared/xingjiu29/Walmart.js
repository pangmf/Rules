(function () {
  if (typeof $response === "undefined" || !$response || !$response.body) {
    $done({});
    return;
  }
  var url = ($request && $request.url) ? $request.url : "";
  var root;
  try {
    root = JSON.parse($response.body);
  } catch (e) {
    $done({});
    return;
  }
  if (!root || typeof root !== "object") {
    $done({});
    return;
  }

  function toBool(v, def) {
    if (v === undefined || v === null) return def;
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    var s = String(v).toLowerCase();
    if (s === "true" || s === "1" || s === "yes" || s === "on") return true;
    if (s === "false" || s === "0" || s === "no" || s === "off") return false;
    return def;
  }
  var HOME_HIDE_NEWCOMER = true;
  var MINE_HIDE_CARD_ROW = true;
  function argVal(v, key, def) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      if (key in v) return toBool(v[key], def);
      return def;
    }
    return toBool(v, def);
  }
  try {
    if (Array.isArray($argument)) {
      HOME_HIDE_NEWCOMER = argVal($argument[0], "walmart_hide_newcomer", true);
      MINE_HIDE_CARD_ROW = argVal($argument[1], "walmart_hide_card_row", true);
    } else if ($argument && typeof $argument === "object") {
      if ("walmart_hide_newcomer" in $argument) HOME_HIDE_NEWCOMER = toBool($argument.walmart_hide_newcomer, true);
      if ("walmart_hide_card_row" in $argument) MINE_HIDE_CARD_ROW = toBool($argument.walmart_hide_card_row, true);
    }
  } catch (e) {}

  var changed = false;

  if (url.indexOf("/cms-web/frontapi/common/page/get") !== -1) {
    var data = root.data;
    if (data && Array.isArray(data.moduleList)) {
      data.moduleList = data.moduleList.filter(function (m) {
        if (!m || typeof m !== "object") return false;
        var tc = String(m.templateCode || "");
        var name = String(m.name || "");
        var tv = m.templateVariable || {};
        if (tc === "new-member-goods" && HOME_HIDE_NEWCOMER) return false;
        if (tc === "img-icon-nav" && MINE_HIDE_CARD_ROW && (name.indexOf("营销") !== -1 || String(tv.customName || "").indexOf("营销") !== -1)) return false;
        if (tc === "swiper" && JSON.stringify(tv).indexOf("survey.walmartmobile.cn") !== -1) return false;
        return true;
      });
      changed = true;
    }
  }

  if (url.indexOf("/cms-web/frontapi/shadedWords/list") !== -1) {
    root.data = [];
    changed = true;
  }

  if (url.indexOf("/search/ad/all") !== -1) {
    if (root.data && typeof root.data === "object") {
      root.data.adInfos = [];
      root.data.onboardingTutorialList = null;
      changed = true;
    }
  }

  if (url.indexOf("/search/frontapi/discovery-words/list") !== -1) {
    if (root.data && Array.isArray(root.data.discoveryWordList)) {
      root.data.discoveryWordList = [];
      changed = true;
    }
  }

  if (url.indexOf("/search/frontapi/cart/recommend/list") !== -1) {
    if (root.data && Array.isArray(root.data.productList)) {
      root.data.productList = [];
      changed = true;
    }
  }

  if (url.indexOf("/search/frontapi/search/list") !== -1) {
    var reqBody = ($request && $request.body) ? String($request.body) : "";
    if (reqBody.indexOf('"keyword"') === -1 && root.data && Array.isArray(root.data.productList)) {
      root.data.productList = [];
      root.data.hasMore = false;
      changed = true;
    }
  }

  $done(changed ? { body: JSON.stringify(root) } : {});
})();
