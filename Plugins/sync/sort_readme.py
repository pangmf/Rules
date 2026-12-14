#!/usr/bin/env python3
"""Sort Plugins/README.md plugin tables in place.

Rule (Pan, 2026-12-14): keep the tag groups; inside each group sort by
App initial letter, A-Z mixed: Chinese Apps by the pinyin initial of
their first character, English Apps by their first letter
(case-insensitive), Apps starting with a digit first. Within the same
initial, order by the full App name converted to pinyin/letters.
Plugins for the same App sit next to each other ordered by upstream
update time, newest first.

- App name: the README display name with the parenthetical filename
  disambiguation removed, then trailing descriptor suffixes stripped
  (去广告 / 净化 / 会员解锁 / 会员 / VIP / Pro / 功能增强 / 助手功能增强),
  plus the explicit alias table below for variants whose display name
  does not contain the App name. Prefix containment alone does NOT
  merge Apps (京东外卖 != 京东, 爱奇艺体育 != 爱奇艺,
  百度地图/文库/网盘/贴吧 are separate Apps). Leading symbols/emoji
  are ignored for the initial (📺 BiliBili sorts under B).
- Pinyin: the self-contained PINYIN table below (no third-party
  dependency) covers every Chinese character in the current App names
  plus common App-name characters. A Chinese character missing from
  the table sorts after the A-Z range and is reported on stderr; add
  it to PINYIN when that happens.
- Upstream update time: the `#!date` header of the plugin file the row
  links to (Loon .lpx preferred, else QX .conf, else Egern module).
  Rows without a date sort after dated rows of the same App; ties keep
  the previous order.
- New plugins: add the row anywhere inside its tag group, then run
  `python3 Plugins/sync/sort_readme.py` from the repo root.
"""
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
README = ROOT / "Plugins" / "README.md"

# Display-name variants that belong to an App whose name they do not start with.
ALIASES = {
    "Hey京东！": "京东",
    "XCameraAD": "今日水印相机",
    "微博助手功能增强": "微博",
    "Google区域搜索重定向": "Google",
    "美团App 12.67.403": "美团",
    " iRingo: 🌤 WeatherKit": "iRingo:WeatherKit",
}

SUFFIXES = ["助手功能增强", "会员解锁", "去广告", "功能增强", "净化", "会员", "VIP", "Pro"]

