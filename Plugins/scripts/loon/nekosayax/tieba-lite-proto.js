
let savedCfg = {}; try { savedCfg = JSON.parse($persistentStore.read("TiebaConfig") || "{}"); } catch (e) {}
const argNames = { hideRecForum: "隐藏吧内热门吧推荐", hideHotTopic: "隐藏吧内热点", hideHotDiscuss: "隐藏吧内吧友热议", hideVideoPost: "隐藏推荐页视频帖", hideLotteryPost: "隐藏推荐页抽奖帖", hideGamePromo: "隐藏推荐页游戏推广帖", hideInterestForum: "隐藏推荐页你可能感兴趣的吧", hideHotCard: "隐藏推荐页实时热点", hideDailyTopic: "隐藏吧内每日话题", hideFrsLotteryPost: "隐藏吧内抽奖帖", hideAccountLevel: "隐藏用户账号等级", hideForumLevel: "隐藏用户吧等级", hideVipIcon: "隐藏用户 VIP 图标", hidePersonalIcon: "隐藏用户印记徽章", hideAchievementIcon: "隐藏用户成就徽章" };
let tiebaArgs = {};
for (const k of ["hideRecForum","hideHotTopic","hideHotDiscuss","hideVideoPost","hideLotteryPost","hideGamePromo","hideInterestForum","hideHotCard","hideDailyTopic","hideFrsLotteryPost","hideAccountLevel","hideForumLevel","hideVipIcon","hidePersonalIcon","hideAchievementIcon"]) tiebaArgs[k] = (k in savedCfg ? savedCfg[k] === 1 : $argument[argNames[k]] === true) ? 1 : 0;
const resStatus = $response.status;
if(resStatus !== 200) {
    $done({});
} else {
    const url = $request.url;
    const binaryBody = $response.body;
    let body = binaryBody instanceof Uint8Array ? binaryBody : new Uint8Array(binaryBody);
    if (url.includes("frs/page")) body = editData(body, data => editFields(data, (f, content) => {
        if (f.no === 99 || f.no === 100 || f.no === 116) return null;
        if (f.no === 23) return scalarTruthy(content, 13) ? null : undefined;
        if (f.no === 2) return editFields(content, (g, forum) => {
            if (g.no === 32) return null;
            if (g.no === 33) return clearBannerGoods(forum);
            return undefined;
        });
        if (f.no === 7) return threadDrop(content, false, tiebaArgs.hideFrsLotteryPost === 1, false) ? null : undefined;
        if (f.no === 126) return editFields(content, (g, page) => g.no === 2 && feedDrop(page) ? null : undefined);
        return undefined;
    }));
    else if (url.includes("ad/getFeedAd")) body = editData(body, data => editFields(data, f => f.no >= 1 && f.no <= 4 ? null : undefined));
    else if (url.includes("b/ad/adBid")) body = editData(body, data => editFields(data, (f, content) => f.no === 1 ? editFields(content, (g, banner) => {
        if (g.no === 5) return null;
        if (g.no === 1) return dropFieldsIn(banner, [30]);
        return undefined;
    }) : undefined));
    else if (url.includes("pb/page")) {
        if (url.includes("302001")) body = editData(body, data => editFields(data, (f, content) => {
            if (f.no === 12) return editFields(content, (g, banner) => {
                if (g.no === 1) return dropFieldsIn(banner, [30]);
                if (g.no === 5) return dropFieldsIn(banner, [30, 38]);
                return undefined;
            });
            if (f.no === 55) return scalarTruthy(content, 1) ? null : undefined;
            if (f.no === 6) return dropFieldsIn(content, [54, 55, 67]);
            return undefined;
        }));
        else if (url.includes("309751")) body = editData(body, data => editFields(data, (f, content) => f.no === 6 || f.no === 7 ? dropFieldsIn(content, [54, 55, 67]) : undefined));
    }
    else if (url.includes("excellent/personalized")) body = editData(body, data => editFields(data, (f, content) => {
        if (f.no === 17) return null;
        if (f.no === 9) return clearBannerGoods(content);
        if (f.no === 2) return threadDrop(content, tiebaArgs.hideVideoPost === 1, tiebaArgs.hideLotteryPost === 1, tiebaArgs.hideGamePromo === 1) ? null : undefined;
        if (f.no === 27) return filterLayout(content);
        return undefined;
    }));
    else if (url.includes("frs/threadlist")) body = editData(body, data => editFields(data, (f, content) => f.no === 3 ? clearBannerGoods(content) : undefined));
    else if (url.includes("frs/generalTabList")) body = editData(body, data => editFields(data, (f, content) => f.no === 10 ? dropFieldsIn(content, [30]) : undefined));
    if (url.includes("frs/page") || url.includes("frs/threadlist") || url.includes("frs/generalTabList") || url.includes("pb/page") || url.includes("excellent/personalized")) body = removeUserBadges(body, tiebaArgs, url);

    $done({body});
}

