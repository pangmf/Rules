// 样式目录: 名字、说明、支持的尺寸. 桌面和 App 里的预览都从这里画
import { Image, Rectangle, RoundedRectangle, ZStack } from "scripting"
import { getDefaults } from "../look"
import type { Family, Paint } from "../look"
import { Large, Medium, Small } from "./board"
import { DenseL, FlowL, TableL, TableM, TableS } from "./data"
import { CodesS, LockCodes, LockCount, LockLine, LockRoad, RouteM, StationL, StationM } from "./one"
import { C, setPaint } from "./parts"
import type { P } from "./parts"
import { FilmL, FilmM, MapL, TicketL, TicketM, TicketS } from "./show"

export type Kind = "全景" | "美观" | "数据" | "单一用途"
export type Style = { name: string; kind: Kind; text: string; views: Partial<Record<Family, (p: P) => any>> }
export const STYLES: Style[] = [
  { name: "全景看板", kind: "全景", text: "四类各几件，最该取的一件，在路上的走到哪了。点数字换一类，点一件展开", views: { systemSmall: Small, systemMedium: Medium, systemLarge: Large } },
  { name: "取件票", kind: "美观", text: "像一张登机牌，上面是取件码，下面是路线", views: { systemSmall: TicketS, systemMedium: TicketM, systemLarge: TicketL } },
  { name: "大片", kind: "美观", text: "商品图占一大块，点小图换一件", views: { systemMedium: FilmM, systemLarge: FilmL } },
  { name: "路线图", kind: "美观", text: "在路上的一件经过了哪些城市，按真实位置连成线。还没走过两个城市时换成取件票", views: { systemLarge: MapL } },
  { name: "表格", kind: "数据", text: "一行一件，大号可以分类、翻页、点开", views: { systemSmall: TableS, systemMedium: TableM, systemLarge: TableL } },
  { name: "紧凑表格", kind: "数据", text: "一屏 11 件，五列对齐，只看不点", views: { systemLarge: DenseL } },
  { name: "流水", kind: "数据", text: "所有件的动态按时间排在一起", views: { systemLarge: FlowL } },
  { name: "按驿站", kind: "单一用途", text: "同一个驿站的取件码放一起", views: { systemMedium: StationM, systemLarge: StationL } },
  { name: "路线", kind: "单一用途", text: "在路上的一件从哪到哪，点右上角换下一件", views: { systemMedium: RouteM } },
  { name: "取件码", kind: "单一用途", text: "只放取件码", views: { systemSmall: CodesS, accessoryRectangular: LockCodes, accessoryInline: LockLine } },
  { name: "件数", kind: "单一用途", text: "几件待取，没有待取的就写在路上几件", views: { accessoryCircular: LockCount } },
  { name: "进度", kind: "单一用途", text: "最近在路上的那件走到哪了", views: { accessoryRectangular: LockRoad } },
]
export const stylesFor = (f: Family) => STYLES.filter(s => s.views[f])
export const defaultOf = (f: Family): Style => { const all = stylesFor(f), id = getDefaults()[f]; return all.find(s => s.name === id) ?? all[0] }
/** 桌面参数里写样式名. 没写、写错或这个尺寸没有的, 用默认的 */
export const styleOf = (param: string | null | undefined, f: Family) => stylesFor(f).find(s => s.name === param?.trim()) ?? defaultOf(f)

// 本地修正，同步保留: 素净走系统材质 widgetBackground (Clear/Tinted 下系统换液态玻璃), 自定义纯色仍走 widgetBackground;
// 图片模式 paint.back 只是 #000 垫底, 必须把 paint.photo 画出来, 否则背景纯黑
/** 画一个小组件. App 里预览时自己画底色和圆角 */
export function draw(style: Style, family: Family, paint: Paint, p: P) {
  setPaint(paint)
  const View = style.views[family]!, node = <View {...p} />
  if (family.startsWith("accessory")) return node
  const shown = { frame: { maxWidth: "infinity", maxHeight: "infinity" } as const, foregroundStyle: C.label }
  const photo = paint.photo
  // 图片作 ZStack 首层铺满 + dim 黑罩. 桌面 ignoresSafeArea 扩到小组件边缘
  // (widgetBackground 只画在内容边距内, 不扩会留黑边); 预览不扩, 靠根 clipShape 裁进圆角.
  // blur 会让边缘透出垫底色, 负 padding 放大一圈再裁 (同 parts 的 Cover)
  const backdrop = photo ? (
    <>
      <Image image={photo.img} resizable scaleToFill blur={photo.blur} padding={-photo.blur * 2}
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }} ignoresSafeArea={paint.inApp ? undefined : true} />
      <Rectangle fill="#000000" opacity={photo.dim}
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }} ignoresSafeArea={paint.inApp ? undefined : true} />
    </>
  ) : null
  if (!paint.inApp) return <ZStack {...shown} widgetBackground={paint.back ?? "regularMaterial"} clipped>{backdrop}{node}</ZStack>
  return (
    <ZStack {...shown} background={photo ? undefined : <Rectangle fill={paint.back ?? "regularMaterial"} />} clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
      overlay={<RoundedRectangle cornerRadius={24} style="continuous" stroke={{ shapeStyle: "separator", strokeStyle: { lineWidth: 0.5 } }} />}>{backdrop}{node}</ZStack>
  )
}