# 汉字 -> 拼音（无声调）。覆盖当前全部 App 名用字 + 常见 App 用字；
# 多音字按 App 名语境取音（如 银行/航旅 的 行=hang）。
_PINYIN_RAW = """
蔚wei 来lai 与yu 惊jing 城cheng
一yi 上shang 东dong 中zhong 丰feng 么me 之zhi 乎hu 乐le 九jiu 书shu 买mai
了le 云yun 享xiang 京jing 什shen 今jin 件jian 众zhong 优you 体ti 信xin
值zhi 克ke 全quan 具ju 出chu 到dao 加jia 务wu 动dong 卖mai 博bo 印yin
去qu 参can 发fa 取qu 叮ding 号hao 合he 吧ba 告gao 和he 咕gu 咖ka 咚dong
咪mi 哔bi 哩li 啡fei 喜xi 回hui 团tuan 国guo 图tu 地di 埋mai 基ji 堆dui
墨mo 外wai 多duo 大da 天tian 夸kua 奇qi 媒mei 宇yu 安an 宙zhou 宝bao
家jia 小xiao 屏ping 山shan 工gong 市shi 帆fan 幸xing 广guang 库ku 店dian
度du 开kai 彩cai 得de 微wei 德de 快kuai 息xi 惠hui 想xiang 我wo 截jie
手shou 扑pu 扫sao 抓zhua 抖dou 拉la 拦lan 拼pin 掌zhang 描miao 插cha
收shou 教jiao 数shu 文wen 新xin 旅lv 日ri 易yi 服fu 本ben 机ji 来lai
极ji 果guo 染ran 柚you 格ge 档dang 检jian 榜bang 横heng 每mei 气qi 氪ke
水shui 污wu 汽qi 波bo 活huo 流liu 测ce 淘tao 添tian 港gang 游you 滴di
点dian 热re 爱ai 版ban 物wu 猪zhu 王wang 环huan 球qiu 理li 瑞rui 瓣ban
生sheng 用yong 电dian 番fan 百bai 盒he 盘pan 盟meng 相xiang 看kan 知zhi
石shi 社she 票piao 移yi 窝wo 站zhan 笔bi 签qian 米mi 粉fen 红hong 纵zong
络luo 网wang 美mei 者zhe 联lian 聚ju 育yu 能neng 腾teng 自zi 航hang 艺yi
节jie 芒mang 英ying 茄qie 获huo 菜cai 萤ying 营ying 虎hu 蚕can 蜂feng
行hang 视shi 解jie 讯xun 记ji 评ping 试shi 说shuo 豆dou 象xiang 财cai
账zhang 贴tie 超chao 路lu 车che 转zhuan 轻qing 迅xun 运yun 通tong 速su
酷ku 里li 金jin 铁tie 银yin 锁suo 键jian 闲xian 防fang 阿a 雄xiong 雅ya
集ji 雪xue 雷lei 音yin 页ye 顺shun 频pin 风feng 飞fei 香xiang 马ma 高gao
鱼yu 鸟niao 麦mai 黑hei 人ren 民min 长chang 重zhong 直zhi 播bo 闻wen
购gou 打da 酒jiu 火huo 支zhi 付fu 饿e 狗gou 猫mao 熊xiong 鹅e 牙ya 斗dou
房fang 产chan 瓜gua 子zi 二er 贝bei 壳ke 找zhao 链lian 居ju 客ke 拍pai
柠ning 檬meng 橙cheng 葡pu 萄tao 草cao 莓mei 樱ying 桃tao 李li 杏xing
梨li 柿shi 榴liu 莲lian 椰ye 芒mang 菠bo 萝luo 蜜mi 哈ha 密mi 瓜gua
龙long 虾xia 蟹xie 贝bei 螺luo 鲸jing 鲨sha 章zhang 鱼yu 龟gui 蛇she
兔tu 鼠shu 牛niu 羊yang 猴hou 鸡ji 鸭ya 鹅e 鸽ge 鹰ying 狼lang 狐hu
豹bao 鹿lu 麒qi 麟lin 凤feng 凰huang 孔kong 雀que 燕yan 莺ying 蝶die
蜂feng 蚁yi 蜘zhi 蛛zhu 蝎xie 蟹xie 影ying 院yuan 剧ju 场chang 馆guan
博bo 物wu 馆guan 美mei 术shu 馆guan 图tu 书shu 馆guan 学xue 校xiao
大da 学xue 中zhong 学xue 小xiao 学xue 幼you 儿er 园yuan 培pei 训xun
考kao 研yan 公gong 考kao 教jiao 师shi 资zi 格ge 证zheng 驾jia 照zhao
医yi 院yuan 药yao 房fang 健jian 康kang 挂gua 号hao 问wen 诊zhen 牙ya
科ke 眼yan 科ke 皮pi 肤fu 美mei 容rong 美mei 发fa 美mei 甲jia 按an 摩mo
足zu 浴yu 健jian 身shen 瑜yu 伽jia 跑pao 步bu 骑qi 登deng 山shan
露lu 营ying 钓diao 鱼yu 滑hua 雪xue 潜qian 水shui 冲chong 浪lang 帆fan
船chuan 飞fei 机ji 火huo 车che 高gao 铁tie 地di 铁tie 公gong 交jiao
出chu 租zu 网wang 约yue 顺shun 风feng 专zhuan 快kuai 巴ba 士shi 轮lun
渡du 桥qiao 隧sui 道dao 高gao 速su 国guo 道dao 省sheng 道dao 县xian
乡xiang 镇zhen 村cun 社she 区qu 小xiao 区qu 楼lou 盘pan 物wu 业ye
装zhuang 修xiu 家jia 具ju 家jia 电dian 灯deng 具ju 厨chu 房fang 卫wei
浴yu 阳yang 台tai 花hua 园yuan 庭ting 院yuan 别bie 墅shu 公gong 寓yu
写xie 字zi 楼lou 商shang 场chang 超chao 市shi 便bian 利li 店dian 菜cai
场chang 集ji 市shi 夜ye 市shi 摊tan 位wei 铺pu 面mian 门men 店dian
"""
PINYIN = {}
for _tok in _PINYIN_RAW.split():
    if len(_tok) >= 2 and "\u4e00" <= _tok[0] <= "\u9fff":
        PINYIN[_tok[0]] = _tok[1:]

