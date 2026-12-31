// kit.tsx — 参照 sanwang/kit.tsx 精简: 只保留黄历配置页实际用到的页面/卡片/行组件

import {
  Button, HStack, Image, NavigationLink, Picker, Rectangle, RoundedRectangle, ScrollView, Spacer, Text, Toggle, VStack,
} from 'scripting'
import type { Color } from 'scripting'

const HAS_GLASS = Number((Device.systemVersion || '0').split('.')[0]) >= 26
const RADIUS = HAS_GLASS ? 26 : 12   // 和系统 List 的卡片一致, 两种页面切换时不跳
const MARGIN = HAS_GLASS ? 20 : 16

const SEPARATOR: Color = 'separator'
// 本地修正，同步保留: 卡片改系统液态玻璃 (iOS 26+ glassEffect), 低版本 regularMaterial, 不再实色

/** 页面: 系统底色 + 可滚动内容 */
// 注意: 自定义组件上的 padding、toolbar、frame 这类属性名, Scripting 会再当修饰符应用一次, 这里的属性都避开这些名字
export function Page(props: { title: string; large?: boolean; bar?: any; children?: any }) {
  return (
    <ScrollView
      navigationTitle={props.title}
      navigationBarTitleDisplayMode={props.large ? 'large' : 'inline'}
      toolbar={props.bar}
      background={<Rectangle fill="systemGroupedBackground" ignoresSafeArea />}
    >
      <VStack alignment="leading" spacing={22} padding={{ horizontal: MARGIN, vertical: 12 }}>{props.children}</VStack>
    </ScrollView>
  )
}

/** 卡片 */
export function Card(props: { radius?: number; inner?: number; tall?: number; children?: any }) {
  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={props.inner ?? 0}
      frame={{ maxWidth: 'infinity', minHeight: props.tall, alignment: 'topLeading' }}
      {...(HAS_GLASS ? { glassEffect: { type: 'rect', cornerRadius: props.radius ?? RADIUS } } : { background: <RoundedRectangle cornerRadius={props.radius ?? RADIUS} style="continuous" fill="regularMaterial" /> })}
    >
      {props.children}
    </VStack>
  )
}

/** 小标题 + 任意内容 + 说明; 内容不套卡片, 网格用 */
export function Block(props: { title?: string; note?: string; children?: any }) {
  return (
    <VStack alignment="leading" spacing={8}>
      {props.title ? <Text font={13} foregroundStyle="secondaryLabel" padding={{ leading: MARGIN }}>{props.title}</Text> : null}
      {props.children}
      {props.note ? <Text font={12} foregroundStyle="secondaryLabel" padding={{ horizontal: MARGIN }}>{props.note}</Text> : null}
    </VStack>
  )
}

/** 网格里进下一页的卡片 */
export function NavTile(props: { icon: string; title: string; value?: string; destination: any }) {
  return (
    <NavigationLink destination={props.destination} buttonStyle="plain">
      <Card inner={14} tall={92}>
        <VStack alignment="leading" spacing={3}>
          <Image systemName={props.icon} font={18} foregroundStyle="systemBlue" frame={{ height: 24 }} padding={{ bottom: 6 }} />
          <Text font={15} foregroundStyle="label" lineLimit={1}>{props.title}</Text>
          {props.value ? <Text font={12} foregroundStyle="secondaryLabel" lineLimit={1}>{props.value}</Text> : null}
        </VStack>
      </Card>
    </NavigationLink>
  )
}

/** 舞台: 预览居中, 和桌面上一样直接放在底色上 */
export function Stage(props: { children?: any }) {
  return (
    <VStack
      spacing={12}
      padding={{ vertical: 6 }}
      frame={{ maxWidth: 'infinity' }}
    >
      {props.children}
    </VStack>
  )
}

/** 一组设置: 小标题 + 卡片 + 说明. 行之间自动加分隔线 */
export function Group(props: { title?: string; note?: string; inset?: number; children?: any }) {
  const rows = (Array.isArray(props.children) ? props.children : [props.children]).flat().filter(Boolean)
  return (
    <VStack alignment="leading" spacing={8}>
      {props.title ? <Text font={13} foregroundStyle="secondaryLabel" padding={{ leading: MARGIN }}>{props.title}</Text> : null}
      <Card>
        {rows.flatMap((row: any, i: number) => (i ? [<Rectangle fill={SEPARATOR} frame={{ height: 0.5 }} padding={{ leading: props.inset ?? 56 }} />, row] : [row]))}
      </Card>
      {props.note ? <Text font={12} foregroundStyle="secondaryLabel" padding={{ horizontal: MARGIN }}>{props.note}</Text> : null}
    </VStack>
  )
}

/** 行首图标: 默认蓝色, 状态才换颜色 */
export function Chip(props: { icon: string; color?: Color; size?: number }) {
  const size = props.size ?? 28
  return <Image systemName={props.icon} font={size * 0.62} foregroundStyle={props.color ?? 'systemBlue'} frame={{ width: size, height: size }} />
}

type Label = { icon: string; color?: Color; title: string; sub?: string }

function Line(props: Label & { children?: any }) {
  return (
    <HStack spacing={14} padding={{ horizontal: 14, vertical: 11 }} frame={{ maxWidth: 'infinity', minHeight: 48 }}>
      <Chip icon={props.icon} color={props.color} />
      <VStack alignment="leading" spacing={2}>
        <Text font={16} foregroundStyle="label" lineLimit={1}>{props.title}</Text>
        {props.sub ? <Text font={12} foregroundStyle="secondaryLabel" lineLimit={2}>{props.sub}</Text> : null}
      </VStack>
      <Spacer minLength={8} />
      {props.children}
    </HStack>
  )
}

/** 只显示信息 */
export function InfoRow(props: Label & { value?: string }) {
  return <Line {...props}>{props.value ? <Text font={15} foregroundStyle="secondaryLabel" lineLimit={1}>{props.value}</Text> : null}</Line>
}

export function ToggleRow(props: Label & { value: boolean; onChanged: (v: boolean) => void; disabled?: boolean }) {
  return (
    <Line {...props}>
      <Toggle title={props.title} labelsHidden value={props.value} onChanged={props.onChanged} disabled={props.disabled} />
    </Line>
  )
}

/** 下拉选择: options 是 [值, 显示文字] */
export function PickerRow<T extends string | number>(props: Label & { value: T; options: [T, string][]; onChanged: (v: T) => void; disabled?: boolean }) {
  return (
    <Line {...props}>
      <Picker title={props.title} labelsHidden pickerStyle="menu" value={props.value} disabled={props.disabled} onChanged={(v: any) => props.onChanged(v as T)}>
        {props.options.map(([v, text]) => <Text tag={v}>{text}</Text>)}
      </Picker>
    </Line>
  )
}

/** 行尾的小按钮 */
export function SmallButton(props: { title: string; icon?: string; action: () => void; disabled?: boolean }) {
  return <Button title={props.title} systemImage={props.icon} buttonStyle={HAS_GLASS ? 'glass' : 'bordered'} controlSize="small" disabled={props.disabled} action={props.action} />
}
