const ITEMS = [
  { k: "captureSign", n: "抓取签到参数" },
  { k: "signAll", n: "每日自动签到" },
  { k: "hideVideoPost", n: "隐藏推荐页视频帖" },
  { k: "hideLotteryPost", n: "隐藏推荐页抽奖帖" },
  { k: "hideGamePromo", n: "隐藏推荐页游戏推广帖" },
  { k: "hideInterestForum", n: "隐藏推荐页你可能感兴趣的吧" },
  { k: "hideHotCard", n: "隐藏推荐页实时热点" },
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
  { k: "hideForumActivity", n: "隐藏吧主页活动卡" },
  { k: "hideFriendForum", n: "隐藏吧主页友情吧" },
  { k: "hideRecForum", n: "隐藏吧内热门吧推荐" },
  { k: "hideHotTopic", n: "隐藏吧内热点" },
  { k: "hideHotDiscuss", n: "隐藏吧内吧友热议" },
  { k: "hideDailyTopic", n: "隐藏吧内每日话题" },
  { k: "hideFrsLotteryPost", n: "隐藏吧内抽奖帖" },
  { k: "hideAux", n: "隐藏我的页辅助功能" },
  { k: "hideProfilePromo", n: "隐藏我的页推广入口" },
  { k: "hideCommonFunc", n: "隐藏我的页常用功能" },
  { k: "hideSidebarPromo", n: "隐藏侧栏推广入口" },
  { k: "hideSidebarTools", n: "隐藏侧栏社区工具" },
  { k: "hideSidebarAssets", n: "隐藏侧栏社区资产" },
  { k: "hideSidebarLeisure", n: "隐藏侧栏休闲娱乐" },
  { k: "hideAccountLevel", n: "隐藏用户账号等级" },
  { k: "hideForumLevel", n: "隐藏用户吧等级" },
  { k: "hideVipIcon", n: "隐藏用户 VIP 图标" },
  { k: "hidePersonalIcon", n: "隐藏用户印记徽章" },
  { k: "hideAchievementIcon", n: "隐藏用户成就徽章" }
];
const SETTINGS_KEY = "TiebaConfig";
const url = $request.url;
const a = $argument;
const args = { captureSign: a["抓取签到参数"], signAll: a["每日自动签到"], hideVideoPost: a["隐藏推荐页视频帖"], hideLotteryPost: a["隐藏推荐页抽奖帖"], hideGamePromo: a["隐藏推荐页游戏推广帖"], hideInterestForum: a["隐藏推荐页你可能感兴趣的吧"], hideHotCard: a["隐藏推荐页实时热点"], hideTopMaterial: a["隐藏首页顶栏有料"], hideTopLive: a["隐藏首页顶栏直播"], hideSearchWord: a["隐藏搜索框热词"], hideRank: a["隐藏搜索页热榜"], hideQuickAccess: a["隐藏搜索页快捷访问"], hideSearchHot: a["隐藏搜索结果页实时热点"], hideGuessLike: a["隐藏搜索结果页猜你还想搜"], hideRelatedUser: a["隐藏搜索结果页相关用户"], hideSearchMiniApp: a["隐藏搜索结果页小应用"], hideBang: a["隐藏进吧页吧单来袭"], hideForumHead: a["隐藏吧主页聊天频道与标签"], hideForumActivity: a["隐藏吧主页活动卡"], hideFriendForum: a["隐藏吧主页友情吧"], hideRecForum: a["隐藏吧内热门吧推荐"], hideHotTopic: a["隐藏吧内热点"], hideHotDiscuss: a["隐藏吧内吧友热议"], hideDailyTopic: a["隐藏吧内每日话题"], hideFrsLotteryPost: a["隐藏吧内抽奖帖"], hideAux: a["隐藏我的页辅助功能"], hideProfilePromo: a["隐藏我的页推广入口"], hideCommonFunc: a["隐藏我的页常用功能"], hideSidebarPromo: a["隐藏侧栏推广入口"], hideSidebarTools: a["隐藏侧栏社区工具"], hideSidebarAssets: a["隐藏侧栏社区资产"], hideSidebarLeisure: a["隐藏侧栏休闲娱乐"], hideAccountLevel: a["隐藏用户账号等级"], hideForumLevel: a["隐藏用户吧等级"], hideVipIcon: a["隐藏用户 VIP 图标"], hidePersonalIcon: a["隐藏用户印记徽章"], hideAchievementIcon: a["隐藏用户成就徽章"] };
let saved = {};
try { const raw = $persistentStore.read(SETTINGS_KEY); if (raw) saved = JSON.parse(raw); } catch (e) {}
const cur = {};
for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] === 1 : args[it.k] === true) ? 1 : 0;