UNKNOWN = set()


def app_name(display: str) -> str:
    name = re.sub(r"（[^）]*\.lpx）$", "", display).strip()
    if name in ALIASES:
        return ALIASES[name]
    changed = True
    while changed:
        changed = False
        for suf in SUFFIXES:
            if name.endswith(suf) and len(name) > len(suf):
                name = name[: -len(suf)].strip()
                changed = True
    return ALIASES.get(name, name)


def pinyin_key(app: str) -> str:
    """App name -> sortable letter string (pinyin for Chinese chars)."""
    parts = []
    for ch in app:
        if ch.isascii() and ch.isalnum():
            parts.append(ch.lower())
        elif ch in PINYIN:
            parts.append(PINYIN[ch])
        elif "\u4e00" <= ch <= "\u9fff":
            UNKNOWN.add(ch)
            parts.append("{" + ch)  # after the A-Z range
        # symbols / emoji / spaces are ignored
    return "".join(parts)


def initial_rank(app: str, key: str) -> int:
    stripped = re.sub(r"^[^0-9A-Za-z\u4e00-\u9fff]+", "", app)
    if stripped and stripped[0].isdigit():
        return 0  # digit-leading Apps first
    if key and key[0].isascii() and key[0].isalpha():
        return 1  # A-Z mixed (English letter / Chinese pinyin initial)
    return 2  # unknown-character fallback, after A-Z


def parse_date(raw: str):
    raw = raw.strip()
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%d", "%Y.%m.%d"):
        try:
            return datetime.strptime(raw, fmt)
        except ValueError:
            continue
    return None


def row_date(row: str):
    # Prefer the Loon plugin file, fall back to QX conf / Egern module.
    for pat in (r"Plugins/loon/([^)\s]+\.lpx)", r"Plugins/qx/([^)\s]+\.conf)",
                r"Plugins/egern/module/([^)\s]+\.ya?ml)"):
        m = re.search(pat, row)
        if not m:
            continue
        sub = {"lpx": "loon", "conf": "qx"}.get(m.group(1).rsplit(".", 1)[-1], "egern/module")
        path = ROOT / "Plugins" / sub / m.group(1)
        if not path.exists():
            continue
        for line in path.read_text(errors="ignore").splitlines()[:40]:
            dm = re.match(r"#!\s*date\s*=\s*(.*)", line, re.I)
            if dm:
                return parse_date(dm.group(1))
        return None
    return None


def sort_key(item):
    idx, row = item
    display = row.strip().strip("|").split("|")[0].strip()
    app = app_name(display)
    key = pinyin_key(app)
    date = row_date(row)
    # Initial letter A-Z mixed (digits first); then full App name in
    # pinyin/letters; same App: date desc, undated last; stable ties.
    return (initial_rank(app, key), key, app.casefold(),
            date is None, -(date.timestamp()) if date else 0, idx)


def main() -> int:
    lines = README.read_text().splitlines()
    out, i, moved = [], 0, 0
    while i < len(lines):
        if lines[i].startswith("| 名称 |"):
            header, sep = lines[i], lines[i + 1]
            rows, j = [], i + 2
            while j < len(lines) and lines[j].startswith("| "):
                rows.append(lines[j])
                j += 1
            ordered = [r for _, r in sorted(enumerate(rows), key=sort_key)]
            moved += sum(1 for a, b in zip(rows, ordered) if a != b)
            out += [header, sep] + ordered
            i = j
        else:
            out.append(lines[i])
            i += 1
    README.write_text("\n".join(out) + "\n")
    print(f"sorted {README}: {moved} row positions changed")
    if UNKNOWN:
        print("warning: no pinyin for " + "".join(sorted(UNKNOWN)) +
              " (sorted after A-Z; add to PINYIN in sort_readme.py)",
              file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