function editData(bytes, edit) {
    return editFields(bytes, (f, content) => f.no === 2 ? edit(content) : undefined);
}

function editFields(bytes, edit) {
    const fields = parseFields(bytes);
    if (!fields) return bytes;
    let changed = false;
    const parts = [];
    for (const f of fields) {
        if (f.wireType !== 2) { parts.push(bytes.subarray(f.start, f.end)); continue; }
        const content = bytes.subarray(f.contentStart, f.end);
        const result = edit(f, content);
        if (result === undefined) parts.push(bytes.subarray(f.start, f.end));
        else if (result === null) changed = true;
        else if (result === content) parts.push(bytes.subarray(f.start, f.end));
        else { parts.push(encodeField(f.no, result)); changed = true; }
    }
    if (!changed) return bytes;
    const total = parts.reduce((sum, p) => sum + p.length, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    for (const p of parts) { out.set(p, offset); offset += p.length; }
    return out;
}

function dropFieldsIn(bytes, numbers) {
    return editFields(bytes, f => numbers.includes(f.no) ? null : undefined);
}

function clearBannerGoods(banner) {
    return editFields(banner, (f, app) => f.no === 1 ? dropFieldsIn(app, [30]) : undefined);
}

function scalarTruthy(bytes, no) {
    const fields = parseFields(bytes);
    if (!fields) return false;
    for (const f of fields) {
        if (f.no !== no) continue;
        if (f.wireType === 0) {
            const v = readVarint(bytes, f.contentStart);
            return !!v && !!v[0];
        }
        if (f.wireType === 2) return f.end > f.contentStart;
        return true;
    }
    return false;
}

function threadDrop(thread, filterVideo, filterLottery, filterGame) {
    const fields = parseFields(thread);
    if (!fields) return false;
    for (const f of fields) {
        if (f.no === 113) return true;
        if (filterVideo && f.no === 79) return true;
        if (filterLottery && f.no === 249) return true;
        if (filterLottery && f.no === 26 && f.wireType === 0) {
            const v = readVarint(thread, f.contentStart);
            if (v && v[0] === 76) return true;
        }
        if (filterGame && f.no === 234 && f.wireType === 2) {
            const kv = thread.subarray(f.contentStart, f.end);
            const kvFields = parseFields(kv);
            if (kvFields && fieldString(kv, kvFields, 1) === "card_type" && fieldString(kv, kvFields, 2) === "jointGame") return true;
        }
    }
    return false;
}

function feedDrop(item) {
    const fields = parseFields(item);
    if (!fields) return false;
    const type = fieldString(item, fields, 1);
    if (tiebaArgs.hideRecForum === 1 && type === "sideway_vertical") {
        const payload = fields.find(f => f.no === 15 && f.wireType === 2);
        if (payload && nestedFieldString(item.subarray(payload.contentStart, payload.end), [4, 1]) === "recommend_forum") return true;
    }
    if (tiebaArgs.hideHotTopic === 1 && type === "hot_topic_card") return true;
    if (tiebaArgs.hideDailyTopic === 1 && hasCardId(item, "daily_topic_card")) return true;
    const feedField = fields.find(f => f.no === 2 && f.wireType === 2);
    if (!feedField) return false;
    const feed = item.subarray(feedField.contentStart, feedField.end);
    const feedFields = parseFields(feed);
    if (!feedFields) return false;
    for (const f of feedFields) {
        if (f.no !== 5 || f.wireType !== 2) continue;
        const kv = feed.subarray(f.contentStart, f.end);
        const kvFields = parseFields(kv);
        if (!kvFields) continue;
        const key = fieldString(kv, kvFields, 1);
        const value = fieldString(kv, kvFields, 2);
        if (key === "is_live_card" && value === "1") return true;
        if (tiebaArgs.hideRecForum === 1 && (key === "recommend_forum" || key === "rec_forum_card_scene")) return true;
        if (tiebaArgs.hideHotTopic === 1 && (key === "hot_topic_card" || key === "feed_hot_topic")) return true;
        if (tiebaArgs.hideDailyTopic === 1 && key === "card_type" && value === "daily_topic_card") return true;
        if (tiebaArgs.hideHotDiscuss === 1 && key === "card_type" && value === "comment_live_card") return true;
        if (tiebaArgs.hideFrsLotteryPost === 1 && key === "thread_type" && value === "76") return true;
    }
    return false;
}

function hasCardId(bytes, word) {
    for (let i = 0; i + word.length < bytes.length; i++) {
        if (bytes[i] !== word.length) continue;
        let match = true;
        for (let j = 0; j < word.length; j++) {
            if (bytes[i + 1 + j] !== word.charCodeAt(j)) { match = false; break; }
        }
        if (match) return true;
    }
    return false;
}

function filterLayout(layout) {
    return editFields(layout, (f, entry) => {
        if (f.no !== 1) return undefined;
        if (tiebaArgs.hideLotteryPost === 1 && layoutEntryMatch(entry, "brandLotteryAd")) return null;
        if (tiebaArgs.hideGamePromo === 1 && layoutEntryMatch(entry, "jointGame")) return null;
        if (tiebaArgs.hideInterestForum === 1 && layoutEntryMatch(entry, "recommend_forum")) return null;
        if (tiebaArgs.hideHotCard === 1 && layoutEntryMatch(entry, "hot_card")) return null;
        return undefined;
    });
}

function nestedFieldString(bytes, path) {
    let current = bytes;
    for (let i = 0; i < path.length; i++) {
        if (!current) return "";
        const fields = parseFields(current);
        if (!fields) return "";
        if (i === path.length - 1) return fieldString(current, fields, path[i]);
        const next = fields.find(f => f.no === path[i] && f.wireType === 2);
        if (!next) return "";
        current = current.subarray(next.contentStart, next.end);
    }
    return "";
}

function layoutEntryMatch(content, kind) {
    const fields = parseFields(content);
    if (!fields) return false;
    const type = fieldString(content, fields, 1);
    if (kind === "hot_card") return type === "hot_card" || type === "multi_thread_card";
    if (kind === "recommend_forum") {
        if (type !== "sideway_vertical") return false;
        const payload = fields.find(f => f.no === 15 && f.wireType === 2);
        return !!payload && nestedFieldString(content.subarray(payload.contentStart, payload.end), [4, 1]) === "recommend_forum";
    }
    if (type !== "feed") return false;
    const feedField = fields.find(f => f.no === 2 && f.wireType === 2);
    if (!feedField) return false;
    const feed = content.subarray(feedField.contentStart, feedField.end);
    const feedFields = parseFields(feed);
    if (!feedFields) return false;
    for (const f of feedFields) {
        if (f.no !== 7 || f.wireType !== 2) continue;
        const kv = feed.subarray(f.contentStart, f.end);
        const kvFields = parseFields(kv);
        if (kvFields && fieldString(kv, kvFields, 1) === "card_type" && fieldString(kv, kvFields, 2) === kind) return true;
    }
    return false;
}

function removeUserBadges(body, args, url) {
    const hidden = {};
    if (args.hideAccountLevel === 1) { hidden.user_growth_level = 1; hidden.growth_level = 1; }
    if (args.hideForumLevel === 1) hidden.forum_level = 1;
    if (args.hideVipIcon === 1) hidden.vip = 1;
    if (args.hidePersonalIcon === 1) { hidden.personal_icon = 1; hidden.icon = 1; }
    if (args.hideAchievementIcon === 1) { hidden.achievement_forum_icon = 1; hidden.achievement_forum = 1; }
    if (!body || !Object.keys(hidden).length) return body;
    const bytes = body instanceof Uint8Array ? body : new Uint8Array(body);
    let allowed = null;
    if (url && url.includes("frs/page")) allowed = [{2:1},{7:1,17:1,126:1},{2:1,154:1,155:1,234:1},{1:1,2:1},{1:1,2:1,7:1},{2:1,5:1},{2:1}];
    else if (url && url.includes("frs/generalTabList")) allowed = [{2:1},{1:1,3:1,14:1},{1:1,18:1,154:1,155:1},{1:1,2:1,154:1,155:1},{1:1,2:1,7:1},{2:1,5:1},{2:1}];
    else if (url && url.includes("excellent/personalized")) allowed = [{2:1},{2:1,27:1},{1:1,11:1,18:1,234:1},{1:1,2:1,5:1,7:1,154:1,155:1},{1:1,2:1,5:1,7:1},{1:1,2:1,5:1,7:1},{2:1,5:1}];
    else if (url && url.includes("pb/page") && !url.includes("302001")) allowed = [{2:1},{1:1,5:1,6:1,7:1},{18:1,81:1,154:1,155:1},{1:1,154:1,155:1},{1:1,2:1},{2:1}];
    let marks = null;
    if (!allowed) {
        const patterns = Object.keys(hidden).map(k => k === "vip" ? "\x03vip" : k);
        patterns.push("head_tag", "icon_type");
        let text = "";
        for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
        marks = [];
        for (const pattern of patterns) {
            let at = text.indexOf(pattern);
            while (at >= 0) { marks.push(at); at = text.indexOf(pattern, at + 1); }
        }
        if (!marks.length) return body;
        marks.sort((a, b) => a - b);
    }
    const edits = [];
    const lengths = {};
    collectBadgeEdits(bytes, hidden, marks, 0, 0, allowed, edits, lengths, []);
    if (!edits.length) return body;
    const lengthKeys = Object.keys(lengths).sort((a, b) => lengths[b].parents.length - lengths[a].parents.length);
    for (const key of lengthKeys) {
        const item = lengths[key];
        let value = item.value + item.delta;
        const prefix = [];
        while (value > 127) { prefix.push((value & 127) | 128); value = Math.floor(value / 128); }
        prefix.push(value);
        const sizeDiff = prefix.length - (item.end - Number(key));
        if (sizeDiff) for (const parent of item.parents) lengths[parent].delta += sizeDiff;
        edits.push([Number(key), item.end, new Uint8Array(prefix)]);
    }
    edits.sort((a, b) => a[0] - b[0]);
    return applyEdits(bytes, edits);
}

function collectBadgeEdits(bytes, hidden, marks, base, depth, allowed, edits, lengths, stack) {
    if (depth > 20) return;
    let pos = 0;
    while (pos < bytes.length) {
        const start = pos;
        let tag = 0, shift = 0, b;
        do { if (pos >= bytes.length) return; b = bytes[pos++]; tag += (b & 127) * Math.pow(2, shift); shift += 7; } while (b >= 128);
        const no = Math.floor(tag / 8);
        const wireType = tag % 8;
        if (no < 1 || no > 10000) return;
        let contentStart = pos;
        let lenStart = -1, lenValue = 0;
        if (wireType === 0) {
            do { if (pos >= bytes.length) return; b = bytes[pos++]; } while (b >= 128);
        } else if (wireType === 1) pos += 8;
        else if (wireType === 5) pos += 4;
        else if (wireType === 2) {
            lenStart = pos;
            let shift2 = 0;
            do { if (pos >= bytes.length) return; b = bytes[pos++]; lenValue += (b & 127) * Math.pow(2, shift2); shift2 += 7; } while (b >= 128);
            contentStart = pos;
            pos += lenValue;
        } else return;
        if (pos > bytes.length) return;
        if (wireType !== 2 || (allowed && (depth >= allowed.length || !allowed[depth][no])) || (marks && !hasBadgeMark(marks, base + contentStart, base + pos))) continue;
        const content = bytes.subarray(contentStart, pos);
        let replacement = undefined;
        if (no === 154 && hidden[badgeEntryType(content)]) replacement = null;
        else if (no === 2 && hidden[componentIconType(content)]) replacement = null;
        else {
            const headTag = rewriteHeadTag(content, hidden);
            if (headTag) replacement = encodeField(no, headTag);
        }
        if (replacement !== undefined) {
            edits.push([base + start, base + pos, replacement]);
            const delta = (replacement ? replacement.length : 0) - (pos - start);
            for (const key of stack) lengths[key].delta += delta;
            continue;
        }
        const key = base + lenStart;
        lengths[key] = { end: base + contentStart, value: lenValue, delta: 0, parents: stack.slice() };
        stack.push(key);
        collectBadgeEdits(content, hidden, marks, base + contentStart, depth + 1, allowed, edits, lengths, stack);
        stack.pop();
        if (!lengths[key].delta) delete lengths[key];
    }
}

function applyEdits(bytes, edits) {
    if (!edits.length) return bytes;
    let total = bytes.length;
    for (const e of edits) total += (e[2] ? e[2].length : 0) - (e[1] - e[0]);
    const out = new Uint8Array(total);
    let offset = 0, cursor = 0;
    for (const e of edits) {
        out.set(bytes.subarray(cursor, e[0]), offset);
        offset += e[0] - cursor;
        if (e[2]) { out.set(e[2], offset); offset += e[2].length; }
        cursor = e[1];
    }
    out.set(bytes.subarray(cursor), offset);
    return out;
}

function parseFields(bytes) {
    const fields = [];
    let pos = 0;
    while (pos < bytes.length) {
        const start = pos;
        const tag = readVarint(bytes, pos);
        if (!tag || tag[0] === null) return null;
        pos = tag[1];
        const no = Math.floor(tag[0] / 8);
        const wireType = tag[0] % 8;
        if (no < 1 || no > 10000) return null;
        let contentStart = pos;
        if (wireType === 0) {
            const v = readVarint(bytes, pos);
            if (!v) return null;
            pos = v[1];
        } else if (wireType === 1) {
            pos += 8;
            if (pos > bytes.length) return null;
        } else if (wireType === 5) {
            pos += 4;
            if (pos > bytes.length) return null;
        } else if (wireType === 2) {
            const len = readVarint(bytes, pos);
            if (!len || len[0] === null) return null;
            pos = len[1];
            contentStart = pos;
            pos += len[0];
            if (pos > bytes.length) return null;
        } else return null;
        fields.push({ no, wireType, start, contentStart, end: pos });
    }
    return fields.length ? fields : null;
}

function readVarint(bytes, pos) {
    let value = 0;
    let shift = 0;
    while (pos < bytes.length) {
        const b = bytes[pos++];
        if (shift < 35) value += (b & 127) * Math.pow(2, shift);
        else if (b & 127) value = null;
        shift += 7;
        if (b < 128) return [value, pos];
        if (shift > 70) return null;
    }
    return null;
}

function encodeField(no, content) {
    const prefix = [];
    let tag = no * 8 + 2;
    while (tag > 127) { prefix.push((tag & 127) | 128); tag = Math.floor(tag / 128); }
    prefix.push(tag);
    let len = content.length;
    while (len > 127) { prefix.push((len & 127) | 128); len = Math.floor(len / 128); }
    prefix.push(len);
    const out = new Uint8Array(prefix.length + content.length);
    out.set(prefix, 0);
    out.set(content, prefix.length);
    return out;
}

function byteString(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return s;
}

function stringBytes(s) {
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 255;
    return out;
}

function fieldString(bytes, fields, no) {
    for (const f of fields) {
        if (f.no === no && f.wireType === 2 && f.end - f.contentStart <= 64) {
            return byteString(bytes.subarray(f.contentStart, f.end));
        }
    }
    return "";
}

function badgeEntryType(content) {
    let type = "", has2 = false, has3 = false, pos = 0;
    while (pos < content.length) {
        let tag = 0, shift = 0, b;
        do { if (pos >= content.length) return ""; b = content[pos++]; tag += (b & 127) * Math.pow(2, shift); shift += 7; } while (b >= 128);
        const no = Math.floor(tag / 8), wireType = tag % 8;
        if (no < 1 || no > 10000) return "";
        if (wireType === 0) { do { if (pos >= content.length) return ""; b = content[pos++]; } while (b >= 128); }
        else if (wireType === 1) pos += 8;
        else if (wireType === 5) pos += 4;
        else if (wireType === 2) {
            let len = 0; shift = 0;
            do { if (pos >= content.length) return ""; b = content[pos++]; len += (b & 127) * Math.pow(2, shift); shift += 7; } while (b >= 128);
            if (pos + len > content.length) return "";
            if (no === 1 && len <= 64) type = byteString(content.subarray(pos, pos + len));
            if (no === 2) has2 = true;
            if (no === 3) has3 = true;
            pos += len;
        } else return "";
        if (pos > content.length) return "";
    }
    return type && has2 && has3 ? type : "";
}

function componentIconType(content) {
    let pos = 0;
    while (pos < content.length) {
        let tag = 0, shift = 0, b;
        do { if (pos >= content.length) return ""; b = content[pos++]; tag += (b & 127) * Math.pow(2, shift); shift += 7; } while (b >= 128);
        const no = Math.floor(tag / 8), wireType = tag % 8;
        if (no < 1 || no > 10000) return "";
        if (wireType === 0) { do { if (pos >= content.length) return ""; b = content[pos++]; } while (b >= 128); }
        else if (wireType === 1) pos += 8;
        else if (wireType === 5) pos += 4;
        else if (wireType === 2) {
            let len = 0; shift = 0;
            do { if (pos >= content.length) return ""; b = content[pos++]; len += (b & 127) * Math.pow(2, shift); shift += 7; } while (b >= 128);
            if (pos + len > content.length) return "";
            if (no === 8) {
                const kv = content.subarray(pos, pos + len);
                const kvFields = parseFields(kv);
                if (kvFields && fieldString(kv, kvFields, 1) === "icon_type") return fieldString(kv, kvFields, 2);
            }
            pos += len;
        } else return "";
        if (pos > content.length) return "";
    }
    return "";
}

function rewriteHeadTag(content, hidden) {
    if (content.length < 10 || content[0] !== 10 || content[1] !== 8) return null;
    const fields = parseFields(content);
    if (!fields || fieldString(content, fields, 1) !== "head_tag") return null;
    let valueField = null;
    for (const f of fields) if (f.no === 2 && f.wireType === 2) valueField = f;
    if (!valueField) return null;
    const valueBytes = content.subarray(valueField.contentStart, valueField.end);
    for (let i = 0; i < valueBytes.length; i++) if (valueBytes[i] > 127) return null;
    let list;
    try { list = JSON.parse(byteString(valueBytes)); } catch (e) { return null; }
    if (!Array.isArray(list)) return null;
    const kept = list.filter(item => {
        try { return !hidden[JSON.parse(item).tag_type]; } catch (e) { return true; }
    });
    if (kept.length === list.length) return null;
    const parts = [];
    for (const f of fields) {
        if (f === valueField) parts.push(encodeField(2, stringBytes(JSON.stringify(kept))));
        else parts.push(content.subarray(f.start, f.end));
    }
    const total = parts.reduce((sum, p) => sum + p.length, 0);
    const out = new Uint8Array(total);
    let offset = 0;
    for (const p of parts) { out.set(p, offset); offset += p.length; }
    return out;
}

function hasBadgeMark(marks, start, end) {
    let lo = 0;
    let hi = marks.length;
    while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (marks[mid] < start) lo = mid + 1;
        else hi = mid;
    }
    return lo < marks.length && marks[lo] < end;
}