function reply(status, type, body) {
  $done({ response: { status, headers: { "Content-Type": type }, body } });
}

if (url.includes("/tbpure/")) {
  if (url.includes("/tbpure/save")) {
    const inc = {};
    const q = url.split("?")[1] || "";
    for (const pair of q.split("&")) {
      const eq = pair.indexOf("=");
      if (eq <= 0 || pair.slice(0, eq) === "_t") continue;
      inc[pair.slice(0, eq)] = Number(pair.slice(eq + 1)) === 1 ? 1 : 0;
    }
    $persistentStore.write(JSON.stringify(inc), SETTINGS_KEY);
    reply(200, "application/json", JSON.stringify({ ok: true, cur: inc }));
  } else if (url.includes("/tbpure/remove-account")) {
    const q = url.split("?")[1] || "";
    let id = "";
    for (const pair of q.split("&")) {
      const eq = pair.indexOf("=");
      if (eq > 0 && pair.slice(0, eq) === "id") { try { id = decodeURIComponent(pair.slice(eq + 1)); } catch (e) {} }
    }
    let data = {};
    try { data = JSON.parse($persistentStore.read("TiebaSignData") || "{}"); } catch (e) {}
    if (data.accounts && id in data.accounts) {
      delete data.accounts[id];
      if (data.currentId === id) data.currentId = Object.keys(data.accounts)[0] || "";
      $persistentStore.write(JSON.stringify(data), "TiebaSignData");
      reply(200, "application/json", '{"ok":true}');
    } else reply(400, "application/json", '{"ok":false}');
  } else if (url.includes("/tbpure/reset")) {
    $persistentStore.write(undefined, SETTINGS_KEY);
    reply(200, "application/json", '{"ok":true}');
  } else {
    const html = renderSettings(ITEMS, cur);
    reply(200, "text/html; charset=utf-8", html);
  }
} else $done({});

