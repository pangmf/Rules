// 预览三尺寸（在 Scripting 应用内运行）
import { Widget, Script } from 'scripting'

async function main() {
  await Widget.preview({ family: 'systemLarge' })
  await Widget.preview({ family: 'systemMedium' })
  await Widget.preview({ family: 'systemSmall' })
  Script.exit()
}
main()
