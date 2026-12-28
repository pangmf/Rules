/**
 * 从 BoxJS 导入签到合集（paperclip 网上国网签到）存的账号数据。
 * BoxJS 键与签到脚本一致：sgcc_phone / sgcc_password / sgcc_sms / sgcc_device。
 * 设备种子一并导入，登录时与签到脚本是同一台「设备」，避免触发新设备短信验证。
 * sgcc_session 不导入：里面没有户号列表（powerUserList），导入反而会让取数误判无户号。
 */
import { fetch } from 'scripting'
import { writeCache } from './cache'
import { K } from './sgcc-protocol'

export interface BoxJSAccount {
  phone: string
  password: string
  smsCode: string
  /** 是否同时导入了设备种子 */
  hasDevice: boolean
}

async function readBoxJS(host: string, key: string): Promise<string> {
  let res: Response
  try {
    res = await fetch(`https://${host}/query/data/${key}`)
  } catch (e) {
    throw new Error(`连不上 BoxJS (${host})，确认 Loon 已开启：${(e as Error).message}`)
  }
  if (!res.ok) throw new Error(`BoxJS HTTP ${res.status}`)
  const json = (await res.json()) as { val?: string }
  return json.val ?? ''
}

/** 从 BoxJS 读取国网账号；没有手机号时抛错。host 默认 boxjs.com（同三网组件） */
export async function importFromBoxJS(host = 'boxjs.com'): Promise<BoxJSAccount> {
  const h = host.trim() || 'boxjs.com'
  const phone = (await readBoxJS(h, 'sgcc_phone')).replace(/\D/g, '').replace(/^86(?=1\d{10}$)/, '')
  if (!phone) throw new Error('BoxJS 里没有网上国网账号，先在签到合集插件设置或 BoxJS 填写手机号密码并跑一次签到')
  const password = await readBoxJS(h, 'sgcc_password')
  const smsCode = (await readBoxJS(h, 'sgcc_sms')).replace(/\D/g, '')
  let hasDevice = false
  try {
    const raw = await readBoxJS(h, 'sgcc_device')
    const dev = raw ? JSON.parse(raw) : null
    if (dev && dev.seed) {
      writeCache(`sgcc_${K.dev}.json`, JSON.stringify(dev))
      hasDevice = true
    }
  } catch {
    // 设备种子导入失败不阻断账号导入，登录时可能需短信验证
  }
  return { phone, password, smsCode, hasDevice }
}