function renderSettings(items, cur) {
  let signData = {};
  try { signData = JSON.parse($persistentStore.read("TiebaSignData") || "{}"); } catch (e) {}
  const today = (() => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); })();
  const accounts = Object.keys(signData.accounts || {}).map(id => {
    const acct = signData.accounts[id] || {};
    const result = acct.lastResult && acct.lastResult.date === today ? acct.lastResult : null;
    return {
      id,
      username: acct.name || "",
      signedForums: result ? result.signed : 0,
      current: signData.currentId === id
    };
  });
  const data = JSON.stringify({ items, cur, accounts }).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>贴吧 Lite</title>
  <style>
    :root {
      color-scheme: light;
      --ice: #82C4EF;
      --bg: #f5f6f8;
      --card: #fff;
      --text: #1c232b;
      --muted: #586472;
      --line: #e6e9ed;
      --off: #d6dce2;
      --blue: #235e85;
      --tint: #eaf5fc;
      --gutter: 16px;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        color-scheme: dark;
        --bg: #101215;
        --card: #1c2025;
        --text: #eef1f5;
        --muted: #acb6c1;
        --line: #32383f;
        --off: #525c68;
        --blue: var(--ice);
        --tint: #243948;
      }
    }

    *, *::after { box-sizing: border-box; }
    html { scroll-padding-bottom: calc(84px + env(safe-area-inset-bottom)); }
    * { -webkit-tap-highlight-color: transparent; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font: 15px/1.5 -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans CJK SC", sans-serif;
      -webkit-text-size-adjust: 100%;
    }
    button { border: 0; font: inherit; cursor: pointer; }
    button:active { opacity: .7; }
    :focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
    .page, .bar-inner {
      max-width: 672px;
      margin: auto;
      padding-left: calc(var(--gutter) + env(safe-area-inset-left));
      padding-right: calc(var(--gutter) + env(safe-area-inset-right));
    }
    .page {
      padding-top: calc(24px + env(safe-area-inset-top));
      padding-bottom: calc(96px + env(safe-area-inset-bottom));
    }
    .title-row { display: flex; align-items: center; gap: 14px; }
    .icon-link { display: inline-flex; color: #5b7a90; -webkit-tap-highlight-color: transparent; }
    .icon-link svg { width: 24px; height: 24px; display: block; }
    h1 { margin: 0; font-size: 24px; font-weight: 600; }
    h2 { margin: 22px 0 8px; color: var(--muted); font-size: 14px; font-weight: 600; }
    .card { padding: 0 var(--gutter); background: var(--card); border-radius: 12px; }
    .accounts { padding: 0; margin: 0; list-style: none; }
    .account, .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      min-height: 50px;
    }
    .account { padding: 12px 0; border-bottom: 1px solid var(--line); }
    .account-main { min-width: 0; }
    .account-title { display: flex; align-items: center; gap: 8px; }
    .account-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
    .current {
      flex: none;
      padding: 1px 6px;
      border-radius: 4px;
      background: var(--tint);
      color: var(--blue);
      font-size: 12px;
      white-space: nowrap;
    }
    .account-stats {
      display: flex;
      flex-wrap: wrap;
      gap: 2px 12px;
      margin-top: 4px;
      color: var(--muted);
      font-size: 13px;
      font-variant-numeric: tabular-nums;
    }
    .account-stats span { white-space: nowrap; }
    .remove {
      flex: none;
      min-width: 44px;
      min-height: 44px;
      padding: 0;
      background: transparent;
      color: var(--muted);
      font-size: 14px;
    }
    .empty { padding: 14px 0; border-bottom: 1px solid var(--line); color: var(--muted); font-size: 14px; }

    .row { cursor: pointer; }
    .row > span:first-child { min-width: 0; overflow-wrap: anywhere; }
    .row + .row { border-top: 1px solid var(--line); }
    .sw { position: relative; flex: none; width: 44px; height: 26px; }
    .sw input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    .track {
      position: absolute;
      inset: 0;
      border-radius: 13px;
      background: var(--off);
      pointer-events: none;
    }
    .track::after {
      content: "";
      display: block;
      margin: 3px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #fff;
      box-shadow: 0 1px 3px rgba(0,0,0,.15);
    }
    .sw input:checked + .track { background: var(--ice); }
    .sw input:checked + .track::after { transform: translateX(18px); }
    .sw input:focus-visible + .track { outline: 2px solid var(--blue); outline-offset: 3px; }
    @media (prefers-reduced-motion: no-preference) {
      .track { transition: background-color .15s; }
      .track::after { transition: transform .15s; }
    }

    .bar {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 10px 0 calc(4px + env(safe-area-inset-bottom) * 0.55);
      border-top: 1px solid var(--line);
      background: var(--card);
    }
    .bar-inner { display: grid; grid-template-columns: 1fr 1.3fr; gap: 12px; }
    .bar button { height: 46px; padding: 0 6px; border-radius: 9px; font-weight: 600; white-space: nowrap; }
    .reset { background: var(--bg); color: var(--text); }
    .save { background: var(--ice); color: #142e42; }
    #toast {
      display: none;
      position: fixed;
      top: 40%;
      left: 50%;
      transform: translateX(-50%);
      padding: 10px 18px;
      border-radius: 9px;
      background: #252c34;
      color: #fff;
      font-size: 14px;
      white-space: nowrap;
    }
    @media (max-width: 359px) {
      :root { --gutter: 12px; }
      body { font-size: 14px; }
    }
  </style>
</head>
<body>
  <main class="page">
    <div class="title-row">
      <h1>贴吧 Lite</h1>
      <a class="icon-link" href="https://t.me/nekosayaxChannel" aria-label="Telegram"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 4.4 19 19.1c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6 8.4-7.6c.4-.3-.1-.5-.6-.2L7.6 13.2 3.1 11.8c-1-.3-1-1 .2-1.4l17.5-6.7c.8-.3 1.5.2 1.1.7Z"/></svg></a>
      <a class="icon-link" href="https://github.com/nekosayax/TiebaLite" aria-label="GitHub"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.4-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .4.2.7.8.6A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg></a>
    </div>
    <section>
      <h2>签到</h2>
      <div class="card">
        <ul class="accounts" id="accounts" role="list"></ul>
        <div id="sign-toggle"></div>
      </div>
    </section>
    <div id="app"></div>
  </main>
  <footer class="bar">
    <div class="bar-inner">
      <button type="button" class="reset" id="reset">恢复默认</button>
      <button type="button" class="save" id="save">保存</button>
    </div>
  </footer>
  <div id="toast" role="status"></div>
  <script>
    var D=${data};
    var V={};
    var CBS={};
    D.items.forEach(function(it){V[it.k]=D.cur[it.k]?1:0});

    function element(tag, className, text) {
      var node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }

    var accounts = document.getElementById("accounts");
    function renderAccounts() {
      accounts.textContent = "";
      if (!D.accounts.length) {
        var empty = element("li", "empty", "暂无签到账号");
        empty.tabIndex = -1;
        accounts.appendChild(empty);
        return;
      }

      D.accounts.forEach(function(account) {
        var row = element("li", "account");
        var main = element("div", "account-main");
        var title = element("div", "account-title");
        var name = element("span", "account-name", account.username);
        name.title = account.username;
        title.appendChild(name);
        if (account.current) title.appendChild(element("span", "current", "当前账号"));

        var stats = element("div", "account-stats");
        stats.appendChild(element("span", "", "今日已签到 " + account.signedForums + " 个吧"));
        main.appendChild(title);
        main.appendChild(stats);

        var remove = element("button", "remove", "移除");
        remove.type = "button";
        remove.setAttribute("aria-label", "移除 " + account.username);
        remove.onclick = function() {
          fetch("/tbpure/remove-account?id=" + encodeURIComponent(account.id) + "&_t=" + Date.now(), { method: "POST" }).catch(function() {});
          var index = D.accounts.indexOf(account);
          D.accounts = D.accounts.filter(function(item) { return item.id !== account.id; });
          renderAccounts();
          var buttons = accounts.querySelectorAll(".remove");
          var next = buttons[Math.min(index, buttons.length - 1)] || accounts.firstElementChild;
          next.focus();
        };

        row.appendChild(main);
        row.appendChild(remove);
        accounts.appendChild(row);
      });
    }
    renderAccounts();
    if (D.accounts.length && (V.captureSign || V.signAll)) {
      fetch("/tbpure/sign-status?_t=" + Date.now()).then(function(r) { return r.json(); }).then(function(j) {
        if (!j || !j.ok || !Array.isArray(j.accounts)) return;
        var changed = false;
        j.accounts.forEach(function(s) {
          D.accounts.forEach(function(account) {
            if (account.id === s.id) { account.signedForums = s.signedForums; if (s.username) account.username = s.username; changed = true; }
          });
        });
        if (changed) renderAccounts();
      }).catch(function() {});
    }

    var groups = [
      { title: "首页", keys: ["hideVideoPost", "hideLotteryPost", "hideGamePromo", "hideInterestForum", "hideHotCard", "hideTopMaterial", "hideTopLive"] },
      { title: "搜索", keys: ["hideSearchWord", "hideRank", "hideQuickAccess", "hideSearchHot", "hideGuessLike", "hideRelatedUser", "hideSearchMiniApp"] },
      { title: "进吧", keys: ["hideBang"] },
      { title: "吧内", keys: ["hideForumHead", "hideForumActivity", "hideFriendForum", "hideRecForum", "hideHotTopic", "hideHotDiscuss", "hideDailyTopic", "hideFrsLotteryPost"] },
      { title: "我的", keys: ["hideAux", "hideProfilePromo", "hideCommonFunc"] },
      { title: "侧栏", keys: ["hideSidebarPromo", "hideSidebarTools", "hideSidebarAssets", "hideSidebarLeisure"] },
      { title: "其他", keys: ["hideAccountLevel", "hideForumLevel", "hideVipIcon", "hidePersonalIcon", "hideAchievementIcon"] }
    ];

    var itemsByKey = {};
    D.items.forEach(function(it) { itemsByKey[it.k] = it; });

    function makeRow(it) {
      var row = element("div", "row");
      var sw = element("span", "sw");
      var cb = element("input");
      cb.type = "checkbox";
      cb.setAttribute("role", "switch");
      cb.checked = !!V[it.k];
      CBS[it.k] = cb;
      cb.onchange = function(){V[it.k]=cb.checked?1:0};

      var track = element("span", "track");
      track.setAttribute("aria-hidden", "true");
      sw.appendChild(cb);
      sw.appendChild(track);
      row.appendChild(element("span", "", it.n));
      row.appendChild(sw);
      return row;
    }

    var app = document.getElementById("app");
    function addGroup(title, keys) {
      var section = element("section");
      section.appendChild(element("h2", "", title));
      var card = element("div", "card");
      keys.forEach(function(key) {
        if (itemsByKey[key]) card.appendChild(makeRow(itemsByKey[key]));
      });
      section.appendChild(card);
      app.appendChild(section);
    }

    if (itemsByKey.captureSign) {
      document.getElementById("sign-toggle").appendChild(makeRow(itemsByKey.captureSign));
    }
    if (itemsByKey.signAll) {
      document.getElementById("sign-toggle").appendChild(makeRow(itemsByKey.signAll));
    }
    groups.forEach(function(group) { addGroup(group.title, group.keys); });

    function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}
    document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存":"保存失败")}).catch(function(){toast("保存失败")})};
    var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败")})};
  </script>
</body>
</html>`;
}
